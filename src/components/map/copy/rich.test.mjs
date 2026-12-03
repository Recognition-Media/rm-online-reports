import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content, poleCopy } from '../reports/w31/content.ts'
import { themes } from '../reports/w31/themes.ts'
import { richFromString, richFromPortable, portableFromRich, toBlocks, colorVar, BRAND_COLORS } from './rich.ts'

const span = (text, marks = [], extra = {}) => ({ text, marks, ...extra })

test('marker strings: **bold**, [link](url), and {{accent}} as colored text (color mode) or the accent underline (underline mode)', () => {
  assert.deepEqual(richFromString('A **b** [c](https://x.com/y) {{d}} e', 'color'), {
    style: 'normal',
    spans: [span('A '), span('b', ['strong']), span(' '), span('c', [], { href: 'https://x.com/y' }), span(' '), span('d', [], { color: 'section' }), span(' e')],
  })
  assert.deepEqual(richFromString('x {{y}}', 'underline').spans, [span('x '), span('y', ['underline'])])
  assert.deepEqual(richFromString('Curly ‘quotes’ — em dash & more', 'underline').spans, [span('Curly ‘quotes’ — em dash & more')])
})

test('Portable Text: nested marks, links, colors, kicker style and lists; empty blocks dropped', () => {
  const pt = [
    { _type: 'block', _key: 'a', style: 'normal', markDefs: [{ _key: 'l1', _type: 'link', href: 'https://a.com' }, { _key: 'c1', _type: 'color', value: 'pink' }], children: [
      { _type: 'span', _key: 's1', text: 'Plain ', marks: [] },
      { _type: 'span', _key: 's2', text: 'bold link', marks: ['strong', 'l1'] },
      { _type: 'span', _key: 's3', text: ' pink under', marks: ['underline', 'c1'] },
      { _type: 'span', _key: 's4', text: ' gone', marks: ['em', 'strike-through'] },
    ] },
    { _type: 'block', _key: 'b', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 'x', text: '   ', marks: [] }] },
    { _type: 'block', _key: 'c', style: 'kicker', markDefs: [], children: [{ _type: 'span', _key: 'x', text: 'And yet', marks: [] }] },
    { _type: 'block', _key: 'd', style: 'normal', listItem: 'bullet', level: 1, markDefs: [], children: [{ _type: 'span', _key: 'x', text: 'One', marks: [] }] },
    { _type: 'block', _key: 'e', style: 'normal', listItem: 'number', level: 1, markDefs: [], children: [{ _type: 'span', _key: 'x', text: 'Two', marks: [] }] },
  ]
  assert.deepEqual(richFromPortable(pt), [
    { style: 'normal', spans: [span('Plain '), span('bold link', ['strong'], { href: 'https://a.com' }), span(' pink under', ['underline'], { color: 'pink' }), span(' gone', ['em', 'strike'])] },
    { style: 'kicker', spans: [span('And yet')] },
    { style: 'normal', list: 'bullet', spans: [span('One')] },
    { style: 'normal', list: 'number', spans: [span('Two')] },
  ])
  assert.deepEqual(richFromPortable([{ _type: 'block', _key: 'z', children: [{ _type: 'span', _key: 'q', text: '' }] }]), [])
  assert.deepEqual(richFromPortable(undefined), [])
  assert.deepEqual(richFromPortable(null), [])
})

test('every formatted string in the report survives string → Portable Text → model unchanged', () => {
  const color = [...content.sections.map((s) => s.headline), ...(content.intro.question.copy ?? [])]
  const underline = [
    ...content.sections.flatMap((s) => s.modules.filter((m) => m.type === 'copy').flatMap((m) => m.paragraphs.filter((p) => typeof p === 'string'))),
    ...content.intro.method.intro, ...content.intro.method.outro, ...content.intro.framing.explainer, ...content.intro.framing.explore.map((e) => e.text),
    ...content.about.paragraphs, content.about.deadline,
    ...themes.map((t) => t.copy).filter(Boolean),
    ...['meaning', 'form'].flatMap((p) => [poleCopy[p].copy, poleCopy[p].quote.text]),
  ]
  for (const [list, mode] of [[color, 'color'], [underline, 'underline']]) {
    for (const s of list) {
      const model = [richFromString(s, mode)]
      assert.deepEqual(richFromPortable(portableFromRich(model, 'k')), model, s)
    }
  }
})

test('toBlocks normalizes strings, mixed arrays (strings + blocks) and model arrays', () => {
  const kicker = { style: 'kicker', spans: [span('And yet')] }
  assert.deepEqual(toBlocks('Hi **there**', 'underline'), [{ style: 'normal', spans: [span('Hi '), span('there', ['strong'])] }])
  assert.deepEqual(toBlocks(['One', kicker], 'underline'), [{ style: 'normal', spans: [span('One')] }, kicker])
  assert.deepEqual(toBlocks(undefined, 'color'), [])
})

test('brand colors map to the W31 palette variables; Portable Text keys are unique', () => {
  assert.equal(colorVar('section'), 'var(--sec)')
  assert.equal(colorVar('lightBlue'), 'var(--w31-blue-light)')
  assert.deepEqual(BRAND_COLORS.map((c) => c.value), ['section', 'pink', 'orange', 'yellow', 'watermelon', 'blue', 'lightBlue', 'green', 'forest'])
  const pt = portableFromRich([richFromString('a [b](https://b.com) {{c}} **d**', 'color'), richFromString('e', 'color')], 'x')
  const keys = pt.flatMap((b) => [b._key, ...b.children.map((c) => `${b._key}/${c._key}`), ...b.markDefs.map((m) => `${b._key}/${m._key}`)])
  assert.equal(new Set(keys).size, keys.length)
})

test('touch screens say "Tap" where the copy says "Click"', async () => {
  const { tapWords } = await import('./rich.ts')
  assert.deepEqual(tapWords([richFromString('**Click a shape to explore.** Then click again.', 'underline')]).flatMap((b) => b.spans.map((s) => s.text)), ['Tap a shape to explore.', ' Then tap again.'])
  assert.equal(tapWords('Click a shape to explore the memories.'), 'Tap a shape to explore the memories.')
})
