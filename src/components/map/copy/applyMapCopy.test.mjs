import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../reports/w31/content.ts'
import { applyMapCopy } from './applyMapCopy.ts'
import { buildContentCopy } from './buildContentCopy.ts'
import { richKit, richFromString, portableFromRich, toBlocks } from './rich.ts'

const noImg = () => undefined
const clone = (x) => JSON.parse(JSON.stringify(x))
const apply = (cms, img = noImg) => applyMapCopy(content, cms, img, richKit)
const build = () => clone(buildContentCopy(content, richKit))
const pt = (s, mode = 'underline') => portableFromRich([richFromString(s, mode)], 't')

/** Formatted fields compared as rich blocks (code strings vs CMS blocks render the same); everything else as-is. */
function norm(c) {
  const x = clone(c)
  const b = (v, mode) => toBlocks(v, mode)
  x.intro.question.copy = b(x.intro.question.copy, 'color')
  x.intro.method.intro = b(x.intro.method.intro, 'underline')
  x.intro.method.outro = b(x.intro.method.outro, 'underline')
  x.intro.framing.explainer = b(x.intro.framing.explainer, 'underline')
  x.intro.framing.explore = x.intro.framing.explore.map((e) => ({ ...e, text: b(e.text, 'underline') }))
  x.about.paragraphs = b(x.about.paragraphs, 'underline')
  x.takeaways.items = x.takeaways.items.map((it) => (it.points ? { ...it, points: b(it.points, 'underline') } : it))
  if (x.about.deadline !== undefined) x.about.deadline = b(x.about.deadline, 'underline')
  const mod = (m) => (m.type === 'copy' ? { ...m, paragraphs: b(m.paragraphs, 'underline') } : m.type === 'pair' ? { ...m, items: m.items.map(mod) } : m)
  x.sections = x.sections.map((s) => ({ ...s, headline: b(s.headline, 'color'), modules: s.modules.map(mod) }))
  return x
}

test('no CMS copy: content comes out exactly as in code', () => {
  assert.deepEqual(applyMapCopy(content, undefined, noImg, richKit), content)
  assert.deepEqual(applyMapCopy(content, null, noImg, richKit), content)
  assert.deepEqual(apply({}), content)
})

test('round trip: the import payload laid back over code renders the same content', () => {
  assert.deepEqual(norm(apply(build())), norm(content))
})

test('CMS text wins over code; empty or whitespace-only falls back (plain and rich fields)', () => {
  const cms = build()
  cms.landing.subtitle = 'New subtitle'
  cms.gate.title = '   '
  cms.sections[0].headline = pt('New {{headline}}', 'color')
  cms.about.paragraphs = [{ _type: 'block', _key: 'e', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's', text: '  ', marks: [] }] }]
  cms.takeaways.items[1].points = pt('A new point.')
  const out = apply(cms)
  assert.equal(out.landing.subtitle, 'New subtitle')
  assert.equal(out.gate.title, content.gate.title)
  assert.deepEqual(out.sections[0].headline, [{ style: 'normal', spans: [{ text: 'New ', marks: [] }, { text: 'headline', marks: [], color: 'section' }] }])
  assert.deepEqual(out.about.paragraphs, content.about.paragraphs)
  assert.deepEqual(out.takeaways.items[1].points, [{ style: 'normal', spans: [{ text: 'A new point.', marks: [] }] }])
  assert.equal(out.takeaways.items[1].color, content.takeaways.items[1].color)
})

test('a rich headline phrase in pink comes through as a pink span', () => {
  const cms = build()
  cms.sections[1].headline = [{ _type: 'block', _key: 'h', style: 'normal', markDefs: [{ _key: 'c', _type: 'color', value: 'pink' }], children: [
    { _type: 'span', _key: 'a', text: 'Views lose their ', marks: [] }, { _type: 'span', _key: 'b', text: 'meaning.', marks: ['c'] }] }]
  assert.deepEqual(apply(cms).sections[1].headline[0].spans[1], { text: 'meaning.', marks: [], color: 'pink' })
})

test('a text field saved before it became rich text (a plain string) is ignored, not crashed on', () => {
  const cms = build()
  cms.sections[0].headline = 'Old string value'
  cms.about.paragraphs = ['old', 'strings']
  const out = apply(cms)
  assert.equal(out.sections[0].headline, content.sections[0].headline)
  assert.deepEqual(out.about.paragraphs, content.about.paragraphs)
})

test('module text merges by slot; numbers, colors and video files stay from code', () => {
  const cms = build()
  const s2 = cms.sections.find((s) => s._key === 'metrics')
  s2.modules[1].rows[0].label = 'Changed row'
  s2.modules[1].big = '58%'
  const out = apply(cms)
  const stat = out.sections.find((s) => s.id === 'metrics').modules[1]
  assert.equal(stat.rows[0].label, 'Changed row')
  assert.equal(stat.rows[0].highlight, true)
  assert.equal(stat.big, '58%')
  const video = out.sections[0].modules.find((m) => m.type === 'video')
  assert.equal(video.src, content.sections[0].modules.find((m) => m.type === 'video').src)
})

test('headshot: CMS image becomes its URL; no asset falls back to the code photo', () => {
  const cms = build()
  const q = cms.sections.find((s) => s._key === 'metrics').modules[2].quotes[0]
  q.photo = { _type: 'image', asset: { _ref: 'image-abc-416x416-jpg' } }
  const url = (img) => (img?.asset?._ref ? `https://cdn.example/${img.asset._ref}` : undefined)
  let out = apply(cms, url)
  assert.equal(out.sections.find((s) => s.id === 'metrics').modules[2].quotes[0].photo, 'https://cdn.example/image-abc-416x416-jpg')
  q.photo = { _type: 'image' }
  out = apply(cms, url)
  assert.equal(out.sections.find((s) => s.id === 'metrics').modules[2].quotes[0].photo, '/map/w31/sections/jared-carneson.jpg')
})

test('unknown keys are ignored; credits people replace the code list when given', () => {
  const cms = build()
  cms.sections.push({ _key: 'no-such-section', headline: pt('x') })
  cms.credits.groups[0].people = [{ _key: 'p0', name: 'A Person', title: 'Role' }]
  const out = apply(cms)
  assert.equal(out.sections.length, content.sections.length)
  assert.deepEqual(out.credits.groups[0].people, [{ name: 'A Person', title: 'Role' }])
})

test('question line edited without its colored word: the color is dropped instead of garbling the line', () => {
  const cms = build()
  cms.question.lines[2].text = 'with Media,'
  delete cms.question.lines[2].accentWord
  let out = apply(cms)
  assert.equal(out.intro.question.lines[2].text, 'with Media,')
  assert.equal(out.intro.question.lines[2].accent, undefined)
  cms.question.lines[2].accentWord = 'Media,'
  out = apply(cms)
  assert.deepEqual(out.intro.question.lines[2].accent, { word: 'Media,', color: content.intro.question.lines[2].accent.color })
})

test('a module whose kind no longer matches its slot keeps the code text (e.g. a module inserted in code after the import)', () => {
  const cms = build()
  const s1 = content.sections[0]
  const meterAt = s1.modules.findIndex((m) => m.type === 'stat')
  // Simulate a shift: Section 1's meter slot now holds Section 2's rows stat (both stats share caption/question/big).
  const rows = cms.sections.find((s) => s._key === 'metrics').modules[1]
  cms.sections[0].modules[meterAt] = { ...rows, _key: `k${meterAt}`, caption: 'Shifted caption' }
  assert.deepEqual(apply(cms).sections[0].modules[meterAt], s1.modules[meterAt])
})
