import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content, poleCopy } from './content.ts'
import { validateStops } from '../../modules/validate.ts'
import { pillRect } from '../../ringGeometry.ts'

const ringStops = content.stops.filter((s) => s.ring !== false)
/** Visible text: drops the {{color}} markers. */
const plain = (s) => s.replace(/\{\{(.+?)\}\}/g, '$1')

test('two stops: 06 Meaning, 07 Form (01–05 are report sections; Takeaways closes the report after the map), with valid data', () => {
  assert.deepEqual(content.stops.map((s) => s.number), ['06', '07'])
  assert.deepEqual(content.stops.slice(0, 2).map((s) => s.panel), ['pole:meaning', 'pole:form'])
  assert.deepEqual(validateStops(content.stops), [])
})

test('the Q10 stat (Section 1 meter) is rounded to 70', () => {
  const meter = content.sections[0].modules.find((m) => m.type === 'stat')
  assert.equal(meter.value, 70)
  assert.equal(meter.big, '70')
  assert.equal(meter.unit, '/100')
  assert.equal(meter.minLabel, 'Easier')
  assert.equal(meter.maxLabel, 'Harder')
  assert.equal(meter.caption, 'Webby Judges rated the difficulty of remembering things they’ve encountered online at 70 out of 100, compared with a few years ago.')
})

test('Takeaways is a closing section after the map, not a map stop', () => {
  assert.equal(content.stops.find((s) => s.id === 'takeaways'), undefined)
  assert.equal(content.takeaways.items.length, 5)
  assert.equal(new Set(content.takeaways.items.map((i) => i.color)).size, 5, 'each takeaway its own brand color')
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
  assert.deepEqual(ringStops.map((s) => s.number), [])
})

test('each ring stop has its own brand color; 08 yellow (Section 3 keeps 03’s green)', () => {
  const colors = ringStops.map((s) => s.color)
  assert.equal(new Set(colors).size, ringStops.length)
  for (const c of colors) assert.match(c, /^var\(--w31-(pink|orange|yellow|blue|green|watermelon|forest)\)$/)
  assert.equal(content.sections[2].color, 'var(--w31-green)')
})

test('ring: only Takeaways, bottom middle; 01–05 are now Sections 1–5', () => {
  const at = Object.fromEntries(ringStops.map((s) => [s.number, s.position]))
  assert.equal(at['08'], undefined, 'no pills left on the map')
  assert.equal(at['01'], undefined, '01 is off the map')
  assert.equal(at['02'], undefined, '02 is off the map')
  assert.equal(at['03'], undefined, '03 is off the map')
  assert.equal(at['04'], undefined, '04 is off the map')
  assert.equal(at['05'], undefined, '05 is off the map')
})

// ---- Context before the map (after sign-up): opening, method, framing ----
import { themes } from './themes.ts'

