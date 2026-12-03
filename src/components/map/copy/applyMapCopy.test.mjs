import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../reports/w31/content.ts'
import { applyMapCopy } from './applyMapCopy.ts'
import { buildContentCopy } from './buildContentCopy.ts'

const noImg = () => undefined
const clone = (x) => JSON.parse(JSON.stringify(x))

test('no CMS copy: content comes out exactly as in code', () => {
  assert.deepEqual(applyMapCopy(content, undefined, noImg), content)
  assert.deepEqual(applyMapCopy(content, null, noImg), content)
  assert.deepEqual(applyMapCopy(content, {}, noImg), content)
})

test('round trip: the import payload laid back over code reproduces the code content exactly', () => {
  assert.deepEqual(applyMapCopy(content, clone(buildContentCopy(content)), noImg), content)
})

test('CMS text wins over code; empty or whitespace-only falls back', () => {
  const cms = clone(buildContentCopy(content))
  cms.landing.subtitle = 'New subtitle'
  cms.gate.title = '   '
  cms.sections[0].headline = 'New headline'
  cms.about.paragraphs = ['', '  ']
  cms.takeaways.items[1].line = 'New line'
  const out = applyMapCopy(content, cms, noImg)
  assert.equal(out.landing.subtitle, 'New subtitle')
  assert.equal(out.gate.title, content.gate.title)
  assert.equal(out.sections[0].headline, 'New headline')
  assert.deepEqual(out.about.paragraphs, content.about.paragraphs)
  assert.equal(out.takeaways.items[1].line, 'New line')
  assert.equal(out.takeaways.items[1].color, content.takeaways.items[1].color)
})

test('module text merges by slot; numbers, colors and video files stay from code', () => {
  const cms = clone(buildContentCopy(content))
  const s2 = cms.sections.find((s) => s._key === 'metrics')
  s2.modules[1].rows[0].label = 'Changed row'
  s2.modules[1].big = '58%'
  const out = applyMapCopy(content, cms, noImg)
  const stat = out.sections.find((s) => s.id === 'metrics').modules[1]
  assert.equal(stat.rows[0].label, 'Changed row')
  assert.equal(stat.rows[0].highlight, true)
  assert.equal(stat.big, '58%')
  const video = out.sections[0].modules[3]
  assert.equal(video.src, content.sections[0].modules[3].src)
})

test('headshot: CMS image becomes its URL; no asset falls back to the code photo', () => {
  const cms = clone(buildContentCopy(content))
  const q = cms.sections.find((s) => s._key === 'metrics').modules[2].quotes[0]
  q.photo = { _type: 'image', asset: { _ref: 'image-abc-416x416-jpg' } }
  const url = (img) => (img?.asset?._ref ? `https://cdn.example/${img.asset._ref}` : undefined)
  let out = applyMapCopy(content, cms, url)
  assert.equal(out.sections.find((s) => s.id === 'metrics').modules[2].quotes[0].photo, 'https://cdn.example/image-abc-416x416-jpg')
  q.photo = { _type: 'image' }
  out = applyMapCopy(content, cms, url)
  assert.equal(out.sections.find((s) => s.id === 'metrics').modules[2].quotes[0].photo, '/map/w31/sections/jared-carneson.jpg')
})

test('unknown keys are ignored; credits people replace the code list when given', () => {
  const cms = clone(buildContentCopy(content))
  cms.sections.push({ _key: 'no-such-section', headline: 'x' })
  cms.credits.groups[0].people = [{ _key: 'p0', name: 'A Person', title: 'Role' }]
  const out = applyMapCopy(content, cms, noImg)
  assert.equal(out.sections.length, content.sections.length)
  assert.deepEqual(out.credits.groups[0].people, [{ name: 'A Person', title: 'Role' }])
})

test('question line edited without its colored word: the color is dropped instead of garbling the line', () => {
  const cms = clone(buildContentCopy(content))
  cms.question.lines[2].text = 'with Media,'
  delete cms.question.lines[2].accentWord
  let out = applyMapCopy(content, cms, noImg)
  assert.equal(out.intro.question.lines[2].text, 'with Media,')
  assert.equal(out.intro.question.lines[2].accent, undefined)
  cms.question.lines[2].accentWord = 'Media,'
  out = applyMapCopy(content, cms, noImg)
  assert.deepEqual(out.intro.question.lines[2].accent, { word: 'Media,', color: content.intro.question.lines[2].accent.color })
})

test('a module whose kind no longer matches its slot keeps the code text (e.g. a module inserted in code after the import)', () => {
  const cms = clone(buildContentCopy(content))
  // Simulate a shift: Section 1's meter slot (k2) now holds Section 2's rows stat (both stats share caption/question/big).
  const rows = cms.sections.find((s) => s._key === 'metrics').modules[1]
  cms.sections[0].modules[2] = { ...rows, _key: 'k2', caption: 'Shifted caption' }
  const out = applyMapCopy(content, cms, noImg)
  assert.deepEqual(out.sections[0].modules[2], content.sections[0].modules[2])
})
