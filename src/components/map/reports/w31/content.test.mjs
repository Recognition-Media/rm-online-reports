import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content, poleCopy } from './content.ts'
import { validateStops } from '../../modules/validate.ts'
import { pillRect } from '../../ringGeometry.ts'

const ringStops = content.stops.filter((s) => s.ring !== false)

test('eight stops, numbered 01–08 in tour order (06 Meaning, 07 Form, 08 Takeaways), with valid data', () => {
  assert.deepEqual(content.stops.map((s) => s.number), ['01', '02', '03', '04', '05', '06', '07', '08'])
  assert.deepEqual(content.stops.slice(5, 7).map((s) => s.panel), ['pole:meaning', 'pole:form'])
  assert.deepEqual(validateStops(content.stops), [])
})

test('the Q10 slider uses 69 for now', () => {
  const slider = content.stops.find((s) => s.module?.type === 'slider')
  assert.equal(slider.module.value, 69)
})

test('Takeaways is the last stop and is a takeaways module', () => {
  assert.equal(content.stops.at(-1).module.type, 'takeaways')
  assert.equal(content.stops.at(-1).number, '08')
})

test('both poles have copy entries', () => {
  for (const p of ['meaning', 'form']) assert.ok(poleCopy[p] && poleCopy[p].definition.length > 0, p)
})

test('stop pills never overlap each other', () => {
  const rects = ringStops.map(pillRect)
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j]
    const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y
    assert.ok(apart, `${ringStops[i].number} overlaps ${ringStops[j].number}`)
  }
})

test('Meaning and Form are not on the ring (they open from the field labels and the nav)', () => {
  assert.deepEqual(ringStops.map((s) => s.number), ['01', '02', '03', '04', '05', '08'])
})

test('each ring stop has its own brand color; the five lead colors come first', () => {
  const colors = ringStops.map((s) => s.color)
  assert.equal(new Set(colors).size, ringStops.length)
  for (const c of colors) assert.match(c, /^var\(--w31-(pink|orange|yellow|blue|green|watermelon|forest)\)$/)
  assert.deepEqual(colors.slice(0, 5).sort(), ['var(--w31-blue)', 'var(--w31-green)', 'var(--w31-orange)', 'var(--w31-pink)', 'var(--w31-yellow)'])
})

// ---- Context before the map (after sign-up): opening, method, framing ----
import { themes } from './themes.ts'

test('the opening is V3: five GT lines, Sameness, in forest green, Memorable? in blue, then the copy', () => {
  const q = content.intro.question
  assert.deepEqual(q.lines.map((l) => l.text), ['On an Internet', 'Overwhelmed', 'with Sameness,', 'What Makes', 'Something', 'Memorable?'])
  assert.deepEqual(q.lines.filter((l) => l.accent).map((l) => [l.accent.word, l.accent.color]), [
    ['Sameness,', 'var(--w31-pink)'],
    ['Memorable?', 'var(--w31-orange)'],
  ])
  for (const l of q.lines) if (l.accent) assert.ok(l.text.includes(l.accent.word), l.text)
  assert.equal(q.subhead, undefined)
  assert.deepEqual(q.copy, [
    'For most of creative history, knowing what audiences would respond to was a guessing game. Today, the guesswork is gone.',
    'Brands and creators have become experts at optimizing their work for audience response, views, and reach. New tools have made it easier to replicate formats that have found success. But while it is easier than ever to capture attention, it has never been harder to be remembered online.',
    'Views, likes, and reach are signals that work was seen by an audience. Increasingly, they have become less reliable signals that it has stayed with them.',
    '{{So we turned to our community to learn what makes something stick on the Internet.}}',
  ])
  assert.equal(q.copyAccent, 'var(--w31-orange)')
})

test('Collective Memories: three-line headline (circled Memories), intro, four stats, outro', () => {
  const m = content.intro.method
  assert.deepEqual(m.headline, { lines: ['This Report Was', 'Made With'], open: 'Collective', circled: 'Memories' })
  assert.equal(m.intro[0], 'We asked 400+ creative professionals around the world to share one thing they saw on the Internet that they still remember, and why. Participants contributed through interviews, conversations at Webby Community Talks, and survey submissions.')
  assert.deepEqual(m.stats.map((s) => [s.value, s.label]), [['400+', 'Contributors'], ['35', 'Community Talks'], ['9', 'Cities'], ['160', 'Webby Judges surveyed']])
  assert.deepEqual(m.stats[2].list, ['New York', 'Chicago', 'Toronto', 'Boston', 'Los Angeles', 'San Francisco', 'Berlin', 'Amsterdam', 'London'])
  assert.equal(m.stats[2].list.length, Number(m.stats[2].value))
  assert.equal(m.stats[3].color, 'var(--w31-green)')
  for (const st of m.stats) assert.match(st.color, /^var\(--w31-/)
  assert.equal(m.intro[1], 'We analyzed their answers to find common themes behind what makes creative work stick.')
  assert.equal(m.intro[2], 'Those themes were organized into two pillars: **Meaning**, what made the work resonate, and **Form**, how it was shaped to hold meaning.')
  assert.equal(m.intro.length, 3)
  assert.deepEqual(m.outro, ['Webby Judges also weighed in on why the industry should move beyond attention metrics, and what makes creative work last on an Internet built to capture attention.'])
})

test('framing block above the map: Lovie-style headline, explainer, bold action, pill', () => {
  const f = content.intro.framing
  assert.deepEqual(f.headline, [{ number: '400', words: 'memories.' }, { number: '18', words: 'reasons they stuck.' }])
  assert.equal(Number(f.headline[1].number), themes.length)
  assert.equal(f.explainer, 'Every shape is a theme people gave for why something stayed with them. The bigger the shape, the more often it came up. Warm-toned shapes are Meaning, what made the work matter. Cool-toned shapes are Form, the way it was made to hold meaning.')
  assert.equal(f.action, 'Click a shape to see the memories people shared.')
  assert.equal(f.sections, 'Click a number to read the report, and explore what Webby Judges say makes work last on an Internet built to capture attention.')
  assert.equal(f.pill, 'Click a number to read the report. Click a shape to explore memories.')
})

test('the landing and report nav show only "Enter the 31st Webbys" for now', () => {
  assert.deepEqual(content.landing.nav.map((n) => n.label), ['Enter the 31st Webbys'])
})

test('two memory images appear around the Collective Memories headline (no Bad Bunny)', () => {
  const mm = content.intro.method.memories
  assert.deepEqual(mm.map((x) => [x.caption, x.place]), [["Yung Lean ‘Storm’", 'headline'], ["‘Punch’ the Monkey", 'copy']])
  for (const x of mm) assert.match(x.src, /^\/map\/w31\/memories\/.+\.jpg$/)
})

test('the landing ticker calls it ‘Punch’ the Monkey', () => {
  assert.ok(content.ticker.some((t) => t.text === "'Punch' the Monkey"))
  assert.ok(!JSON.stringify(content).includes('baby monkey'))
})

test('no theme drawer answer still says ‘baby monkey’', async () => {
  const { themes } = await import('./themes.ts')
  assert.ok(!JSON.stringify(themes).includes('baby monkey'))
})

test('the report says Webby Judges, never Jurors', () => {
  assert.ok(!JSON.stringify(content).includes('Juror'))
})
