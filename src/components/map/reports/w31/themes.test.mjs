import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { validateThemes, computeThemeStats } from './themeMath.ts'

test('seed data is valid', () => {
  assert.deepEqual(validateThemes(themes), [])
})

test('seed data matches the JSON, everyone (376 coded answers, 64/36)', () => {
  const s = computeThemeStats(themes)
  assert.equal(themes.length, 18)
  assert.equal(s.total, 376)
  assert.equal(s.poles.meaning.label, '64%')
  assert.equal(s.poles.form.label, '36%')
  // Humour is 47/376 = 12.5% exactly: shows as 13%
  assert.equal(s.themes.find((t) => t.id === 'humour').label, '13%')
})

test('every theme uses a Webby 31 brand color from brand.css', () => {
  for (const t of themes) {
    assert.match(t.color, /^var\(--w31-(beige|blue|blue-light|yellow|orange|forest|watermelon|green|pink)\)$/, `${t.id} color ${t.color}`)
    assert.match(t.ink, /^var\(--w31-(ink|beige)\)$/, `${t.id} ink ${t.ink}`)
  }
})

test('with the real data, blobs on the same side barely overlap after spreading', async () => {
  const { spreadPositions, BLOB_RADIUS } = await import('./themeMath.ts')
  const s = spreadPositions(computeThemeStats(themes), 1.15)
  for (const a of s.themes) for (const b of s.themes) {
    if (a.id >= b.id || a.pole !== b.pole || !a.size || !b.size) continue
    const d = Math.hypot(a.x - b.x, a.y - b.y)
    const min = (a.size + b.size) * BLOB_RADIUS
    assert.ok(d >= min * 0.97, `${a.id} and ${b.id} overlap: ${Math.round(d)} < ${Math.round(min)}`)
  }
})

// Theme families from w31-report-data-themes.json. Color = family, so readers can trust "same color, same family".
const FAMILY = {
  humour: 'Feeling', emotion: 'Feeling', delight: 'Feeling', nostalgia: 'Feeling',
  voice: 'Presence', authorship: 'Presence', insight: 'Substance', stakes: 'Substance',
  shared: 'Belonging', recognition: 'Belonging', novelty: 'Invention', concept: 'Invention',
  narrative: 'Structure', format: 'Structure', craft: 'Execution', spectacle: 'Execution',
  stickiness: 'Spread', participation: 'Spread',
}

test('each theme family has its own color, and no two families share one', () => {
  const byFamily = {}
  for (const t of themes) (byFamily[FAMILY[t.id]] ??= new Set()).add(t.color)
  assert.equal(Object.keys(byFamily).length, 8)
  for (const [fam, colors] of Object.entries(byFamily)) assert.equal(colors.size, 1, `${fam} uses ${[...colors]}`)
  const all = Object.values(byFamily).map((c) => [...c][0])
  assert.equal(new Set(all).size, 8, `families sharing a color: ${all}`)
})

test('drawer text color reads on the theme color: beige on forest green, black on the lighter brand colors', async () => {
  const { themes } = await import('./themes.ts')
  for (const t of themes) {
    const expected = t.color === 'var(--w31-forest)' ? 'var(--w31-beige)' : 'var(--w31-ink)'
    assert.equal(t.ink, expected, `${t.name} drawer text`)
  }
})

