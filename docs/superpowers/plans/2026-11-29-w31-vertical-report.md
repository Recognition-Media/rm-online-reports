# W31 Vertical Report Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the W31 "By Popular Demand" report from a ring, pop-up and tour layout into a vertical scroll narrative: landing, the question, how we answered, Part 1, the turn, a quote, Part 2, "What makes something stick?" (three beats) and takeaways.

**Architecture:** The `map` template keeps its id, landing, top bar, sign-up gate, data modules, video and voice blocks. `MapStage`, the ring, the pop-up and the tour bar are replaced by `ScrollReport`, which renders an ordered `sections` list from `content.ts`, plus a slim sticky progress rail. Part 2 is one template section, `FieldBeats`: Beat 1 is a static 64/36 split, Beat 2 is the report's family-cloud field (with a list version on phones), and Beat 3 is the existing theme drawer. All copy stays in `content.ts` and `themes.ts`.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, plain scoped CSS under `.map-root`, `node --test` with type stripping.

**Spec:** `docs/superpowers/specs/2026-11-26-w31-scroll-restructure.md`, plus the narrative spine (Claude Doc https://claude.ai/artifact/BZs66ViR9DxfpB78EbRee2, rev 3849), which supplies all copy below.

## Global Constraints

- **Only the W31 report changes.** Every changed file must pass this check, which must print nothing: `git diff --name-only origin/main...HEAD | grep -vE '^(docs/superpowers/|src/components/map/|public/map/w31/|src/components/ReportView.tsx|src/sanity/schemas/report.ts|src/sanity/types.ts|src/app/\[slug\]/page.tsx)'`. This plan touches only `src/components/map/` and `docs/superpowers/`.
- Template id stays `map`; slug `by-popular-demand`; Sanity is not changed.
- Two fonts: Terminal Grotesque (`--map-font-display`) for big headers and data numbers; Aktiv Grotesk for body; subheaders in Aktiv Bold (`--map-font-subhead`, `--map-subhead-weight`). **Subheaders are never italic.**
- Palette colors are for data only (family colors, bars, split). Buttons use `.map-btn` primary/secondary.
- Report background stays at 30%.
- **Do not reuse the answers-sorting animation for Beat 1** (rejected: "doesn't fit the Webby 31 creative"). Beat 1 is static.
- No brand-shape stencils, extra blur or one-corner treatments, and no side drawer for sections.
- Files imported by `*.test.mjs` must have no extension-less runtime imports (type-only imports are fine).
- Gates: `node --test 'src/components/map/**/*.test.mjs'`, `npx eslint src/components/map`, `npx tsc --noEmit`. (Repo-wide lint already fails on main; lint only `src/components/map`.)
- Never run `npm run build` while the dev server runs; stop it first and restart it afterwards.
- Commit locally after each task. **Do not push until Jordana says so.**

## Review Focus

1. **A data update makes "Two out of three" false.** If Meaning drifts outside 60–70%, the locked Beat 1 headline would be wrong. A test fails the build (Task 2).
2. **A tie at the top-10 cut-off.** Delight and Stakes both lead 18 answers (ranks 10 and 11). "Case studies for the top 10 only" must count ties together, not drop one at random (Task 6).
3. **Phones (~400px).** The 1440×900 field scaled to 400px makes theme names about 3px tall. Below 720px the reader gets a tappable family list that opens the same drawers (Task 5).
4. **The rail at the bottom of the page.** The short Takeaways section never reaches the probe line, so the rail would stay on Part 2. At the bottom of the page, the last item must be active (Task 3).
5. **Drawer keyboard use.** Escape closes the drawer and focus returns to the shape or list item that opened it (Task 5, manual check in Task 8).

---

## File Map

| File | Change | Responsibility |
|---|---|---|
| `src/components/map/types.ts` | Modify | Section types replace `MapStop`; `MapReportConfig` gains `CenterCompact`, `poleShares` |
| `src/components/map/modules/validate.ts` (+ test) | Rewrite | `validateSections` / `assertValidSections` |
| `src/components/map/reports/w31/content.ts` (+ test) | Rewrite | All copy as ordered sections, from the spine |
| `src/components/map/rail.ts` (+ `rail.test.mjs`) | Create | `activeIndex()`, pure |
| `src/components/map/ProgressRail.tsx` | Create | Sticky rail under the top bar |
| `src/components/map/ScrollReport.tsx` | Create | Renders sections in order |
| `src/components/map/sections/*.tsx` | Create | Question, Method, PartOpener, Trend, PullQuote, TakeawaysFinale, FieldBeats, FieldStage |
| `src/components/map/reports/w31/FieldList.tsx` | Create | Phone version of the field |
| `src/components/map/reports/w31/{index,summary,MemoryField,ThemePanel,themeMath,themes}.ts(x)` | Modify | Remove ring zoom, wire config, drawer upgrades |
| `src/components/map/reports/w31/cities.ts` | Create | Event → city map (empty until confirmed) |
| `src/components/map/ReportView.tsx`, `TopBar.tsx` | Modify | `#map` → `#report`, mount `ScrollReport` |
| `MapStage.tsx`, `Ring.tsx`, `StopModal.tsx`, `TourBar.tsx`, `tour.ts`, `tour.test.mjs`, `ringGeometry.ts`, `ringGeometry.test.mjs` | Delete | Ring/tour layout is gone |
| `src/components/map/map.css`, `reports/w31/brand.css` | Modify | Scroll layout; delete ring/tour/pop-up CSS |

---

### Task 1: Section types and validation

**Files:**
- Modify: `src/components/map/types.ts`
- Rewrite: `src/components/map/modules/validate.ts`
- Rewrite: `src/components/map/modules/validate.test.mjs`

**Interfaces:**
- Produces: `ReportSection` union (`QuestionSection | MethodSection | PartSection | TrendSection | QuoteSection | FieldSection | TakeawaysSection`), `TrendModule`, `MapContent.sections`, `MapContent.rail`, `MapReportConfig.CenterCompact`, `MapReportConfig.poleShares`, `validateSections(sections): string[]`, `assertValidSections(sections): void`.

- [ ] **Step 1: Write the failing test.** Replace `modules/validate.test.mjs` with:

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateSections, assertValidSections } from './validate.ts'

const bars = (values) => ({ type: 'bars', bars: values.map((value) => ({ label: 'x', value })) })
const trend = (id, module, headline = 'An insight.') => ({ kind: 'trend', id, eyebrow: '01', name: id, headline, color: 'red', copy: [], module })
const field = { kind: 'field', id: 'field', headline: 'h', meaning: { name: 'Meaning', definition: 'd' }, form: { name: 'Form', definition: 'd' }, caption: '', hint: '', insights: [] }
const takeaways = (items) => ({ kind: 'takeaways', id: 'takeaways', lead: '', module: { type: 'takeaways', title: 't', items } })

test('a valid report passes', () => {
  assert.deepEqual(validateSections([trend('a', bars([10, 20])), field, takeaways([{ headline: 'h', line: 'l' }])]), [])
})

test('catches duplicate section ids', () => {
  const errs = validateSections([trend('a'), trend('a'), field])
  assert.ok(errs.some((e) => e.includes('duplicate section id "a"')))
})

test('every trend needs an insight headline', () => {
  const errs = validateSections([trend('a', undefined, '  '), field])
  assert.ok(errs.some((e) => e.includes('section "a": needs an insight headline')))
})

test('catches percentages outside 0–100, bad splits and empty lists', () => {
  const errs = validateSections([
    trend('s', { type: 'slider', question: '', minLabel: '', maxLabel: '', value: 690, valueLabel: '', lines: [] }),
    trend('p', { type: 'split', headline: 57, headlineLabel: '', parts: [{ label: 'a', value: 34 }, { label: 'b', value: 23 }] }),
    trend('b', bars([])),
    field,
    takeaways([]),
  ])
  assert.ok(errs.some((e) => e.includes('section "s": slider value must be 0–100 (got 690)')))
  assert.ok(errs.some((e) => e.includes('section "p": split parts must add up to 100 (got 57)')))
  assert.ok(errs.some((e) => e.includes('section "b": bar list is empty')))
  assert.ok(errs.some((e) => e.includes('section "takeaways": no takeaways listed')))
})

test('needs exactly one field section', () => {
  assert.ok(validateSections([trend('a')]).some((e) => e.includes('exactly one field section (got 0)')))
  assert.ok(validateSections([field, { ...field, id: 'f2' }]).some((e) => e.includes('exactly one field section (got 2)')))
})

