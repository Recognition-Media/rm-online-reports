import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from './content.ts'
import { validateSections } from '../../modules/validate.ts'

const ids = content.sections.map((s) => s.id)

test('sections follow the agreed structure, with valid data', () => {
  assert.deepEqual(ids, ['question', 'method', 'too-many-tabs', 'metrics', 'optimization', 'cache-full', 'core-memories', 'transition', 'part-2', 'what-sticks', 'takeaways'])
  assert.deepEqual(validateSections(content.sections), [])
})

test('the side menu lists every section after the question, in order (the question itself is not listed)', () => {
  assert.deepEqual(content.sections.filter((s) => s.rail).map((s) => s.rail), ['Made With Collective Memories', 'The Attention Trap', 'When Metrics Lose Meaning', 'Optimization-Maxxing', 'Cache Full', 'Core Memories', 'Part 2', 'Takeaways'])
})

test('no section is still called Permalinks', () => {
  assert.ok(!JSON.stringify(content.sections).includes('Permalinks'))
})

test('Too Many Tabs keeps the Lea Karam video and the 69/100 scale', () => {
  const s = content.sections.find((x) => x.id === 'too-many-tabs')
  assert.equal(s.voice.video.speaker, 'Lea Karam')
  assert.match(s.voice.video.src, /^https:\/\/cdn\.sanity\.io\//)
  assert.equal(s.module.value, 69)
})

test('Beat 1 headline is locked (GT lead-in + Terminal payoff)', () => {
  const f = content.sections.find((x) => x.kind === 'field')
  assert.equal(`${f.headline} ${f.payoff}`, 'Two out of three memories came down to meaning.')
})

test('five takeaways', () => {
  assert.equal(content.sections.at(-1).module.items.length, 5)
})

test('trend colors are brand colors and not repeated', () => {
  const colors = content.sections.filter((s) => s.kind === 'trend').map((s) => s.color)
  assert.equal(new Set(colors).size, colors.length)
  for (const c of colors) assert.match(c, /^var\(--w31-(pink|orange|yellow|blue|green|watermelon|forest)\)$/)
})

test('the question opens like Anthem: header, subheader, then the old Part 1 copy', () => {
  const q = content.sections[0]
  assert.equal(`${q.text} ${q.payoff}`, 'On an Internet overwhelmed with similar content, what do we remember, and why?')
  assert.match(q.subhead, /^Previously, knowing what audiences would respond to was a guessing game\./)
  assert.equal(q.copy.length, 2)
  assert.match(q.copy[1], /^The industry is now questioning/)
  assert.ok(!content.sections.some((s) => s.id === 'part-1'))
})

test('the closing question in the opening is bold', () => {
  assert.ok(content.sections[0].copy[1].includes(`**"on an Internet built to capture attention, what does it take to make work that isn't just seen but remembered?"**`))
})

test('the method section is titled "Made With Collective Memories"', () => {
  assert.equal(content.sections.find((x) => x.id === 'method').title, 'Made With Collective Memories')
})

test('the method section leads with its finding as the headline, under the "Made With Collective Memories" label', () => {
  const m = content.sections.find((x) => x.id === 'method')
  assert.equal(m.title, 'Made With Collective Memories')
  assert.equal(m.lead, '400 people told us what stuck with them online this year, and why.')
})

test('method stats: 285 + 115 shown as one 400, no separate Webby Judges stat', () => {
  const stats = content.sections.find((x) => x.id === 'method').stats
  assert.deepEqual(stats.map((s) => s.value), ['400', '35', '7', '6', '18'])
  assert.equal(Number(stats[0].value), 285 + 115)
  assert.equal(stats[0].label, 'Memories shared')
})

test('the method section has no answer wall', () => {
  assert.equal(content.sections.find((x) => x.id === 'method').answers, undefined)
})

test('trend 1 is "1. The Attention Trap" (numbers without a leading zero)', () => {
  const trends = content.sections.filter((x) => x.kind === 'trend')
  assert.deepEqual(trends.slice(0, 3).map((t) => t.eyebrow), ['1', '2', '3'])
  assert.equal(trends[0].name, 'The Attention Trap')
})