test('Humor drawer copy from the Map Copy tab: why-it-works paragraph, linked Estonia memory, NZ Herpes Foundation case study with video', async () => {
  const { themes } = await import('./themes.ts')
  const h = themes.find((x) => x.id === 'humour')
  assert.match(h.copy, /^Humor was the most common reason pieces stuck with people\./)
  assert.equal(h.answers[1].project, 'Estonia’s “Born From Culture” travel ad')
  assert.equal(h.answers[1].link, 'https://www.youtube.com/watch?v=Zky3c_ETLiY')
  const c = h.caseStudy
  assert.equal(c.title, 'Make New Zealand the Best Place in the World to Have Herpes')
  assert.equal(c.award, 'Webby Winner, Health & Wellness')
  assert.match(c.awardHref, /^https:\/\/winners\.webbyawards\.com\//)
  assert.equal(c.line, 'The New Zealand Herpes Foundation and creative studio ED found meaning in making light of a taboo subject.')
  assert.equal(c.src, '/map/w31/cases/humor-nz-herpes.mp4')
  assert.equal(c.poster, '/map/w31/cases/humor-nz-herpes.jpg')
  assert.equal(c.length, undefined)
})

test('Craft drawer (Map Copy): new line, two attributed memories, Storm case study playing from YouTube with a copyright credit', async () => {
  const { themes } = await import('./themes.ts')
  const c = themes.find((x) => x.id === 'craft')
  assert.equal(c.line, 'It was well made.')
  assert.deepEqual(c.answers.map((a) => a.project), ['Yung Lean’s ‘Storm’ music video', 'Coinbase: Your Way Out ad'])
  assert.equal(c.answers[0].by, 'Julijus Rebic, Executive Creative Director, Grabarz & Partner')
  assert.equal(c.answers[1].by, 'Steve Rock, Partner & CCO, Good Kids')
  const cs = c.caseStudy
  assert.equal(cs.title, 'Gener8ion & Yung Lean: Storm, directed by Romain Gavras')
  assert.equal(cs.youtube, 'x6_mbnsh6VU')
  assert.equal(cs.credit, 'Copyright © Romain Gavras, 2026')
  assert.equal(cs.poster, '/map/w31/cases/craft-storm.webp')
})

test('Craft has a full memory list behind "See all": judges (credited where they opted in, else anonymous) and Community Talks, without repeating the two highlights', async () => {
  const { themes } = await import('./themes.ts')
  const c = themes.find((x) => x.id === 'craft')
  const all = c.allMemories
  assert.equal(all.filter((m) => m.group === 'judge').length, 13)
  assert.equal(all.filter((m) => m.group === 'community').length, 13)
  assert.equal(all.filter((m) => m.group === 'judge' && !m.by).length, 0, 'every judge row says who, or "Webby Judge"')
  assert.ok(all.some((m) => m.by === 'Webby Judge'), 'anonymous judges are labeled Webby Judge')
  for (const h of c.answers) assert.ok(!all.some((m) => m.why === h.why), `highlight repeated: ${h.project}`)
  assert.equal(c.mentions, 52)
})

test('Emotion drawer (Map Copy): why it works, two highlights, A Plastic Ocean case study on Vimeo, full list with repeats grouped', async () => {
  const { themes } = await import('./themes.ts')
  const { groupByProject } = await import('./memoryGroups.ts')
  const e = themes.find((x) => x.id === 'emotion')
  assert.match(e.copy, /^One third of Webby Judges agreed that evoking emotion is what turns a moment into a memory\./)
  assert.deepEqual(e.answers.map((a) => a.project), ['Bad Bunny’s Super Bowl halftime show', 'A Plastic Ocean'])
  assert.equal(e.answers[1].by, 'Ihor Chupryna, Stage Director, Weplay Studios')
  assert.equal(e.caseStudy.title, 'A Plastic Ocean by UNSHOT')
  assert.equal(e.caseStudy.award, 'Webby Winner, Best Use of AI, Video & Film')
  assert.equal(e.caseStudy.vimeo, '1148233221')
  const g = groupByProject(e.allMemories)
  assert.equal(g.find((x) => x.project === '‘Punch’ the Monkey').voices.length, 3)
  for (const h of e.answers) assert.ok(!e.allMemories.some((m) => m.why === h.why), h.project)
  assert.ok(!e.allMemories.some((m) => /\(|TBC/.test(m.by ?? '')), 'cities only, no companies')
})

test('Nostalgia drawer (Map Copy): why it works with a bold lead, three memories, Original Forever case study on Vimeo', async () => {
  const { themes } = await import('./themes.ts')
  const n = themes.find((x) => x.id === 'nostalgia')
  assert.match(n.copy, /^\*\*Nostalgia gives people a way into the work\.\*\* A familiar song or an old internet reference brings/)
  assert.deepEqual(n.answers.map((a) => a.project), ['Mariah Carey opening the Christmas season', 'Justin Bieber at Coachella', 'Madonna’s Times Square album launch'])
  assert.equal(n.answers[2].by, 'Community Talk, New York')
  assert.equal(n.caseStudy.title, 'Original Forever by Johannes Leonardo')
  assert.equal(n.caseStudy.vimeo, '1148067928')
})

test('Delight drawer (Map Copy): new line, three memories, Fat Bear Week case study linking out (no video)', async () => {
  const { themes } = await import('./themes.ts')
  const d = themes.find((x) => x.id === 'delight')
  assert.equal(d.line, 'Small joys stick in a heavy feed.')
  assert.deepEqual(d.answers.map((a) => a.project), ['‘Punch’ the Monkey', '‘Jimothy’ the Raccoon', 'M&S store deep dives'])
  assert.equal(d.caseStudy.title, 'Fat Bear Week by Explore.org')
  assert.equal(d.caseStudy.href, 'https://explore.org/fat-bear-week')
  assert.equal(d.caseStudy.youtube ?? d.caseStudy.vimeo ?? d.caseStudy.src, undefined)
})

test('Voice drawer (Map Copy): bold lead, three memories, Museum Rizzler case study linking to Instagram', async () => {
  const { themes } = await import('./themes.ts')
  const v = themes.find((x) => x.id === 'voice')
  assert.match(v.copy, /^\*\*Voice gives people someone to remember; an unswappable presence\.\*\*/)
  assert.deepEqual(v.answers.map((a) => a.project), ['Pablo Rochat’s Nike campaign', 'Claudia Winkleman x British Museum', 'Druski’s SNL sketch'])
  assert.equal(v.caseStudy.title, 'Museum Rizzler by National Gallery of Art')
  assert.equal(v.caseStudy.href, 'https://www.instagram.com/p/DSbLzBLDaBj/')
})

test('Authorship drawer (Map Copy): bold lead, three memories, Dr Pepper jingle case study (plays the clip)', async () => {
  const { themes } = await import('./themes.ts')
  const a = themes.find((x) => x.id === 'authorship')
  assert.match(a.copy, /^\*\*Authorship makes the human behind the work visible\.\*\*/)
  assert.deepEqual(a.answers.map((m) => m.project), ['Jacquemus, Simon’s grandmother', 'TBWA’s 2026 rebrand', 'Mythical Kitchen’s “Last Meals”'])
  assert.equal(a.answers[1].by, 'Diego Benitez, Senior Art Director, Leo Chicago')
  assert.equal(a.caseStudy.title, 'The Dr Pepper Jingle by Deutsch')
  assert.equal(a.caseStudy.src, '/map/w31/cases/authorship-dr-pepper.mp4')
  assert.ok(!a.caseStudy.line.endsWith('”'), 'no stray closing quote')
})

test('Shared Moment drawer (Map Copy): why it works, three memories, Gap Better in Denim case study (YouTube)', async () => {
  const { themes } = await import('./themes.ts')
  const s = themes.find((x) => x.id === 'shared')
  assert.match(s.copy, /^Some work becomes memorable because it created a shared moment\./)
  assert.deepEqual(s.answers.map((a) => a.project), ['World Cup 2026', 'Artemis II', 'The H3H3 divorce'])
  assert.equal(s.caseStudy.title, 'Gap: Better in Denim by Invisible Dynamics')
  assert.equal(s.caseStudy.youtube, 'mmToVio7ASA')
  assert.match(s.caseStudy.line, /^Gap set KATSEYE to a Kelis track/)
})

test('Recognition drawer (Map Copy): why it works, two memories, IKEA Proudly Second Best case study (links out)', async () => {
  const { themes } = await import('./themes.ts')
  const r = themes.find((x) => x.id === 'recognition')
  assert.match(r.copy, /^Recognition is the “that’s so me” moment\./)
  assert.deepEqual(r.answers.map((a) => a.project), ['Slushy Noobz', 'Marty Supreme on Christmas Day'])
  assert.equal(r.caseStudy.title, 'Al-Futtaim IKEA: Proudly Second Best by David and Ingo')
  assert.match(r.caseStudy.href, /^https:\/\/www\.ikea\.com\//)
})

test('Stickiness drawer (Map Copy): new line, three memories, InStyle The Intern case study (links to TikTok)', async () => {
  const { themes } = await import('./themes.ts')
  const s = themes.find((x) => x.id === 'stickiness')
  assert.equal(s.line, 'It was quotable and memeable.')
  assert.deepEqual(s.answers.map((a) => a.project), ['The Coldplay kiss cam', 'The Dr Pepper jingle', 'Nicole Kidman’s AMC ads'])
  assert.equal(s.answers[0].by, 'David Corns, CMO, Turo')
  assert.equal(s.caseStudy.title, 'The Intern by InStyle')
  assert.match(s.caseStudy.href, /^https:\/\/www\.tiktok\.com\/@\/video\/7535489200817245470$/)
})

test('Participation drawer (Map Copy): why it works, two attributed memories, Filet-O-Fish Facebook Society case study (links out)', async () => {
  const { themes } = await import('./themes.ts')
  const p = themes.find((x) => x.id === 'participation')
  assert.match(p.copy, /^\*\*Participatory work gives people something meaningful to do\.\*\*/)
  assert.deepEqual(p.answers.map((a) => a.by), ['Rafael Barbosa, Senior Art Director, Publicis Brazil', 'Ryan Caidic, ECD, TBWA'])
  assert.equal(p.caseStudy.title, 'Filet-O-Fish Facebook Society by Leo UK')
  assert.equal(p.caseStudy.award, 'Webby Winner, Best Community Engagement')
})

test('Concept drawer (Map Copy): new line, two memories, Field Barcode case study (YouTube)', async () => {
  const { themes } = await import('./themes.ts')
  const c = themes.find((x) => x.id === 'concept')
  assert.equal(c.line, 'The idea was crystal clear.')
  assert.match(c.copy, /^The strongest concepts make their point in an instant\./)
  assert.deepEqual(c.answers.map((a) => a.project), ['Kit Kat’s reply to the Outlook outage', 'Columbia’s ‘Expedition Impossible’ flat-earth ad'])
  assert.equal(c.caseStudy.title, 'Field Barcode by GUT São Paulo')
  assert.equal(c.caseStudy.youtube, '446yzkeQ8Wc')
})

test('Spectacle drawer (Map Copy): why it works, two memories, Severance The Cube case study (YouTube)', async () => {
  const { themes } = await import('./themes.ts')
  const s = themes.find((x) => x.id === 'spectacle')
  assert.match(s.copy, /^Spectacle is one of the rarest reasons, and the most literal/)
  assert.deepEqual(s.answers.map((a) => a.project), ['Fergie’s concert flip', 'Arnold Schwarzenegger melting down old robots'])
  assert.equal(s.caseStudy.title, 'Severance S2: The Cube by Apple TV+')
  assert.equal(s.caseStudy.youtube, 'QYVyTvnAsQw')
})

test('Narrative drawer (Map Copy): why it works, two memories, Tough Cookie podcast case study (links out)', async () => {
  const { themes } = await import('./themes.ts')
  const n = themes.find((x) => x.id === 'narrative')
  assert.match(n.copy, /^A story worth following\./)
  assert.deepEqual(n.answers.map((a) => a.project), ['Oreogate', 'Scamanda'])
  assert.equal(n.caseStudy.title, 'Tough Cookie by Vanity Fair')
  assert.equal(n.caseStudy.href, 'https://www.vanityfair.com/podcast/tough-cookie-the-wally-famous-amos-story')
  assert.equal(n.caseStudy.cta, 'Listen')
})

test('Format drawer (Map Copy): why it works, two memories, The Scene by Marc Jacobs case study (YouTube with its own still)', async () => {
  const { themes } = await import('./themes.ts')
  const f = themes.find((x) => x.id === 'format')
  assert.match(f.copy, /^Format is the container people remember/)
  assert.deepEqual(f.answers.map((a) => a.project), ['FOMO Show', 'Squarespace brand site'])
  assert.equal(f.caseStudy.title, 'The Scene by Marc Jacobs')
  assert.equal(f.caseStudy.youtube, 'cQwRMDawmgo')
  assert.equal(f.caseStudy.poster, '/map/w31/cases/format-marc-jacobs.jpg')
})

test('Insight drawer (Map Copy): why it works, two memories, National Geographic social case study (links to Instagram)', async () => {
  const { themes } = await import('./themes.ts')
  const i = themes.find((x) => x.id === 'insight')
  assert.match(i.copy, /^Work that changed how people think/)
  assert.deepEqual(i.answers.map((a) => a.project), ['Nathan Fielder', 'decodethevote.com'])
  assert.equal(i.caseStudy.title, 'National Geographic')
  assert.equal(i.caseStudy.award, 'Webby Winner, Science & Education, Social')
  assert.equal(i.caseStudy.href, 'https://www.instagram.com/reel/DNTl_-lAGXG/')
  assert.equal(i.caseStudy.poster, '/map/w31/cases/insight-national-geographic.jpg')
})

test('Stakes drawer (Map Copy): why it works, two memories, Zohran for NYC case study (YouTube with its own still)', async () => {
  const { themes } = await import('./themes.ts')
  const s = themes.find((x) => x.id === 'stakes')
  assert.match(s.copy, /^Some work reaches beyond the feed/)
  assert.deepEqual(s.answers.map((a) => a.project), ['Australian social media ban', 'ICE coverage'])
  assert.equal(s.caseStudy.title, 'Zohran for NYC by Melted Solids')
  assert.equal(s.caseStudy.award, 'Webby Winner, Politics & Advocacy')
  assert.equal(s.caseStudy.youtube, 'QyL4PsmA3u8')
  assert.equal(s.caseStudy.poster, '/map/w31/cases/stakes-zohran-for-nyc.jpg')
})

test('Novelty drawer (Map Copy): new line, why it works, two memories, no case study yet', async () => {
  const { themes } = await import('./themes.ts')
  const n = themes.find((x) => x.id === 'novelty')
  assert.equal(n.line, 'It is entirely unique.')
  assert.match(n.copy, /^An unusual format, an absurd idea or a familiar world/)
  assert.deepEqual(n.answers.map((a) => a.project), ['GTA 6 gameplay special on Netflix', 'Rumpelstiltskin AI reviews'])
  assert.equal(n.caseStudy, undefined)
})

test('drawer headlines match the list from Jordana (all 18 themes, each ending in a period)', async () => {
  const { themes } = await import('./themes.ts')
  const lines = Object.fromEntries(themes.map((t) => [t.name, t.line]))
  assert.deepEqual(lines, {
    Humor: 'A laugh is the fastest way in.',
    Emotion: 'It made me feel something.',
    Delight: 'Small joys stick in a heavy feed.',
    Nostalgia: 'It took me back.',
    Voice: 'A real person with a point of view.',
    Authorship: 'You can feel who made it.',
    'Shared Moment': 'Everyone was talking about it.',
    Recognition: 'I saw myself in it.',
    Insight: 'It changed how I think.',
    Stakes: 'It mattered in the real world.',
    Novelty: 'It is entirely unique.',
    Concept: 'The idea was crystal clear.',
    Stickiness: 'It was quotable and memeable.',
    Participation: 'It let everyone join the fun.',
    Craft: 'It was well made.',
    Spectacle: 'It was too big to look away.',
    Narrative: 'It had a story to follow.',
    Format: 'The format itself was the hook.',
  })
})