test('assertValidSections throws with every mistake listed', () => {
  assert.throws(() => assertValidSections([trend('a'), trend('a')]), /duplicate section id "a"[\s\S]*exactly one field section/)
})
```

- [ ] **Step 2: Run it to make sure it fails.**
Run: `node --test src/components/map/modules/validate.test.mjs`
Expected: FAIL, `validateSections` is not exported.

- [ ] **Step 3: Update `types.ts`.** Delete `MapStop`, `RingStop` and `isRingStop`. In `MapContent`, replace `stops` and `tour` with `sections` and `rail`, and trim `labels`:

```ts
  /** The report, top to bottom, after the landing. */
  sections: ReportSection[]
  /** Sticky section rail under the top bar. */
  rail: { aria: string }
  /** Small UI labels used by the template. */
  labels: { close: string; videoSoon: string; playVideo: string; watchVideo: string; pauseVideo: string }
```

Add `CenterCompact` and `poleShares` to `MapReportConfig`:

```ts
export interface MapReportConfig {
  /** Extra class on .map-root that scopes the report's brand.css. */
  className: string
  content: MapContent
  /** Part 2 Beat 2 on wide screens (1440×900 canvas). */
  Center: ComponentType<CenterProps>
  /** Part 2 Beat 2 on phones (under 720px): same selection, as a list. */
  CenterCompact: ComponentType<CenterProps>
  /** Part 2 Beat 3: the drawer for a selected theme or pole. */
  Panel: ComponentType<PanelProps>
  /** Beat 1 numbers, calculated from the data (0–1). */
  poleShares: { meaning: number; form: number }
}
```

Append the section types at the end of the file:

```ts
/** Data module inside a trend section. */
export type TrendModule = SliderRevealModule | SplitStatModule | RankedBarsModule | CaseStudyModule

interface SectionBase {
  /** Anchor id (also the rail link target). */
  id: string
  /** Set on sections that get a link in the rail. */
  rail?: string
}

/** Full-screen question. */
export interface QuestionSection extends SectionBase { kind: 'question'; text: string }

/** How we answered: numbers, method and a wall of real answers. */
export interface MethodSection extends SectionBase {
  kind: 'method'
  title: string
  lead: string
  stats: { value: string; label: string }[]
  /** One entry per paragraph. */
  copy: string[]
  answers: { project: string; why: string }[]
}

/** Opens Part 1 or Part 2. */
export interface PartSection extends SectionBase {
  kind: 'part'
  eyebrow: string
  title: string
  /** Optional name after the eyebrow, e.g. "Part 1 · <name>". */
  name?: string
  intro: string[]
}

/** One problem/turn section; the headline is the insight. */
export interface TrendSection extends SectionBase {
  kind: 'trend'
  /** e.g. "01" or "The turn". */
  eyebrow: string
  /** Spine name, e.g. "Too Many Tabs". */
  name: string
  headline: string
  color: string
  copy: string[]
  voice?: StopVoice
  module?: TrendModule
}

export interface QuoteSection extends SectionBase { kind: 'quote'; quote: Quote }

/** Part 2: Beat 1 split, Beat 2 field, Beat 3 drawers. */
export interface FieldSection extends SectionBase {
  kind: 'field'
  headline: string
  meaning: { name: string; definition: string }
  form: { name: string; definition: string }
  /** Small line under the split (what the numbers count). */
  caption: string
  /** Tells readers the shapes open. */
  hint: string
  insights: { headline: string; line: string }[]
}

export interface TakeawaysSection extends SectionBase { kind: 'takeaways'; lead: string; module: TakeawaysModule }

export type ReportSection = QuestionSection | MethodSection | PartSection | TrendSection | QuoteSection | FieldSection | TakeawaysSection
```

- [ ] **Step 4: Rewrite `modules/validate.ts`:**

```ts
import type { ReportSection, StopModule } from '../types'

// Survey numbers are typed by hand in content.ts; this catches typos
// (690 for 69, an empty list, a duplicate id) before they ship.

const isPct = (v: number) => Number.isFinite(v) && v >= 0 && v <= 100

function moduleErrors(id: string, m: StopModule): string[] {
  const errors: string[] = []
  const where = `section "${id}"`
  if (m.type === 'slider' && !isPct(m.value)) errors.push(`${where}: slider value must be 0–100 (got ${m.value})`)
  if (m.type === 'split') {
    const bad = [m.headline, ...m.parts.map((p) => p.value)].filter((v) => !isPct(v))
    if (bad.length) errors.push(`${where}: split values must be 0–100 (got ${bad.join(', ')})`)
    if (m.parts.length < 1 || m.parts.length > 4) errors.push(`${where}: split needs 1–4 parts (got ${m.parts.length})`)
    const sum = m.parts.reduce((t, p) => t + p.value, 0)
    if (m.parts.length && Math.abs(sum - 100) > 1) errors.push(`${where}: split parts must add up to 100 (got ${sum})`)
  }
  if (m.type === 'bars') {
    if (!m.bars.length) errors.push(`${where}: bar list is empty`)
    const bad = m.bars.map((b) => b.value).filter((v) => !isPct(v))
    if (bad.length) errors.push(`${where}: bar values must be 0–100 (got ${bad.join(', ')})`)
  }
  if (m.type === 'takeaways' && !m.items.length) errors.push(`${where}: no takeaways listed`)
  return errors
}

export function validateSections(sections: ReportSection[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const s of sections) {
    if (ids.has(s.id)) errors.push(`duplicate section id "${s.id}"`)
    ids.add(s.id)
    if (s.kind === 'trend') {
      if (!s.headline.trim()) errors.push(`section "${s.id}": needs an insight headline`)
      if (s.module) errors.push(...moduleErrors(s.id, s.module))
    }
    if (s.kind === 'takeaways') errors.push(...moduleErrors(s.id, s.module))
  }
  const fields = sections.filter((s) => s.kind === 'field').length
  if (fields !== 1) errors.push(`needs exactly one field section (got ${fields})`)
  return errors
}

export function assertValidSections(sections: ReportSection[]): void {
  const errors = validateSections(sections)
  if (errors.length) throw new Error(`content.ts sections have mistakes:\n- ${errors.join('\n- ')}`)
}
```

- [ ] **Step 5: Run the test.**
Run: `node --test src/components/map/modules/validate.test.mjs`
Expected: PASS, 6/6. (`tsc` fails until Tasks 2–7 land. That's expected mid-plan; don't fix callers here.)

- [ ] **Step 6: Commit.**

```bash
git add src/components/map/types.ts src/components/map/modules/validate.ts src/components/map/modules/validate.test.mjs
git commit -m "feat(map): section types and validation for the vertical W31 report"
```

---

### Task 2: W31 content as sections (copy from the spine)

**Files:**
- Rewrite: `src/components/map/reports/w31/content.ts` (keep `logo` … `gate` exactly as they are now; replace `stops`, `tour`, `labels`; trim `poleCopy`)
- Rewrite: `src/components/map/reports/w31/content.test.mjs`
- Modify: `src/components/map/reports/w31/themes.test.mjs` (add the 60–70% guard)

**Interfaces:**
- Consumes: `ReportSection` types and `validateSections` from Task 1.
- Produces: `content.sections` with ids `question`, `method`, `part-1`, `too-many-tabs`, `metrics`, `optimization`, `cache-full`, `core-memories`, `transition`, `part-2`, `what-sticks`, `takeaways`; `poleCopy` (pole drawers only).

- [ ] **Step 1: Write the failing test.** Replace `content.test.mjs` with:

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from './content.ts'
import { validateSections } from '../../modules/validate.ts'

const ids = content.sections.map((s) => s.id)

test('sections follow the agreed structure, with valid data', () => {
  assert.deepEqual(ids, ['question', 'method', 'part-1', 'too-many-tabs', 'metrics', 'optimization', 'cache-full', 'core-memories', 'transition', 'part-2', 'what-sticks', 'takeaways'])
  assert.deepEqual(validateSections(content.sections), [])
})

test('the rail links the landmarks and each trend, in order', () => {
  assert.deepEqual(content.sections.filter((s) => s.rail).map((s) => s.rail), ['The Question', 'How We Answered', 'Part 1', '01', '02', '03', 'Bridge', 'Turn', 'Part 2', 'Takeaways'])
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

test('Beat 1 headline is locked', () => {
  assert.equal(content.sections.find((x) => x.kind === 'field').headline, 'Two out of three memories came down to meaning.')
})

test('five takeaways', () => {
  assert.equal(content.sections.at(-1).module.items.length, 5)
})

test('trend colors are brand colors and not repeated', () => {
  const colors = content.sections.filter((s) => s.kind === 'trend').map((s) => s.color)
  assert.equal(new Set(colors).size, colors.length)
  for (const c of colors) assert.match(c, /^var\(--w31-(pink|orange|yellow|blue|green|watermelon|forest)\)$/)
})
```

Append to `themes.test.mjs`:

```js
test('"Two out of three" stays true: Meaning leads 60–70% of coded answers', () => {
  const share = computeThemeStats(themes).poles.meaning.share
  assert.ok(share >= 0.6 && share < 0.7, `Meaning is ${(share * 100).toFixed(1)}%. Update the Beat 1 headline in content.ts before shipping.`)
})
```