test('the opening is V3: six GT lines, Content, in pink, Memorable? in blue, then the copy', () => {
  const q = content.intro.question
  assert.deepEqual(q.lines.map((l) => l.text), ['On an Internet', 'Overwhelmed', 'with Content,', 'What Makes', 'Something', 'Memorable?'])
  assert.deepEqual(q.lines.filter((l) => l.accent).map((l) => [l.accent.word, l.accent.color]), [
    ['Content,', 'var(--w31-pink)'],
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
  assert.equal(m.intro[3], 'Webby Judges also weighed in on why the industry should move beyond attention metrics, and what makes creative work last on an Internet built to capture attention.')
  assert.deepEqual(m.outro, [])
})

test('framing block above the map: headline, explainer, the Explore line (+ a phone-only swipe line), black pill kept', () => {
  const f = content.intro.framing
  assert.equal(f.headline, 'What Makes Something Stay With Us?')
  assert.deepEqual(f.explainer, [
    'Each shape represents a theme that emerged from the 400+ memories people shared about the Internet. The bigger the shape, the more often that theme came up.',
    'Those themes were organized into two pillars: **Meaning**, what made the work resonate, and **Form**, how it was shaped to hold meaning.',
  ])
  assert.deepEqual(f.explore, [
    { text: '**Click a shape to explore the themes, memories, and case studies that stuck with Webby Judges this year.**', color: 'var(--w31-blue)' },
    { text: '**Swipe the map to see both sides.**', color: 'var(--w31-orange)', phoneOnly: true },
  ])
  assert.equal(f.pill, 'Click a shape to explore the memories.')
})

test('the landing and report nav show only "Enter The Webby Awards" for now', () => {
  assert.deepEqual(content.landing.nav.map((n) => n.label), ['Enter The Webby Awards'])
})

test('two memory images appear around the Collective Memories headline (no Bad Bunny)', () => {
  const mm = content.intro.method.memories
  assert.deepEqual(mm.map((x) => [x.caption, x.place]), [["Yung Lean ‘Storm’", 'headline'], ["‘Punch’ the Monkey", 'copy']])
  for (const x of mm) assert.match(x.src, /^\/map\/w31\/memories\/.+\.jpg$/)
})

test('the landing ticker carries Jordana’s Studio edits (2026-12-03): “Punch the monkey”, “Simon’s grandmother”', () => {
  assert.equal(content.ticker[0].text, 'Punch the monkey')
  assert.equal(content.ticker[10].text, "Jacquemus x Simon's grandmother")
  assert.ok(!JSON.stringify(content).includes('baby monkey'))
})

test('no theme drawer answer still says ‘baby monkey’', async () => {
  const { themes } = await import('./themes.ts')
  assert.ok(!JSON.stringify(themes).includes('baby monkey'))
})

test('the report says Webby Judges, never Jurors', () => {
  assert.ok(!JSON.stringify(content).includes('Juror'))
})

test('every trend pop-up has an insight headline (spine), separate from its pill title', () => {
  assert.equal(plain(content.sections[0].headline), 'It has never been easier to be seen, or harder to be remembered.')
})

test('Takeaways (2026-12-03): five titles, three points each, lead line kept, shown on desktop and phones', () => {
  const t = content.takeaways
  assert.equal(t.title, 'Memorable Work Takes Many Forms')
  assert.equal(t.lead, 'To make work that is remembered online, lead with meaning, give it a form people can hold, and measure what they do unprompted.')
  assert.deepEqual(t.items.map((i) => i.headline), [
    'Attention is Only the Beginning',
    'Optimization Yields Diminishing Returns',
    'Protect Space for Original Thinking',
    'Create Value Beyond the Moment',
    'Give Meaning a Form That Lasts',
  ])
  assert.deepEqual(t.items.map((i) => i.points.length), [3, 2, 3, 3, 3])
  assert.ok(t.items.every((i) => i.line === undefined))
  assert.ok(!t.items[1].points.some((p) => p.startsWith('The better we collectively get')))
  assert.equal(t.items[0].points[0], 'We have become extraordinarily good at capturing and measuring attention. But getting noticed and being remembered are different creative challenges.')
  assert.equal(t.items[1].points[0], 'When everyone can see what works, successful creative approaches quickly become interchangeable and lose their impact. AI is accelerating that cycle, making proven formulas easier to replicate.')
  assert.equal(t.items[4].points[2], 'Meaning is where the magic of creativity lies: in what we notice about the world, what we feel, what we understand, and our ability to connect with others through those insights. Form is how we give that meaning a shape that others can experience and hold onto.')
  assert.equal(content.takeawaysLocalOnly, undefined)
  assert.equal(content.takeawaysDesktopOnly, undefined)
})

test('reader-facing copy uses American spelling (Humor, not Humour)', async () => {
  const { themes } = await import('./themes.ts')
  assert.ok(!/Humour/.test(JSON.stringify(themes) + JSON.stringify(content)))
  assert.equal(themes.find((t) => t.id === 'humour').name, 'Humor')
})

test('Section 1 is a vertical report section built from modules (Story layout)', () => {
  const s1 = content.sections?.[0]
  assert.ok(s1, 'content.sections[0] exists')
  assert.equal(s1.id, 'attention')
  assert.equal(s1.pill, '1 · Too Many Tabs')
  assert.match(plain(s1.modules[0].paragraphs[0]), /Today’s consumer has too many tabs open\. Culture is fragmented but flat, with audience attention split across an endless amount of platforms, formats and subcultures\. Entire industries have optimized around engagement, reach, and virality\.$/)
  assert.equal(plain(s1.headline), 'It has never been easier to be seen, or harder to be remembered.')
  // One body box: the bold "And yet…" lead-in is a Kicker paragraph inside it (was its own module).
  assert.deepEqual(s1.modules.map((m) => m.type), ['copy', 'stat', 'video'])
  const kicker = s1.modules[0].paragraphs.at(-1)
  assert.equal(kicker.style, 'kicker')
  assert.equal(kicker.spans.map((x) => x.text).join(''), 'And yet, it is harder than ever to create work that is remembered by audiences in 2026 — for creators and brands alike.')
  assert.ok(content.sections.every((s) => s.modules.every((m) => !('emphasis' in m))))
  const stat = s1.modules[1]
  assert.equal(stat.variant, 'meter')
  assert.equal(stat.value, 70)
  const video = s1.modules[2]
  assert.equal(video.name, 'Lea Karam')
  assert.equal(video.length, '01:01')
  assert.equal(video.link, 'https://uk.linkedin.com/in/lea-karam')
  assert.match(video.src, /^https:\/\/cdn\.sanity\.io\/files\/za6m18kc\//)
})

test('Section 2 (spine copy): Goodhart’s Law, the Forbes source link, the 57% stat, and Matheus Faustino with headshot and link', () => {
  const s2 = content.sections[1]
  assert.equal(s2.id, 'metrics')
  assert.equal(s2.pill, '2 · The Numbers Game')
  assert.deepEqual(s2.modules.map((m) => m.type), ['copy', 'stat', 'quote'])
  const copy = s2.modules[0].paragraphs
  assert.match(plain(copy[0]), /^Real-time engagement metrics completely changed the creative industry/)
  assert.match(plain(copy[1]), /\*\*Goodhart’s Law\*\*/)
  assert.equal(copy.length, 3)
  assert.match(plain(copy[0]), /Today, those metrics have become targets to optimize towards\.$/)
  assert.match(plain(copy[1]), /\[definition of a view count\]\(https:\/\/www\.forbes\.com\/.+\) shifted again, with YouTube announcing it will count a public view from the first frame\.$/)
  assert.equal(plain(copy[2]), '**The industry is beginning to question that distinction.** About **57%** of Webby Judges are losing trust in the number of views or likes as proof that creative work is good.')
  const stat = s2.modules[1]
  assert.equal(stat.big, '57%')
  assert.equal(stat.question, 'Have you stopped treating a high number of views or likes as evidence that work is good or effective?')
  const q = s2.modules[2].quotes[0]
  assert.equal(q.name, 'Jared Carneson')
  assert.equal(q.role, 'Global Head of Social, Creator and Partnership Marketing, Adobe')
  assert.equal(q.photo, '/map/w31/sections/jared-carneson.jpg')
  assert.match(q.text, /^Reach tells you something was served/)
})

test('Section 3 (Optimization-Maxxing): lead headline, three paragraphs, the Q8 ranking, and a quote pair (Jason Kwon, Nicolle Lopez)', () => {
  const s3 = content.sections[2]
  assert.equal(s3.id, 'optimization')
  assert.equal(s3.pill, '3 · An Era of Optimization-Maxxing')
  assert.equal(plain(s3.headline), 'When we optimize for the same numbers, work begins to look the same.')
  assert.deepEqual(s3.modules.map((m) => m.type), ['copy', 'stat', 'quote'])
  assert.equal(s3.modules[0].paragraphs.length, 3)
  assert.match(plain(s3.modules[0].paragraphs[1]), /\[Szilveszter Makó faced online criticism\]\(https:\/\/www\.instagram\.com\/p\/DfFmqVln-Qv\//)
  assert.match(plain(s3.modules[0].paragraphs[0]), /^\*\*Audience feedback is now baked into the creative process\.\*\* The \[/)
  const links = (s) => [...s.matchAll(/\[([^\]]+)\]\(https?:/g)].map((m) => m[1])
  assert.deepEqual(links(s3.modules[0].paragraphs[0]), ['millennial pause', 'Thought slop', 'CEOs taste-testing their own food', 'mispronounced words'])
  const stat = s3.modules[1]
  assert.equal(stat.variant, 'split')
  assert.equal(stat.caption, 'AI for AI’s sake is the tactic Webby Judges are most tired of seeing online.')
  assert.deepEqual(stat.parts.map((p) => p.value), [27, 23, 17, 16, 16])
  assert.equal(stat.parts[0].detail, 'Slop, AI aesthetics, AI features in everything')
  assert.equal(stat.parts[0].color, 'var(--w31-green)', '#1 takes the section color')
  assert.equal(new Set(stat.parts.map((p) => p.color)).size, 5, 'each tactic its own brand color')
  assert.deepEqual(s3.modules[2].quotes.map((q) => q.name), ['Jason Kwon', 'Nicolle Lopez'])
  assert.equal(s3.modules[2].quotes[0].photo, '/map/w31/sections/jason-kwon.jpg')
  assert.deepEqual(s3.modules[2].quotes[0].cta, { label: 'Read His Interview', href: 'https://www.webbyawards.com/openais-jason-kwons-take-on-future-forward-work' })
  assert.equal(s3.modules[2].quotes[1].photo, '/map/w31/sections/nicolle-lopez.jpg')
})

test('Section 4 (Still, Read the Room): spine copy, the 72% stat, Gerde quote and Gerde video', () => {
  const s4 = content.sections[3]
  assert.equal(s4.id, 'listening')
  assert.equal(s4.pill, '4 · Still, Read the Room')
  assert.equal(plain(s4.headline), 'There is still merit in audience feedback; it tells you what’s landing.')
  assert.deepEqual(s4.modules.map((m) => m.type), ['copy', 'stat', 'video'])
  assert.equal(plain(s4.modules[0].paragraphs.at(-1)), 'Listen to your audience but be clear on what you are listening for.')
  assert.equal(s4.modules[1].big, '72%')
  const v = s4.modules[2]
  assert.match(v.quote, /^There absolutely is that audience feedback loop/)
  assert.equal(v.name, 'James Gerde')
  assert.equal(v.length, '00:43')
  assert.equal(v.src, '/map/w31/video/04-james-gerde.mp4')
})

test('Section 5 (If Metrics Aren’t the Signal): copy, Lea video (clip TK), kicker, Josué quote, Q5 bars out of 100', () => {
  const s5 = content.sections[4]
  assert.equal(s5.id, 'signals')
  assert.equal(s5.pill, '5 · Work Worth Passing On')
  assert.equal(plain(s5.headline), 'The signals worth trusting move beyond the view.')
  // Jordan Chiles's quote and Lea's video sit side by side (like Section 3's quote pair).
  assert.deepEqual(s5.modules.map((m) => m.type), ['copy', 'stat', 'pair'])
  const [jq, lv] = s5.modules[2].items
  assert.deepEqual([jq.type, jq.quotes[0].name, jq.quotes[0].link, jq.quotes[0].photo], ['quote', 'Jordan Chiles', 'https://www.instagram.com/jordanchiles/?hl=en', '/map/w31/sections/jordan-chiles.jpg'])
  assert.equal(lv.type, 'video')
  assert.deepEqual(jq.quotes[0].cta, { label: 'Read Her Interview', href: 'https://www.webbyawards.com/jordan-chiles-on-winning-with-sports-storytelling/' })
  assert.equal(plain(s5.modules[0].paragraphs.at(-1)), 'Being memorable is what makes attention matter, to create lasting value. Yet, it is difficult to achieve.')
  // Nick: only one Lea Karam video in the report (Section 1). Max Zavidow moves here from Section 6.
  assert.equal(lv.name, 'Max Zavidow')
  assert.equal(lv.src, '/map/w31/video/06-max-zavidow.mp4')
  assert.match(plain(s5.modules[0].paragraphs[1]), /^So what do they trust instead\? \*\*Creative leaders say the strongest signals go beyond exposure\.\*\* A share/)
  const q5 = s5.modules[1]
  assert.equal(q5.variant, 'bars')
  assert.deepEqual(q5.bars.map((b) => b.value), [85, 75, 66, 39, 34])
  assert.equal(q5.question, 'Of these metrics, which are the best signals of quality work? Rank your top three.')
})

test('Section 6 (Why Being Memorable Matters): spine copy with both source links, Jason Kwon quote, Max Zavidow video', () => {
  const s6 = content.sections[5]
  assert.equal(s6.id, 'why-memorable')
  assert.equal(s6.pill, '6 · Why Being Memorable Matters')
  // Jason's quote and Max's video in the staggered pair layout, like Section 5.
  assert.deepEqual(s6.modules.map((m) => m.type), ['copy', 'pair'])
  const copy = s6.modules[0].paragraphs
  assert.match(plain(copy[1]), /\[analysis of 4,300\+ brand observations\]\(https:\/\/tolunacorporate\.com\//)
  assert.match(plain(copy[1]), /\[contributed 42% of income\]\(https:\/\/www\.midiaresearch\.com\//)
  assert.equal(plain(copy[2]), 'So what makes work memorable? Our community points to the feelings and experiences people carry with them.')
  const q = s6.modules[1].items[0].quotes[0]
  assert.equal(q.text, 'Do they remember the idea and who it came from? Do they share it… talk about it with friends or do something differently because of it? Cultural resonance becomes visible when people carry the work beyond its original placement and make it part of their lives.')
  assert.equal(q.name, 'Jason Kwon')
  assert.equal(q.photo, '/map/w31/sections/jason-kwon.jpg')
  const v = s6.modules[1].items[1]
  assert.equal(v.name, 'Jordan Newman')
  assert.deepEqual([v.role, v.src, v.length], ['Head of Content Partnerships, Spotify', '/map/w31/video/06-jordan-newman.mp4', '00:46'])
  assert.equal(v.quote, 'People who have managed to build really deep relationships with an audience… that is the content that’s gonna rise to the top.')
})

test('drawer quotes: James Gerde in Meaning (his interview), Jordan Chiles in Form (placeholder)', () => {
  assert.equal(poleCopy.meaning.quote.text, 'It’s about the memories and the special place it holds, whether that’s from the viewer’s point of view or all of the people who worked on it. **The longer that chain can be of recorded memory, the more special it is.**')
  assert.equal(poleCopy.meaning.quote.name, 'James Gerde, Artist & Filmmaker')
  assert.match(poleCopy.form.quote.text, /how you bring people into it matters\.$/)
  assert.equal(poleCopy.form.quote.name, 'Jordan Chiles, Two-Time Olympian and Gold Medalist')
})

test('About The Webby Awards closes the report: spine copy, deadline, ENTER NOW button', () => {
  const a = content.about
  assert.equal(a.heading, 'About The Webby Awards')
  assert.equal(a.paragraphs[0], '[The Webby Awards](https://www.webbyawards.com/) is the leading international award honoring excellence on the Internet.')
  assert.match(a.paragraphs[1], /^Established in 1996 during the Web’s infancy/)
  assert.match(a.paragraphs[2], /\*\*Show Your Work\*\*\. The 31st Annual Webby Awards has expanded its categories across Sports, Creators, Podcasts, AI, Social, and more\.$/)
  assert.equal(a.deadline, 'Submit your projects before the **Final Entry Deadline on Friday, December 18.**')
  assert.equal(a.cta.label, 'ENTER NOW')
})

test('Meaning drawer copy (Map Copy)', () => {
  assert.equal(poleCopy.meaning.headline, 'Meaning: Audiences remember what moved them.')
  assert.equal(poleCopy.meaning.copy, 'This is the foundation of memorable work: the human insight, emotion or point of view that makes the work matter.')
})

test('Form drawer copy (Map Copy)', () => {
  assert.equal(poleCopy.form.headline, 'Form: A shape your audience can hold onto.')
  assert.equal(poleCopy.form.copy, 'Form gives life to your idea. It is a shape that helps people hold on to a meaningful idea, and the execution that carries it.')
})

test('Lea Karam has one video in the report (Section 1)', () => {
  const vids = content.sections.flatMap((s) => s.modules.flatMap((m) => (m.type === 'pair' ? m.items : [m]))).filter((m) => m.type === 'video')
  assert.deepEqual(vids.filter((v) => v.name === 'Lea Karam').length, 1)
})

test('color in the copy (Nick): each section headline colors one phrase, and each section underlines one key phrase in its copy', () => {
  const acc = (s) => [...s.matchAll(/\{\{(.+?)\}\}/g)].map((m) => m[1])
  const want = {
    attention: ['harder to be remembered.', 'Today’s consumer has too many tabs open.'],
    metrics: ['meaning.', 'the less those views tell us about its quality'],
    optimization: ['look the same.', 'audience feeds begin to look and feel similar'],
    listening: ['what’s landing.', 'experimenting and optimizing are different'],
    signals: ['beyond the view.', 'Both are signs that memory is starting to form.'],
    'why-memorable': ['long after', 'Our community points to the feelings and experiences people carry with them.'],
  }
  for (const s of content.sections) {
    assert.deepEqual(acc(s.headline), [want[s.id][0]], s.id + ' headline')
    const copy = s.modules.filter((m) => m.type === 'copy').flatMap((m) => m.paragraphs).flatMap((p) => (typeof p === 'string' ? acc(p) : []))
    assert.deepEqual(copy, [want[s.id][1]], s.id + ' copy')
  }
})

test('credits page: Created By lists the W31 team in order, with their titles', async () => {
  const { content } = await import('./content.ts')
  assert.equal(content.credits.heading, 'Credits')
  assert.equal(content.credits.groups.length, 1)
  const g = content.credits.groups[0]
  assert.equal(g.label, 'Created By')
  assert.deepEqual(g.people.map((p) => `${p.name} | ${p.title}`), [
    'Jordana Jarrett | Head of Brand Strategy, The Webby Group',
    'Jesse Feister | Executive Director, The Webby Group',
    'Nick Borenstein | General Manager, The Webby Awards',
    'Nix Shizheng Ni | Senior Design Lead',
    'Nidha Kattil Veettil | Group Marketing Director, The Webby Group',
    'Jani Dumapit | Social Media Manager, The Webby Group',
    'Alice Shu | Marketing Content Associate, The Webby Group',
    'Lainey Parker | Project Intern, The Webby Group',
    'Steve Marchese | Chief Production Officer & Executive Producer',
  ])
})

test('every Created By name links to their LinkedIn', async () => {
  const { content } = await import('./content.ts')
  assert.deepEqual(Object.fromEntries(content.credits.groups[0].people.map((p) => [p.name, p.url])), {
    'Jordana Jarrett': 'https://www.linkedin.com/in/jordanajarrett/',
    'Jesse Feister': 'https://www.linkedin.com/in/jesse-feister-6552b174/',
    'Nick Borenstein': 'https://www.linkedin.com/in/nborenstein/',
    'Nix Shizheng Ni': 'https://www.linkedin.com/in/nixni/',
    'Nidha Kattil Veettil': 'https://www.linkedin.com/in/nidhakattilveettil',
    'Jani Dumapit': 'https://www.linkedin.com/in/janielledumapit',
    'Alice Shu': 'https://www.linkedin.com/in/alice-shu',
    'Lainey Parker': 'https://www.linkedin.com/in/lainey-parker-69a35b37a',
    'Steve Marchese': 'https://www.linkedin.com/in/stevemarchese',
  })
})

test('phones get a second bold instruction above the line: swipe the map', () => {
  const [tap, swipe] = content.intro.framing.explore
  assert.match(tap.text, /^\*\*Click a shape/)
  assert.equal(swipe.text, '**Swipe the map to see both sides.**')
  assert.equal(swipe.phoneOnly, true)
  assert.equal(tap.phoneOnly, undefined)
  assert.equal(content.intro.framing.swipe, undefined)
})

test('every ticker item opens the drawer where that memory lives; Subway Takes is replaced by an international-event memory', async () => {
  const { themes } = await import('./themes.ts')
  const ids = new Set(themes.map((t) => t.id))
  for (const t of content.ticker) assert.ok(t.theme && ids.has(t.theme), `${t.text} → ${t.theme}`)
  assert.ok(!content.ticker.some((t) => /Subway Takes/.test(t.text)))
  const gta = content.ticker.find((t) => /GTA 6/.test(t.text))
  assert.equal(gta.theme, 'novelty')
  assert.ok(themes.find((t) => t.id === 'novelty').answers.some((a) => /GTA 6/.test(a.project)))
})

test('teaser gate: the report is free up to Section 1, then a wall with a "keep reading" button (2026-12-03)', () => {
  assert.equal(content.gate.keepReading, 'Sign up to keep reading')
  assert.equal(content.gate.freeUntil, 'attention')
  assert.ok(content.sections.some((s) => s.id === content.gate.freeUntil))
})