- [ ] **Step 2: Run them to make sure the content test fails.**
Run: `node --test src/components/map/reports/w31/content.test.mjs src/components/map/reports/w31/themes.test.mjs`
Expected: content test FAILS (`content.sections` is undefined). The themes guard PASSES (64%). This one guards future data changes, so it's green on day one.

- [ ] **Step 3: Rewrite `content.ts`.** Keep everything from `logo` through `gate` as it is. Then replace `stops`, `tour` and `labels` with:

```ts
  // THE REPORT, TOP TO BOTTOM. Copy from the narrative spine (Claude Doc, rev 3849).
  // [TK] marks copy still to write. Headlines are each section's insight.
  sections: [
    {
      kind: 'question',
      id: 'question',
      rail: 'The Question',
      text: 'On an Internet overwhelmed with similar content, what do we remember, and why?',
    },
    {
      kind: 'method',
      id: 'method',
      rail: 'How We Answered',
      title: 'How we answered',
      lead: '400 people told us what stuck with them online this year, and why.',
      stats: [
        { value: '285', label: 'memories collected at Community Talks' },
        { value: '115', label: 'Webby Judges' },
        { value: '35', label: 'Community Talks' },
        // To confirm: city count (answers carry event names only).
        { value: '7', label: 'Cities' },
        // To confirm: Karam, Gerde, Lopez, Nderi, Wesnaes, Green.
        { value: '6', label: 'Expert Interviews' },
        { value: '18', label: 'Themes' },
      ],
      copy: [
        "The content of this report is the result of insights gathered during a community event tour and research done between July–November 2026. Participants contributed to 'By Popular Demand' either by being interviewed, attending one of 35 Community Talks across seven cities, or answering survey questions. 285 people and 115 Webby Judges answered one overlapping question: what is something from the Internet you still remember, and why?",
        "We then did a sentiment analysis of each answer, assigning one to three distinct themes from a set of 18, the most important first; themes sit in eight families and two groups, Meaning (what made the work matter) and Form (the shape that carried it). Percentages use each answer's first theme, so every answer counts once. This is an editorialized framework, not a measurement, so shares show direction rather than precision. The judge survey and six expert interviews supply the data and perspectives.",
      ],
      // Real answers from themes.ts (one per top theme). Edit freely.
      answers: [
        { project: "Jimmy Kimmel's Erewhon hose-water prank", why: 'Hilarious, smart, showed how gullible consumers can be.' },
        { project: 'GTA 6 gameplay special on Netflix', why: "I've never seen a game with it's own special on a streaming platform." },
        { project: "Yung Lean, 'Storm' music video", why: 'The swag, the quality of execution, the unapologetic nature' },
        { project: 'World Cup 2026', why: 'Camaraderie with strangers, national pride, different approach each brand took to be part of the conversation.' },
        { project: 'M&S store deep-dives', why: 'So fun to see the behind the scenes of grocery store curation.' },
        { project: 'Drake the musical', why: "Sooo catchy can't stop singing it" },
      ],
    },
    {
      kind: 'part',
      id: 'part-1',
      rail: 'Part 1',
      eyebrow: 'Part 1',
      title: 'The problem',
      intro: [
        'Previously, knowing what audiences would respond to was a guessing game. Today, the guesswork is gone; industries have become experts at optimizing creative work for engagement metrics. New tools have made it easier to recreate what already works, leaving an Internet culture that is fragmented but flat. Work on the Internet feels similar and more forgettable.',
        'The industry is now questioning what the numbers they have become experts at optimizing for really mean. So we set out to ask ourselves, and our community, "on an Internet built to capture attention, what does it take to make work that isn\'t just seen but remembered?"',
      ],
    },
    {
      kind: 'trend',
      id: 'too-many-tabs',
      rail: '01',
      eyebrow: '01',
      name: 'Too Many Tabs',
      headline: 'It has never been easier to be seen, or harder to be remembered.',
      color: 'var(--w31-pink)',
      copy: [
        'It is easier than ever to grab consumers’ attention on the Internet but it is less clear what that actually gets brands in today’s ecosystem. That isn’t hyperbole; a Nielsen survey found that American adults consume about 10 hours of media per day. Culture is fragmented but flat, with attention split across platforms, niches, formats, and fandoms. Entire industries have optimized around engagement, reach, and virality.',
        'And yet, it is harder than ever to create work that is remembered by audiences in 2026 — for creators and brands alike.',
      ],
      voice: {
        kind: 'video',
        video: {
          speaker: 'Lea Karam',
          role: 'Founder & CEO, Mindscope',
          length: '03:37',
          // Hosted in the reports Sanity project (uploaded via Studio: By Popular Demand → Trends → "W31 video upload (Trend 01)").
          src: 'https://cdn.sanity.io/files/za6m18kc/production/d673a4de309ca27b2764f61f3bf869e1e43baa0b.mp4',
          quote: "Because of this cognitive overload that we're all exposed to, humans have built sharper filters.",
        },
      },
      module: {
        type: 'slider',
        question: 'Compared with a few years ago, how hard is it to remember what you see online?',
        minLabel: 'Easier',
        maxLabel: 'Much harder',
        value: 69,
        valueLabel: 'Webby Judges rated it 69 out of 100.',
        lines: ['79% say it has become at least moderately harder.', '54% say significantly harder.'],
      },
    },
    {
      kind: 'trend',
      id: 'metrics',
      rail: '02',
      eyebrow: '02',
      name: 'When Metrics Lose Meaning',
      headline: '57% of Webby Judges are losing trust in views or likes as proof that work is good.',
      color: 'var(--w31-orange)',
      copy: [
        'View and like metrics have long been a signal that something is working well. That is less trustworthy now; metrics even keep shifting, i.e. YouTube counting views from the first frame in Aug 2026, and now, counting co-viewers in public view points.',
      ],
      voice: { kind: 'quote', quote: { text: 'Craft and effectiveness are not two sides of the same coin anymore.', name: 'Matheus Faustino', role: 'Creative Director, Monks' } },
      module: {
        type: 'split',
        headline: 57,
        headlineLabel: 'of Webby Judges have stopped treating views or likes as proof that work is good.',
        parts: [
          { label: 'Stopped, but still report on it', value: 34 },
          { label: 'Stopped, and changed how I work', value: 23 },
          { label: 'Still read it as evidence', value: 29 },
          { label: 'I never did', value: 14 },
        ],
      },
    },
    {
      kind: 'trend',
      id: 'optimization',
      rail: '03',
      eyebrow: '03',
      name: 'Optimization-Maxxing',
      headline: 'Immediate audience feedback has moved into the creative process; brands and creators alike are optimization-maxxing.',
      color: 'var(--w31-yellow)',
      copy: [
        'New tools and AI-driven integrations have made it easier to recreate what has already found success. When brands optimize with similar tactics to reach the same numbers, brands make similar work. AI slop (27%) and formulaic voice and look (23%) top the list of tactics judges are tired of seeing.',
      ],
      voice: { kind: 'quote', quote: { text: "We've gotten incredibly good at optimizing for what performs, which can also mean optimizing toward sameness.", name: 'Kaare Wesnaes', role: 'Head of Innovation, Ogilvy' } },
      module: {
        type: 'bars',
        bars: [
          { label: "AI for AI's sake", value: 27 },
          { label: 'Formulaic voice, look or format', value: 23 },
          { label: 'Influencer + celebrity formulas', value: 17 },
          { label: 'Trend-chasing', value: 16 },
        ],
      },
    },
    {
      kind: 'trend',
      id: 'cache-full',
      rail: 'Bridge',
      eyebrow: 'The bridge',
      name: 'Cache Full',
      headline: 'A view count proves distribution, not memory.',
      color: 'var(--w31-blue)',
      copy: ['69% of leaders say a high view count proves the work was put in front of people. Only 9% say it proves people will remember it.'],
      voice: { kind: 'quote', quote: { text: 'The comment section has become one of the most valuable spaces in social.', name: 'Wangari Nderi', role: 'Group Brand, Digital & Communications Lead, Live54 Plus' } },
      module: {
        type: 'bars',
        bars: [
          { label: 'It was put in front of people', value: 69 },
          { label: 'People chose to watch it', value: 36 },
          { label: 'People stayed with it', value: 26 },
          { label: 'People got something out of it', value: 12 },
          { label: 'People will remember it', value: 9 },
        ],
      },
    },
    {
      kind: 'trend',
      id: 'core-memories',
      rail: 'Turn',
      eyebrow: 'The turn',
      name: 'Core Memories',
      headline: 'Attention is the entry point. Encoding memory is what makes attention matter - it shapes future choices through building a long-term relationship.',
      color: 'var(--w31-green)',
      copy: [
        // To confirm: "two-thirds" against the Q5 export.
        "If views don't signal memory, listen for what people do unprompted: two-thirds of judges put people searching for it by name in their top three signals. Create distinct work and touchpoints that encode into your audience's memories. Audience feedback is useful when it tells you what moved people, not what to recreate.",
        '[TK] Research on what memory gets you.',
      ],
      voice: {
        kind: 'video',
        video: {
          speaker: 'James Gerde',
          role: 'Artist & Filmmaker',
          quote: 'Everything I make starts from something that I like, and it always ends somewhere that I like.',
        },
      },
      module: { type: 'case', title: 'Case study: Vaseline Verified', body: '[TK] Listening to culture to build memory with an audience.' },
    },
    {
      kind: 'quote',
      id: 'transition',
      // To confirm: outline credits Sherri Green, Sundance Institute. If it is a judge answer, naming needs permission.
      quote: { text: "Memorable work doesn't just hold my attention while I'm consuming it. I carry some part of it into my life afterward.", name: 'Sherri Green', role: 'Sundance Institute' },
    },
    {
      kind: 'part',
      id: 'part-2',
      rail: 'Part 2',
      eyebrow: 'Part 2',
      title: 'What makes something stick?',
      intro: [
        'All work that sticks requires a strong meaning and form. Meaning is the human insight, emotion, or point of view that makes work worth remembering. Form is a shape that helps people hold onto a meaningful idea, and carry it forward into their lives.',
        'We asked 400 participants what they remembered and why. Here are their answers, categorized by a few patterns kept stood out about what audiences find most meaningful, and what forms encode.',
      ],
    },
    {
      kind: 'field',
      id: 'what-sticks',
      headline: 'Two out of three memories came down to meaning.',
      meaning: { name: 'Meaning', definition: 'The human insight, emotion, or point of view that makes work worth remembering.' },
      form: { name: 'Form', definition: 'A shape that helps people hold onto a meaningful idea, and carry it forward into their lives.' },
      caption: "Share of 376 coded answers, by each answer's first reason. Judges and the public agree: 65% and 63%.",
      hint: 'Tap any shape to see why it sticks.',
      insights: [
        { headline: 'People remember people.', line: 'The second-biggest family is Presence, a real voice or a person you can feel behind the work, at 14%.' },
        { headline: 'Form carries meaning; it rarely replaces it.', line: 'Half of Form-led answers (49%) also named a Meaning reason, versus 35% the other way round. The most common pairing is Humour + Stickiness: a joke people can repeat.' },
        { headline: 'The public and judges remember differently.', line: 'The public led with Feeling (29%). Judges led with Substance, insight and real-world stakes (20%), then Feeling (18%) and Execution, craft (17%).' },
      ],
    },
    {
      kind: 'takeaways',
      id: 'takeaways',
      rail: 'Takeaways',
      lead: 'To make work that is remembered online, lead with meaning, give it a form people can hold, and measure what they do unprompted.',
      module: {
        type: 'takeaways',
        title: 'How to make memorable work in an attention economy',
        items: [
          { headline: 'Attention matters but being remembered takes more.', line: 'A view proves the work was shown, not that it stayed; only 9% of judges think it means people will remember.' },
          { headline: 'Metrics and feedback help us understand audiences.', line: "Optimizing only for attention risks sameness. Creative leaders are tired of formulaic tactics, similar brand voice, and AI for AI's sake." },
          { headline: 'Start with meaning.', line: 'Think about what is worth saying and what you want people to take away. Participants found the most meaning in Humor, Feeling, Representation and Learning.' },
          { headline: 'Give meaning a form.', line: 'Think through how people will experience that idea—a format, a character, or a ritual are examples, but form alone rarely sticks.' },
          { headline: 'Listen, learn, and refine.', line: 'Measure what your audience does unprompted to learn what sticks. Searching for it by name, sharing it, and leaving comments are signals of encoded memory.' },
        ],
      },
    },
  ],
  rail: { aria: 'Report sections' },
  labels: {
    close: 'Close',
    videoSoon: 'Video coming soon',
    playVideo: 'Play video',
    watchVideo: 'Watch video',
    pauseVideo: 'Pause',
  },
```

Also update the About panel's "How to read the field" paragraphs in `landing.nav[0].panel.body` to the lead-family reading:

```ts
            'How to read the field: each cloud is a family of reasons people gave for why something stuck, sized by how many answers led with it. The shapes inside are the 18 themes, sized by how often they were named at all.',
            'Warm colors are Meaning, the human insight, feeling or point of view behind the work; cool colors are Form, the shape and execution that carry it.',
```

In `poleCopy`, keep `name`, `headline`, `copy`, `listLabel` and `quote` (the pole drawers still use them). Delete `definition` (Beat 1 now owns it), and change both `copy` strings from "Tap any shape on the left to open it." to "Tap any reason to open it."

- [ ] **Step 4: Run the tests.**
Run: `node --test src/components/map/reports/w31/content.test.mjs src/components/map/reports/w31/themes.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add src/components/map/reports/w31/content.ts src/components/map/reports/w31/content.test.mjs src/components/map/reports/w31/themes.test.mjs
git commit -m "content(map/w31): report as ordered sections, copy from the narrative spine"
```

---

### Task 3: Progress rail

**Files:**
- Create: `src/components/map/rail.ts`
- Create: `src/components/map/rail.test.mjs`
- Create: `src/components/map/ProgressRail.tsx`

**Interfaces:**
- Consumes: `ReportSection` (Task 1).
- Produces: `activeIndex(tops: number[], probe: number, atBottom: boolean): number` and `<ProgressRail sections={ReportSection[]} aria={string} />`.

- [ ] **Step 1: Write the failing test** (`rail.test.mjs`):

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeIndex } from './rail.ts'

test('nothing is active before the first section reaches the probe line', () => {
  assert.equal(activeIndex([500, 1500], 300, false), -1)
})

test('the last section whose top has passed the probe line is active', () => {
  assert.equal(activeIndex([-900, -100, 250, 1200], 300, false), 2)
})

test('at the bottom of the page the last section is active, even if it is short', () => {
  assert.equal(activeIndex([-2000, -900, 600], 300, true), 2)
})

test('no sections, nothing active', () => {
  assert.equal(activeIndex([], 300, true), -1)
})
```

- [ ] **Step 2: Run it to make sure it fails.**
Run: `node --test src/components/map/rail.test.mjs`
Expected: FAIL, cannot find `./rail.ts`.

- [ ] **Step 3: Write `rail.ts`:**

```ts
/**
 * Which rail item the reader is in: the last section whose top has scrolled
 * past the probe line. At the very bottom of the page it's the last one,
 * because a short final section never reaches the line.
 */
export function activeIndex(tops: number[], probe: number, atBottom: boolean): number {
  if (!tops.length) return -1
  if (atBottom) return tops.length - 1
  let active = -1
  tops.forEach((top, i) => {
    if (top <= probe) active = i
  })
  return active
}
```

- [ ] **Step 4: Run the test.**
Run: `node --test src/components/map/rail.test.mjs`
Expected: PASS, 4/4.

- [ ] **Step 5: Write `ProgressRail.tsx`:**

```tsx
'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReportSection } from './types'
import { activeIndex } from './rail'

/** Slim sticky rail under the top bar: one link per landmark, the current one highlighted. */
export function ProgressRail({ sections, aria }: { sections: ReportSection[]; aria: string }) {
  const items = useMemo(() => sections.filter((s) => s.rail), [sections])
  const [active, setActive] = useState(-1)

  useEffect(() => {
    const update = () => {
      const tops = items.map((s) => document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity)
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      setActive(activeIndex(tops, window.innerHeight * 0.4, atBottom))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  return (
    <nav className="map-rail" aria-label={aria}>
      {items.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          // Trend links are colored chips, like the old map pills ("somewhere in between" the map and a report).
          className={[s.kind === 'trend' ? 'map-rail-trend' : '', i === active ? 'is-current' : ''].join(' ').trim() || undefined}
          style={s.kind === 'trend' ? { ['--stop-color' as string]: s.color } : undefined}
          aria-current={i === active ? 'location' : undefined}
          aria-label={s.kind === 'trend' ? `${s.rail}: ${s.name}` : undefined}
        >
          {s.rail}
        </a>
      ))}
    </nav>
  )
}
```

- [ ] **Step 6: Lint and commit.**
Run: `npx eslint src/components/map/rail.ts src/components/map/ProgressRail.tsx` (the `s.color`/`s.name` reads narrow on `s.kind === 'trend'`)
Expected: no errors.

```bash
git add src/components/map/rail.ts src/components/map/rail.test.mjs src/components/map/ProgressRail.tsx
git commit -m "feat(map): sticky progress rail for the vertical report"
```

---

### Task 4: Section components and ScrollReport (Part 2 wired in Task 5)

**Files:**
- Create: `src/components/map/sections/Question.tsx`, `Method.tsx`, `PartOpener.tsx`, `Trend.tsx`, `PullQuote.tsx`, `TakeawaysFinale.tsx`
- Create: `src/components/map/ScrollReport.tsx`
- Modify: `src/components/map/ReportView.tsx` (mount `ScrollReport`; `#map` → `#report`)
- Modify: `src/components/map/TopBar.tsx:23` (`getElementById('map')` → `getElementById('report')`)

**Interfaces:**
- Consumes: section types (Task 1), `ProgressRail` (Task 3), existing `StopModule`, `VoiceBlock`, `FeatureVideo`.
- Produces: `<ScrollReport config={MapReportConfig} />`. Each section renders `<section id={s.id} className="map-section map-<kind>">`. `FieldBeats` is imported from `./sections/FieldBeats` (created in Task 5).

- [ ] **Step 1: Write the simple sections.**

`sections/Question.tsx`:

```tsx
import type { QuestionSection } from '../types'

export function Question({ s }: { s: QuestionSection }) {
  return (
    <section id={s.id} className="map-section map-question">
      <h2>{s.text}</h2>
    </section>
  )
}
```

`sections/Method.tsx`:

```tsx
import type { MethodSection } from '../types'

export function Method({ s }: { s: MethodSection }) {
  return (
    <section id={s.id} className="map-section map-method" aria-labelledby={`${s.id}-h`}>
      <p className="map-eyebrow" id={`${s.id}-h`}>{s.title}</p>
      <p className="map-method-lead">{s.lead}</p>
      <dl className="map-method-stats">
        {s.stats.map((st) => (
          <div key={st.label}>
            <dt>{st.label}</dt>
            <dd>{st.value}</dd>
          </div>
        ))}
      </dl>
      <div className="map-method-copy">{s.copy.map((p) => <p key={p}>{p}</p>)}</div>
      <ul className="map-method-answers">
        {s.answers.map((a) => (
          <li key={a.project}>
            <strong>{a.project}</strong>
            <span>“{a.why}”</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
```

`sections/PartOpener.tsx`:

```tsx
import type { PartSection } from '../types'

export function PartOpener({ s }: { s: PartSection }) {
  return (
    <section id={s.id} className="map-section map-part" aria-labelledby={`${s.id}-h`}>
      <p className="map-eyebrow">{s.eyebrow}{s.name ? ` · ${s.name}` : ''}</p>
      <h2 id={`${s.id}-h`}>{s.title}</h2>
      {s.intro.map((p) => <p key={p}>{p}</p>)}
    </section>
  )
}
```

`sections/Trend.tsx` (the approved two-panel stop card, now inline):

```tsx
import type { MapContent, TrendSection } from '../types'
import { StopModule } from '../modules/StopModule'
import { VoiceBlock } from '../modules/VoiceBlock'
import { FeatureVideo } from '../FeatureVideo'

/** One Part 1 / turn section: copy + voice on the left, data on the right (video sections swap). */
export function Trend({ s, labels }: { s: TrendSection; labels: MapContent['labels'] }) {
  const featureVideo = s.voice?.kind === 'video' && s.voice.video.src ? s.voice.video : null
  return (
    <section id={s.id} className="map-section map-trend" style={{ ['--stop-color' as string]: s.color }} aria-labelledby={`${s.id}-h`}>
      <div className="map-trend-panels">
        <div className="map-trend-left">
          <p className="map-trend-eyebrow">
            <span className="map-trend-tag">{s.eyebrow}</span> {s.name}
          </p>
          <h2 id={`${s.id}-h`}>{s.headline}</h2>
          {s.copy.map((p) => <p key={p}>{p}</p>)}
          {featureVideo ? s.module && <StopModule module={s.module} /> : s.voice && <VoiceBlock voice={s.voice} labels={labels} />}
        </div>
        <div className="map-trend-right">
          {featureVideo && <FeatureVideo video={featureVideo} labels={labels} />}
          {featureVideo
            ? featureVideo.quote && <VoiceBlock voice={{ kind: 'quote', quote: { text: featureVideo.quote, name: '' } }} labels={labels} />
            : s.module && <StopModule module={s.module} />}
        </div>
      </div>
    </section>
  )
}
```

`sections/PullQuote.tsx`:

```tsx
import type { QuoteSection } from '../types'

export function PullQuote({ s }: { s: QuoteSection }) {
  return (
    <section id={s.id} className="map-section map-pullquote">
      <figure>
        <blockquote>“{s.quote.text}”</blockquote>
        <figcaption>{s.quote.name}{s.quote.role ? `, ${s.quote.role}` : ''}</figcaption>
      </figure>
    </section>
  )
}
```

`sections/TakeawaysFinale.tsx`:

```tsx
import type { TakeawaysSection } from '../types'
import { Takeaways } from '../modules/Takeaways'

export function TakeawaysFinale({ s }: { s: TakeawaysSection }) {
  return (
    <section id={s.id} className="map-section map-takeaways">
      <div className="map-takeaways-card">
        <p className="map-takeaways-lead">{s.lead}</p>
        <Takeaways m={s.module} />
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Write `ScrollReport.tsx`:**

```tsx
'use client'

import type { MapReportConfig, ReportSection } from './types'
import { ProgressRail } from './ProgressRail'
import { Question } from './sections/Question'
import { Method } from './sections/Method'
import { PartOpener } from './sections/PartOpener'
import { Trend } from './sections/Trend'
import { PullQuote } from './sections/PullQuote'
import { FieldBeats } from './sections/FieldBeats'
import { TakeawaysFinale } from './sections/TakeawaysFinale'

/** The report after the landing: every section from content.ts, top to bottom. */
export function ScrollReport({ config }: { config: MapReportConfig }) {
  const { sections, rail } = config.content
  return (
    <div id="report" className="map-report">
      <ProgressRail sections={sections} aria={rail.aria} />
      {sections.map((s) => <Section key={s.id} s={s} config={config} />)}
    </div>
  )
}

function Section({ s, config }: { s: ReportSection; config: MapReportConfig }) {
  switch (s.kind) {
    case 'question':
      return <Question s={s} />
    case 'method':
      return <Method s={s} />
    case 'part':
      return <PartOpener s={s} />
    case 'trend':
      return <Trend s={s} labels={config.content.labels} />
    case 'quote':
      return <PullQuote s={s} />
    case 'field':
      return <FieldBeats s={s} config={config} />
    case 'takeaways':
      return <TakeawaysFinale s={s} />
  }
}
```

- [ ] **Step 3: Wire `ReportView.tsx`.** Replace the `MapStage` import with `import { ScrollReport } from './ScrollReport'`. Delete the `selectedId` state. Change both `getElementById('map')` calls to `getElementById('report')`. Replace the `MapStage` element with `{entered && <ScrollReport config={config} />}`. Update the doc comment to: `Interactive Map template: landing, then the report as a vertical scroll of sections. Report-specific pieces live in ./reports/<key>/.` In `TopBar.tsx:23`, change `getElementById('map')` to `getElementById('report')`.

- [ ] **Step 4: Commit** (still red on `tsc` until `FieldBeats` exists in Task 5):

```bash
git add src/components/map/sections src/components/map/ScrollReport.tsx src/components/map/ReportView.tsx src/components/map/TopBar.tsx
git commit -m "feat(map): vertical scroll sections replace the ring stage"
```

---

### Task 5: Part 2: Beat 1 split, Beat 2 field (+ phone list), Beat 3 drawers

**Files:**
- Create: `src/components/map/sections/FieldBeats.tsx`, `src/components/map/sections/FieldStage.tsx`
- Create: `src/components/map/reports/w31/FieldList.tsx`
- Modify: `src/components/map/reports/w31/index.ts`, `summary.ts`, `MemoryField.tsx`, `ThemePanel.tsx`
- Modify: `src/components/map/reports/w31/brand.css` (add `--map-meaning`, `--map-form`)

**Interfaces:**
- Consumes: `FieldSection`, `MapReportConfig.{Center, CenterCompact, Panel, poleShares}` (Task 1); `families`, `summary` from `summary.ts`.
- Produces: `<FieldBeats s config />`, `<FieldStage>`, `FieldList: ComponentType<CenterProps>`; `w31` config with `CenterCompact: FieldList` and `poleShares` from the data.

- [ ] **Step 1: Write `sections/FieldStage.tsx`** (scales the 1440×900 canvas to the column width, never above 100%):

```tsx
'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

const W = 1440
const H = 900

export function FieldStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setScale(Math.min(1, el.clientWidth / W))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="map-field-stage" style={{ height: H * scale }}>
      <div className="map-field-canvas" style={{ transform: `translateX(-50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Write `sections/FieldBeats.tsx`:**

```tsx
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FieldSection, MapReportConfig } from '../types'
import { FieldStage } from './FieldStage'

const pct = (v: number) => `${Math.round(v * 100)}%`

/** Part 2. Beat 1: the 64/36 split (static, no animation). Beat 2: the field. Beat 3: a theme's drawer. */
export function FieldBeats({ s, config }: { s: FieldSection; config: MapReportConfig }) {
  const { Center, CenterCompact, Panel, poleShares } = config
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  const select = useCallback((id: string | null) => {
    if (id && !opener.current) opener.current = document.activeElement as HTMLElement | null
    setSelectedId(id)
  }, [])

  const close = useCallback(() => {
    setSelectedId(null)
    const back = opener.current
    opener.current = null
    requestAnimationFrame(() => back?.focus())
  }, [])

  useEffect(() => {
    if (!selectedId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, close])

  return (
    <section id={s.id} className="map-section map-field-section" aria-labelledby={`${s.id}-h`}>
      <div className="map-beat map-beat-split">
        <h2 id={`${s.id}-h`} className="map-beat-headline">{s.headline}</h2>
        <div className="map-split-bar" role="img" aria-label={`${s.meaning.name} ${pct(poleShares.meaning)}, ${s.form.name} ${pct(poleShares.form)}`}>
          <span className="is-meaning" style={{ flexGrow: poleShares.meaning }} />
          <span className="is-form" style={{ flexGrow: poleShares.form }} />
        </div>
        <div className="map-poles">
          {(['meaning', 'form'] as const).map((p) => (
            <div key={p} className={`map-pole map-pole-${p}`}>
              <p className="map-pole-num">{pct(poleShares[p])}</p>
              <h3>{s[p].name}</h3>
              <p>{s[p].definition}</p>
            </div>
          ))}
        </div>
        <p className="map-beat-caption">{s.caption}</p>
      </div>

      <div className="map-beat map-beat-field">
        <p className="map-field-hint">{s.hint}</p>
        <div className="map-field-wide">
          <FieldStage>
            <Center selectedId={selectedId} onSelect={select} />
          </FieldStage>
        </div>
        <div className="map-field-compact">
          <CenterCompact selectedId={selectedId} onSelect={select} />
        </div>
        <ol className="map-insights">
          {s.insights.map((i) => (
            <li key={i.headline}>
              <h3>{i.headline}</h3>
              <p>{i.line}</p>
            </li>
          ))}
        </ol>
      </div>

      {selectedId && <Panel id={selectedId} onClose={close} onSelect={select} />}
    </section>
  )
}
```

- [ ] **Step 3: Write `reports/w31/FieldList.tsx`:**

```tsx
'use client'

import type { CenterProps } from '../../types'
import { families } from './summary'

/** The field on phones: each family with its themes as buttons (same drawers as the wide field). */
export function FieldList({ selectedId, onSelect }: CenterProps) {
  return (
    <div className="w31-field-list">
      {families.map((f) => (
        <section key={f.name} className="w31-fl-family" style={{ ['--fam' as string]: f.color }}>
          <h3>
            <span>{f.name}</span>
            <span className="w31-fl-pct">{f.label}</span>
          </h3>
          <ul>
            {[...f.themes].sort((a, b) => b.mentionShare - a.mentionShare).map((t) => (
              <li key={t.id}>
                <button type="button" aria-pressed={selectedId === t.id} onClick={() => onSelect(t.id)}>
                  {t.name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Remove the ring zoom.** In `summary.ts`, delete the `content`, `fitZoom`/`pillRect` and `isRingStop` imports, `FIELD_ORIGIN`, `MAX_FIELD_ZOOM` and `fieldZoom`. In `MemoryField.tsx`, import only `{ families, summary }` from `./summary` and change the root to `<div className="w31-field">` (no `transform`). In `ThemePanel.tsx`, delete the `const number = …` line and the `{number ? … : ''}` expression, and drop the `content` import (keep `poleCopy`).

- [ ] **Step 5: Wire the config** (`reports/w31/index.ts`):

```ts
import './brand.css'
import type { MapReportConfig } from '../../types'
import { content } from './content'
import { MemoryField } from './MemoryField'
import { FieldList } from './FieldList'
import { ThemePanel } from './ThemePanel'
import { summary } from './summary'
import { assertValidSections } from '../../modules/validate'

// Throws on survey-number typos in content.ts (e.g. 690 for 69) so they can't ship.
assertValidSections(content.sections)

export const w31: MapReportConfig = {
  className: 'map-w31',
  content,
  Center: MemoryField,
  CenterCompact: FieldList,
  Panel: ThemePanel,
  poleShares: { meaning: summary.poles.meaning.share, form: summary.poles.form.share },
}
```

In `brand.css`, inside `.map-root.map-w31 { … }` next to the `--map-data-*` lines, add:

```css
  --map-meaning: var(--w31-orange);
  --map-form: var(--w31-blue);
```

- [ ] **Step 6: Typecheck.** The old ring files still exist, so expect errors only from them.
Run: `npx tsc --noEmit 2>&1 | grep -v -E 'src/components/map/(MapStage|Ring|StopModal|TourBar|tour|ringGeometry)' | grep error`
Expected: no output.

- [ ] **Step 7: Commit.**

```bash
git add src/components/map/sections src/components/map/reports/w31
git commit -m "feat(map/w31): Part 2 beats: static 64/36 split, family field (list on phones), theme drawers"
```

---

### Task 6: Theme drawers: headline, 2–3 answers, cities, top-10 case studies

**Files:**
- Modify: `src/components/map/reports/w31/themeMath.ts` (`ThemeAnswer.city?`, `Theme.headline?`, `Theme.caseStudy?`, `topThemeIds`, `missingCities`)
- Create: `src/components/map/reports/w31/cities.ts`
- Modify: `src/components/map/reports/w31/themes.ts` (add one answer each to Recognition and Concept)
- Modify: `src/components/map/reports/w31/ThemePanel.tsx`
- Modify: `src/components/map/reports/w31/themes.test.mjs`, `themeMath.test.mjs`

**Interfaces:**
- Produces: `topThemeIds(themes: Theme[], n: number): Set<string>` (ties at the cut-off are included), `missingCities(themes: Theme[], cities: string[]): string[]`, `CITIES: string[]`, `EVENT_CITY: Record<string, string>`.

- [ ] **Step 1: Write the failing tests.** Append to `themeMath.test.mjs` (add `topThemeIds, missingCities` to its `./themeMath.ts` import):

```js
test('topThemeIds keeps ties at the cut-off together', () => {
  const t = (id, count) => ({ id, count, answers: [] })
  const ids = topThemeIds([t('a', 9), t('b', 5), t('c', 5), t('d', 1)], 2)
  assert.deepEqual([...ids].sort(), ['a', 'b', 'c'])
})

test('missingCities lists confirmed cities no drawer answer comes from', () => {
  const themes = [{ id: 'x', answers: [{ project: 'p', why: 'w', city: 'Amsterdam' }] }]
  assert.deepEqual(missingCities(themes, ['Amsterdam', 'London']), ['London'])
  assert.deepEqual(missingCities(themes, []), [])
})
```

Append to `themes.test.mjs` (add `topThemeIds, missingCities` to the `./themeMath.ts` import and `import { CITIES } from './cities.ts'`):

```js
test('every theme drawer has 2–3 real answers', () => {
  for (const t of themes) assert.ok(t.answers.length >= 2 && t.answers.length <= 3, `${t.id} has ${t.answers.length}`)
})

test('case studies only in the top 10 themes (ties included)', () => {
  const top = topThemeIds(themes, 10)
  for (const t of themes) if (t.caseStudy) assert.ok(top.has(t.id), `${t.id} is outside the top 10`)
})

test('every confirmed city is represented in at least one drawer', () => {
  assert.deepEqual(missingCities(themes, CITIES), [])
})
```

- [ ] **Step 2: Run them to make sure they fail.**
Run: `node --test src/components/map/reports/w31/themeMath.test.mjs src/components/map/reports/w31/themes.test.mjs`
Expected: FAIL. `topThemeIds`/`missingCities` aren't exported, `./cities.ts` is missing, and recognition and concept have only 1 answer.

- [ ] **Step 3: Implement.** In `themeMath.ts`:

```ts
export interface ThemeAnswer {
  project: string
  why: string
  /** City of the Community Talk (from EVENT_CITY in cities.ts). Judges have none. */
  city?: string
}
```

Add to `Theme`, after `copy?`:

```ts
  /** Drawer headline. Falls back to "Name: line" until written. */
  headline?: string
  /** Top 10 themes only (Jordana picks). */
  caseStudy?: { title: string; body: string }
```

Add at the end of the themes section of `themeMath.ts`:

```ts
/** Ids of the n themes that lead the most answers; a tie at the cut-off keeps every tied theme. */
export function topThemeIds(themes: Pick<Theme, 'id' | 'count'>[], n: number): Set<string> {
  const sorted = [...themes].sort((a, b) => b.count - a.count)
  const cut = sorted[Math.min(n, sorted.length) - 1]?.count ?? Infinity
  return new Set(sorted.filter((t) => t.count >= cut).map((t) => t.id))
}

/** Confirmed cities that no drawer answer comes from yet. */
export function missingCities(themes: Pick<Theme, 'answers'>[], cities: string[]): string[] {
  const seen = new Set(themes.flatMap((t) => t.answers.map((a) => a.city).filter(Boolean)))
  return cities.filter((c) => !seen.has(c))
}
```

Create `cities.ts`:

```ts
// Community Talk → city. The answer data carries event names only (e.g. "DEPT", "TBWA\\Neboko"),
// so this stays empty until Jordana or the events team confirms the mapping.
// Once filled: add `city` to drawer answers in themes.ts. The themes test then
// fails until every city appears in at least one drawer.
export const EVENT_CITY: Record<string, string> = {}

export const CITIES: string[] = [...new Set(Object.values(EVENT_CITY))]
```

In `themes.ts`, add a second answer to `recognition` (event: Deutsch) and `concept` (judge survey):

```ts
      { project: "GAP x KATSEYE dance ad", why: "As a dancer myself, the fact it was being spotlighted so heavily in the public eye and was getting such a large response" },
```

```ts
      { project: "The barcode football field", why: "A simple but great idea that could have been killed by any one of several stakeholders along the way but thankfully survived." },
```

In `ThemePanel.tsx`, replace the theme drawer's headline, copy and answers with:

```tsx
      <h2 className="w31-panel-headline">{t.headline ?? `${t.name}: ${t.line}`}</h2>
      <p className="w31-panel-copy">
        {t.headline ? `${t.line} ` : ''}
        {t.label} of the {summary.total} coded answers led with this reason.
        {t.copy ? ` ${t.copy}` : ' [Copy TK: what it means for people making work.]'}
      </p>
      {t.answers.length > 0 && (
        <>
          <p className="w31-panel-eyebrow">What We Remembered</p>
          {t.answers.map((a) => (
            <figure key={a.project} className="w31-panel-answer">
              <figcaption>{a.project}{a.city ? ` · ${a.city}` : ''}</figcaption>
              <blockquote>“{a.why}”</blockquote>
            </figure>
          ))}
        </>
      )}
      {t.caseStudy && (
        <div className="map-mod map-mod-case">
          <h3>{t.caseStudy.title}</h3>
          <p>{t.caseStudy.body}</p>
        </div>
      )}
```

- [ ] **Step 4: Run the tests.**
Run: `node --test src/components/map/reports/w31/themeMath.test.mjs src/components/map/reports/w31/themes.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add src/components/map/reports/w31
git commit -m "feat(map/w31): theme drawers take a headline, 2–3 answers, city credit and top-10 case studies"
```

---

### Task 7: Delete the ring/tour code; scroll-layout CSS

**Files:**
- Delete: `src/components/map/MapStage.tsx`, `Ring.tsx`, `StopModal.tsx`, `TourBar.tsx`, `tour.ts`, `tour.test.mjs`, `ringGeometry.ts`, `ringGeometry.test.mjs`
- Modify: `src/components/map/map.css`

**Interfaces:**
- Consumes: class names from Tasks 3–5 (`map-rail`, `map-section`, `map-question`, `map-method*`, `map-part`, `map-trend*`, `map-pullquote`, `map-takeaways*`, `map-beat*`, `map-split-bar`, `map-pole*`, `map-field-*`, `map-insights`, `w31-field-list`, `w31-fl-*`).

- [ ] **Step 1: Delete the files.**

```bash
cd ~/webby-annual-report && git rm src/components/map/{MapStage,Ring,StopModal,TourBar}.tsx src/components/map/{tour,ringGeometry}.ts src/components/map/{tour,ringGeometry}.test.mjs
```

Run: `grep -rn "MapStage\|ringGeometry\|StopModal\|TourBar\|from './tour'\|isRingStop" src/components/map`
Expected: no output.

- [ ] **Step 2: Remove dead CSS from `map.css`.** Read the file. Delete every rule whose selector contains `.map-stage-wrap`, `.map-stage`, `.map-canvas`, `.map-ring`, `.map-band`, `.map-tour`, `.map-stop-scrim`, `.map-stop-card`, `.map-stop-controls`, `.map-stop-close`, `.map-stop-full`, or the bare `.map-stop {` / `.map-stop:not(.is-finale)` block (positioning for the pop-up). Then rename what's left of the stop card for the inline trend layout:

```bash
cd ~/webby-annual-report/src/components/map && sed -i '' \
  -e 's/\.map-stop-panels/.map-trend-panels/g' \
  -e 's/\.map-stop-left/.map-trend-left/g' \
  -e 's/\.map-stop-right/.map-trend-right/g' \
  -e 's/\.map-stop-eyebrow/.map-trend-eyebrow/g' \
  -e 's/\.map-stop\.is-finale \.map-mod-takeaways/.map-takeaways .map-mod-takeaways/g' \
  -e 's/\.map-stop \./.map-trend ./g' \
  -e 's/\.map-stop h2/.map-trend h2/g' map.css
```

Then delete any remaining `.map-stop.is-finale` rules (the new finale CSS below replaces them), and in the `.map-takeaways .map-mod-takeaways ol` rule change `repeat(4, …)` to `repeat(5, minmax(0, 1fr))`.

Run: `grep -nE "map-(stop|ring|tour|band|stage|canvas)\b" map.css`
Expected: no output.

- [ ] **Step 3: Append the scroll layout to `map.css`:**

```css
/* ---------- Vertical report ---------- */
.map-root .map-report { position: relative; }
.map-root .map-section { scroll-margin-top: calc(var(--map-header-height) + 44px); padding: clamp(64px, 12vh, 140px) clamp(16px, 8vw, 120px); }
.map-root .map-eyebrow { margin: 0 0 16px; font-size: var(--map-size-label); letter-spacing: 0.08em; text-transform: uppercase; }

.map-root .map-rail {
  position: sticky; top: var(--map-header-height); z-index: 5; display: flex; justify-content: center; gap: 4px; flex-wrap: wrap;
  padding: 8px 16px; background: var(--map-ground); border-bottom: 1px solid color-mix(in srgb, var(--map-ink) 12%, transparent);
}
.map-root .map-rail a { padding: 6px 12px; border-radius: 999px; font-size: 13px; color: var(--map-ink); text-decoration: none; }
.map-root .map-rail a.is-current { background: var(--map-ink); color: var(--map-ground); }
.map-root .map-rail a.map-rail-trend { font-family: var(--map-font-display); font-size: 16px; box-shadow: inset 0 0 0 1.5px var(--stop-color); }
.map-root .map-rail a.map-rail-trend.is-current, .map-root .map-rail a.map-rail-trend:hover { background: var(--stop-color); color: var(--map-ink); }

.map-root .map-question { min-height: calc(100vh - var(--map-header-height) - 44px); display: grid; place-items: center; text-align: center; box-sizing: border-box; }
.map-root .map-question h2 { margin: 0; max-width: 16ch; font-family: var(--map-font-display); font-weight: 400; font-size: clamp(44px, 7vw, 104px); line-height: 0.92; text-wrap: balance; }

.map-root .map-method-lead { margin: 0 0 40px; max-width: 22ch; font-family: var(--map-font-display); font-size: clamp(36px, 4.5vw, 64px); line-height: 0.95; }
.map-root .map-method-stats { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 24px; margin: 0 0 40px; }
.map-root .map-method-stats div { display: flex; flex-direction: column-reverse; gap: 6px; padding-top: 12px; border-top: 1.5px solid var(--map-ink); }
.map-root .map-method-stats dd { margin: 0; font-family: var(--map-font-display); font-size: 56px; line-height: 0.85; }
.map-root .map-method-stats dt { font-size: 14px; }
.map-root .map-method-copy { max-width: 68ch; display: grid; gap: 16px; line-height: 1.6; }
.map-root .map-method-copy p { margin: 0; }
.map-root .map-method-answers { list-style: none; margin: 48px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.map-root .map-method-answers li { display: grid; gap: 8px; padding: 20px; background: var(--map-stop-paper); }
.map-root .map-method-answers strong { font-family: var(--map-font-subhead); font-weight: var(--map-subhead-weight); }

.map-root .map-part { max-width: 900px; }
.map-root .map-part h2 { margin: 0 0 24px; font-family: var(--map-font-display); font-weight: 400; font-size: clamp(48px, 6vw, 88px); line-height: 0.92; }
.map-root .map-part p { margin: 0 0 16px; font-size: 18px; line-height: 1.6; }

/* "Somewhere in between" (Jesse): each trend is the map's stop card floating over a wash of its color, with the data pinned while the copy scrolls. */
.map-root .map-trend { background: radial-gradient(60% 70% at 50% 50%, color-mix(in srgb, var(--stop-color) 28%, transparent), transparent 75%); }
.map-root .map-trend-panels { max-width: 1240px; margin: 0 auto; align-items: start; }
.map-root .map-trend-right { position: sticky; top: calc(var(--map-header-height) + 60px); }
.map-root .map-trend-panels { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); background: var(--map-stop-left); box-shadow: 0 30px 80px color-mix(in srgb, var(--map-ink) 10%, transparent); }
.map-root .map-trend-left, .map-root .map-trend-right { display: flex; flex-direction: column; gap: 16px; padding: 40px; }
.map-root .map-trend-tag { display: inline-block; padding: 2px 8px; margin-right: 6px; background: var(--stop-color); color: var(--map-ink); }
.map-root .map-trend h2 { margin: 0; font-family: var(--map-font-display); font-weight: 400; font-size: clamp(36px, 3.6vw, 56px); line-height: 0.98; text-transform: none; }

.map-root .map-pullquote { text-align: center; }
.map-root .map-pullquote figure { margin: 0 auto; max-width: 22ch; }
.map-root .map-pullquote blockquote { margin: 0 0 20px; font-family: var(--map-font-display); font-size: clamp(36px, 4.6vw, 72px); line-height: 0.98; }
.map-root .map-pullquote figcaption { font-size: 15px; }

.map-root .map-beat { margin-bottom: clamp(64px, 12vh, 140px); }
.map-root .map-beat-headline { margin: 0 auto 40px; max-width: 16ch; text-align: center; font-family: var(--map-font-display); font-weight: 400; font-size: clamp(44px, 6vw, 96px); line-height: 0.92; text-wrap: balance; }
.map-root .map-split-bar { display: flex; height: 28px; max-width: 1000px; margin: 0 auto 24px; }
.map-root .map-split-bar .is-meaning { background: var(--map-meaning); }
.map-root .map-split-bar .is-form { background: var(--map-form); }
.map-root .map-poles { display: grid; grid-template-columns: 64fr 36fr; gap: 24px; max-width: 1000px; margin: 0 auto; }
.map-root .map-pole-form { text-align: right; }
.map-root .map-pole-num { margin: 0; font-family: var(--map-font-display); font-size: 88px; line-height: 0.85; }
.map-root .map-pole h3 { margin: 4px 0 8px; font-family: var(--map-font-display); font-weight: 400; font-size: 32px; text-transform: uppercase; }
.map-root .map-pole p:last-child { margin: 0; max-width: 34ch; line-height: 1.5; }
.map-root .map-pole-form p:last-child { margin-left: auto; }
.map-root .map-beat-caption { max-width: 1000px; margin: 24px auto 0; font-size: 13px; color: var(--map-muted); text-align: center; }

.map-root .map-field-hint { margin: 0 0 16px; text-align: center; font-family: var(--map-font-subhead); font-weight: var(--map-subhead-weight); }
.map-root .map-field-stage { position: relative; width: 100%; }
.map-root .map-field-canvas { position: absolute; top: 0; left: 50%; width: 1440px; height: 900px; transform-origin: top center; }
.map-root .map-field-compact { display: none; }
.map-root .map-insights { list-style: none; margin: 48px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; }
.map-root .map-insights li { padding-top: 14px; border-top: 1.5px solid var(--map-ink); }
.map-root .map-insights h3 { margin: 0 0 8px; font-family: var(--map-font-subhead); font-weight: var(--map-subhead-weight); font-size: 20px; }
.map-root .map-insights p { margin: 0; line-height: 1.5; }

.map-root .map-takeaways { background: var(--map-finale-bg) center / cover no-repeat, var(--map-accent); }
.map-root .map-takeaways-card { padding: 48px 56px; background: var(--map-ground); display: grid; gap: 26px; }
.map-root .map-takeaways-lead { margin: 0; max-width: 60ch; font-size: 18px; line-height: 1.5; }
.map-root .map-takeaways .map-mod-takeaways h2 { font-size: 64px; line-height: 0.9; text-transform: none; max-width: 14em; margin: 0 0 26px; }

@media (max-width: 1100px) {
  .map-root .map-method-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .map-root .map-takeaways .map-mod-takeaways ol { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .map-root .map-rail { justify-content: flex-start; flex-wrap: nowrap; overflow-x: auto; }
  .map-root .map-trend-panels, .map-root .map-insights, .map-root .map-method-answers { grid-template-columns: 1fr; }
  .map-root .map-trend-right { position: static; }
  .map-root .map-trend-left, .map-root .map-trend-right, .map-root .map-takeaways-card { padding: 24px; }
  .map-root .map-method-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .map-root .map-poles { grid-template-columns: 1fr 1fr; }
  .map-root .map-pole-num { font-size: 56px; }
  .map-root .map-field-wide { display: none; }
  .map-root .map-field-compact { display: block; }
  .map-root .map-takeaways .map-mod-takeaways ol { grid-template-columns: 1fr; }
  .map-root .map-takeaways .map-mod-takeaways h2 { font-size: 40px; }
}
```

Append the phone list to `reports/w31/brand.css`:

```css
.map-root.map-w31 .w31-field-list { display: grid; gap: 12px; }
.map-root.map-w31 .w31-fl-family { padding: 14px 16px; background: color-mix(in srgb, var(--fam) 22%, var(--w31-beige)); }
.map-root.map-w31 .w31-fl-family h3 { display: flex; justify-content: space-between; margin: 0 0 10px; font-family: var(--map-font-display); font-weight: 400; font-size: 24px; text-transform: uppercase; }
.map-root.map-w31 .w31-fl-family ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.map-root.map-w31 .w31-fl-family button { padding: 8px 14px; border: 0; border-radius: 999px; background: var(--fam); color: var(--w31-ink); font: inherit; font-weight: 700; cursor: pointer; }
```

- [ ] **Step 4: Run all gates.**
Run: `cd ~/webby-annual-report && node --test 'src/components/map/**/*.test.mjs' && npx tsc --noEmit && npx eslint src/components/map`
Expected: all tests pass; no tsc or eslint errors.

- [ ] **Step 5: Commit.**

```bash
git add -A src/components/map
git commit -m "refactor(map): remove ring, pop-up and tour; scroll-layout CSS"
```

---

### Task 8: Verify in the browser, scope check, hand over

**Files:** none new (fixes go in the file they belong to, with a failing test first if logic changes).

- [ ] **Step 1: Scope check.**
Run: `cd ~/webby-annual-report && git diff --name-only origin/main...HEAD | grep -vE '^(docs/superpowers/|src/components/map/|public/map/w31/|src/components/ReportView.tsx|src/sanity/schemas/report.ts|src/sanity/types.ts|src/app/\[slug\]/page.tsx)'`
Expected: no output.

- [ ] **Step 2: Production build.** Stop the dev server first (TaskStop), then run: `REPORTS_PREVIEW_MAP_DRAFTS=true npm run build`
Expected: build succeeds and `out/by-popular-demand/index.html` exists. Restart the dev server afterwards: `npm run dev > /tmp/w31-dev.log 2>&1` (background).

- [ ] **Step 3: Browser check at 1440×900** (http://localhost:3000/by-popular-demand/). Confirm each item and screenshot any failure:
  - Clicking "See What Stuck" (gate or signed-up) scrolls to the question. The top bar turns solid once the report starts.
  - The rail highlights The Question → How We Answered → Part 1 → 01 … Turn → Part 2 → Takeaways while scrolling; trend chips are outlined in their color and fill when current.
  - Each trend card floats over a wash of its color, and the right (data) panel stays pinned while the left copy scrolls.
  - No "Permalinks" anywhere; Part 2 reads "Part 2 / What makes something stick?". At the very bottom, Takeaways is highlighted. Rail links jump to the section, and its heading isn't hidden under the bar.
  - Too Many Tabs: video plays and pauses, and the score scale shows 69 on the left.
  - Part 2: the headline, the 64/36 bar and numbers are static (no motion). Shapes open drawers. Escape closes a drawer and focus returns to the shape. The Meaning/Form labels open the pole drawers.
  - Takeaways: five items on the landing-art background.
  - No subheader is italic.

- [ ] **Step 4: Browser check at 400px wide.** No horizontal page scroll. The rail scrolls sideways. Trend panels stack. The family list replaces the field, and tapping a theme opens its drawer.

- [ ] **Step 5: Live reports unaffected.** Open one live report (e.g. Anthem SoSI) on the dev server and confirm it renders as before.

- [ ] **Step 6: Hand over.** Commit any fixes. Report to Jordana with screenshots, and ask before pushing to `jordana/w31-trend-report` (which redeploys the Vercel preview).

---

## Not in this plan (content and decisions for Jordana)

- **Theme drawer copy:** a headline and one line for all 18 themes (`headline` in `themes.ts`), plus case-study picks for the top 10 (11 with the Delight/Stakes tie).
- **Cities:** fill `EVENT_CITY` in `cities.ts`, then add `city` to drawer answers until the themes test passes.
- **To confirm:** seven cities, six interviews, "two-thirds" Q5 search-by-name, transition-quote credit (Sherri Green vs a judge), and permission for the Vaishnavi Ramamoorthy quote in the Meaning drawer.
- **Core Memories:** research line on what memory gets you, and the Vaseline case study copy.
- **Field tuning after you see it in scroll:** cloud strength, whether themes show a %, field size.
- **Beat 1 look:** this plan builds the static split (headline, one bar, two numbers with definitions) as the on-brand default. Review it in the preview; it's one component to change if you want something else.
