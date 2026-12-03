# Interactive Map Copy in the CMS — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every reader-facing string (and quote headshot) of an Interactive Map report is editable in a Studio tab "Interactive Map"; empty fields fall back to code; a one-time import seeds W31's text as a draft.

**Architecture:** A `mapCopy` object on the `report` document holds text only, shaped like the content in code with `_key`s (ids or `k0…`). Pure functions lay it over code at render time: template-level `applyMapCopy` for `MapContent`, W31-level `applyThemeCopy` / `applyPoleCopy` for drawers (read through a React context). Inverse "build" functions produce the import payload; a round-trip test proves build→apply reproduces the code content exactly.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Sanity v5 (Studio at /studio), `node --test` for pure-TS tests.

**Spec:** `docs/superpowers/specs/2026-12-03-map-copy-in-cms-design.md`

## Global Constraints

- HARD RULE: changes only affect the W31 / Interactive Map report. Other templates' output must not change.
- Push gate allowlist (extend the regex in the session's push gate): `docs/superpowers/|src/components/map/|public/map/w31/|src/components/ReportView.tsx|src/sanity/schemas/report.ts|src/sanity/schemas/mapCopy.ts|src/sanity/types.ts|src/sanity/queries.ts|src/app/\[slug\]/page.tsx|scripts/map-copy-import.ts|sanity.cli.ts`.
- `src/sanity/queries.ts` is an approved exception: the projection gains a CONDITIONAL line (`template == "map" => { mapCopy }`) so non-map query results are byte-identical.
- Pure modules tested by `node --test` use only `import type` (or `.ts`-suffixed relative runtime imports) and no non-erasable TS (no enums/namespaces/param properties).
- Copy marks `**bold**`, `[text](url)`, `{{accent}}` pass through untouched (they're plain strings).
- Push only when Jordana says "push to github"; use the push gate. Never write to Sanity without her login and her go-ahead; the import writes a DRAFT.
- Test command: `node --test 'src/components/map/**/*.test.mjs'` → `ℹ fail 0`; `npx tsc --noEmit`; `npx eslint src/components/map` (2 pre-existing warnings only).

## Review Focus

1. Whitespace-only or empty CMS strings/lists must fall back to code (an editor clearing a field must not blank the page).
2. Optional code fields absent in code must stay absent after merge (no `undefined` keys) — the round-trip deep-equal pins this.
3. A CMS list with stale/unknown `_key`s (e.g. a section id renamed in code) must be ignored, not crash or misalign.
4. Headshot: CMS image without an asset ref (editor removed the image) → code photo.
5. Non-map reports: GROQ result unchanged (conditional projection) — checked against the live API.

---

### Task 1: Template copy types, `applyMapCopy`, `buildContentCopy`

**Files:**
- Create: `src/components/map/copy/types.ts`, `src/components/map/copy/applyMapCopy.ts`, `src/components/map/copy/buildContentCopy.ts`
- Test: `src/components/map/copy/applyMapCopy.test.mjs`

**Interfaces — Produces:**
- `MapCopy`, `ModuleCopy`, `QuoteCopy`, `ThemeCopy`, `PoleCopy`, `CmsImage` (types.ts)
- `applyMapCopy(content: MapContent, cms: MapCopy | undefined | null, imageUrl: (img: CmsImage) => string | undefined): MapContent`
- `buildContentCopy(content: MapContent): Omit<MapCopy, 'themes' | 'poles'>`
- helpers exported from applyMapCopy.ts: `str`, `opt`, `paras`, `byKey`, `k` (index key `k${i}`)

- [ ] **Step 1: Write the failing tests** (`applyMapCopy.test.mjs`)

```js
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
```

- [ ] **Step 2: Run — expect FAIL** (`Cannot find module …/applyMapCopy.ts`): `node --test src/components/map/copy/applyMapCopy.test.mjs`

- [ ] **Step 3: Implement** `types.ts`:

```ts
/** Text-only copy for an Interactive Map report, as stored in Sanity (`report.mapCopy`). Every field is optional: empty → the text in code. */

/** A Sanity image value; only the asset reference is used. */
export interface CmsImage { _type?: string; asset?: { _ref?: string } }

export interface QuoteCopy { _key: string; text?: string; name?: string; role?: string; link?: string; ctaLabel?: string; ctaHref?: string; photo?: CmsImage }

/** One module's text. `kind` is a read-only label for editors (e.g. "Quote"); the page never reads it. */
export interface ModuleCopy {
  _key: string
  kind?: string
  paragraphs?: string[]
  big?: string
  unit?: string
  question?: string
  caption?: string
  minLabel?: string
  maxLabel?: string
  rows?: { _key: string; value?: string; label?: string; detail?: string }[]
  parts?: { _key: string; label?: string; detail?: string }[]
  bars?: { _key: string; label?: string }[]
  quotes?: QuoteCopy[]
  /** Video interview */
  quote?: string
  name?: string
  role?: string
  link?: string
  length?: string
  /** Case study */
  title?: string
  line?: string
  /** Pair: the two modules side by side */
  items?: ModuleCopy[]
}

export interface ThemeCopy {
  _key: string
  line?: string
  copy?: string
  answers?: { _key: string; project?: string; why?: string; by?: string; link?: string }[]
  caseStudy?: { title?: string; award?: string; awardHref?: string; line?: string; cta?: string; href?: string; credit?: string }
}

export interface PoleCopy { _key: string; name?: string; headline?: string; copy?: string; listLabel?: string; quoteText?: string; quoteName?: string }

export interface MapCopy {
  landing?: { headline?: string[]; subtitle?: string; cta?: string; navLabels?: { _key: string; label?: string }[]; tickerLabel?: string; ticker?: { _key: string; text?: string }[] }
  gate?: { title?: string; subhead?: string; submit?: string }
  question?: { lines?: { _key: string; text?: string; accentWord?: string }[]; subhead?: string; copy?: string[] }
  method?: {
    headlineLines?: string[]; open?: string; circled?: string; intro?: string[]; outro?: string[]
    stats?: { _key: string; value?: string; label?: string; detail?: string; list?: string[] }[]
    memories?: { _key: string; caption?: string; alt?: string }[]
  }
  framing?: { headline?: string; explainer?: string[]; explore?: { _key: string; label?: string; text?: string; short?: string }[]; pill?: string }
  sections?: { _key: string; pill?: string; headline?: string; modules?: ModuleCopy[] }[]
  takeaways?: { title?: string; lead?: string; items?: { _key: string; headline?: string; line?: string }[] }
  about?: { heading?: string; paragraphs?: string[]; deadline?: string; ctaLabel?: string; ctaHref?: string }
  credits?: { heading?: string; groups?: { _key: string; label?: string; people?: { _key: string; name?: string; title?: string; url?: string }[] }[] }
  labels?: { close?: string; videoSoon?: string; playVideo?: string; watchVideo?: string; pauseVideo?: string }
  /** Report-specific drawers (W31: Meaning/Form and the 18 themes), applied by the report's own components. */
  poles?: PoleCopy[]
  themes?: ThemeCopy[]
}
```

`applyMapCopy.ts` (helpers + merge; `opt` keeps absent keys absent):

```ts
import type { MapContent, SectionModule, Quote, StatModule, QuoteModule, VideoModule } from '../types'
import type { MapCopy, ModuleCopy, QuoteCopy, CmsImage } from './types'

/** CMS string when it has text, else code. */
export const str = (cms: string | undefined | null, code: string): string => (cms && cms.trim() ? cms : code)
/** Same for optional fields: returns {} (key stays absent) when neither side has a value. */
export function opt<K extends string>(key: K, cms: string | undefined | null, code: string | undefined): Partial<Record<K, string>> {
  const v = cms && cms.trim() ? cms : code
  return v === undefined ? {} : ({ [key]: v } as Record<K, string>)
}
/** CMS paragraphs when at least one has text (blank ones dropped), else code. */
export const paras = (cms: string[] | undefined | null, code: string[]): string[] =>
  cms && cms.some((p) => p && p.trim()) ? cms.filter((p) => p && p.trim()) : code
export const k = (i: number) => `k${i}`
/** Merge a code list item by item with CMS items matched by `_key`; unknown CMS keys are ignored. */
export function byKey<C, M extends { _key: string }>(code: C[], cms: M[] | undefined | null, keyOf: (c: C, i: number) => string, merge: (c: C, m: M) => C): C[] {
  if (!cms || cms.length === 0) return code
  const map = new Map(cms.map((m) => [m._key, m]))
  return code.map((c, i) => {
    const m = map.get(keyOf(c, i))
    return m ? merge(c, m) : c
  })
}

type ImageUrl = (img: CmsImage) => string | undefined

function mergeQuote(q: Quote, m: QuoteCopy, imageUrl: ImageUrl): Quote {
  const photo = m.photo ? imageUrl(m.photo) : undefined
  return {
    ...q,
    text: str(m.text, q.text),
    name: str(m.name, q.name),
    ...opt('role', m.role, q.role),
    ...opt('link', m.link, q.link),
    ...(photo ? { photo } : {}),
    ...(q.cta ? { cta: { label: str(m.ctaLabel, q.cta.label), href: str(m.ctaHref, q.cta.href) } } : {}),
  }
}

function mergeModule(mod: SectionModule, m: ModuleCopy, imageUrl: ImageUrl): SectionModule {
  switch (mod.type) {
    case 'copy':
      return { ...mod, paragraphs: paras(m.paragraphs, mod.paragraphs) }
    case 'stat': {
      const s = mod as StatModule
      const base = { ...s, ...opt('question', m.question, s.question), caption: str(m.caption, s.caption) }
      if ('big' in s) Object.assign(base, { big: str(m.big, s.big) }, opt('unit', m.unit, s.unit))
      if (s.variant === 'meter') Object.assign(base, { minLabel: str(m.minLabel, s.minLabel), maxLabel: str(m.maxLabel, s.maxLabel) })
      if (s.variant === 'rows') Object.assign(base, { rows: byKey(s.rows, m.rows, (_, i) => k(i), (r, c) => ({ ...r, value: str(c.value, r.value), label: str(c.label, r.label), ...opt('detail', c.detail, r.detail) })) })
      if (s.variant === 'split') Object.assign(base, { parts: byKey(s.parts, m.parts, (_, i) => k(i), (p, c) => ({ ...p, label: str(c.label, p.label), ...opt('detail', c.detail, p.detail) })) })
      if (s.variant === 'bars') Object.assign(base, { bars: byKey(s.bars, m.bars, (_, i) => k(i), (b, c) => ({ ...b, label: str(c.label, b.label) })) })
      return base as StatModule
    }
    case 'quote':
      return { ...mod, quotes: byKey(mod.quotes, m.quotes, (_, i) => k(i), (q, c) => mergeQuote(q, c, imageUrl)) }
    case 'video':
      return { ...mod, quote: str(m.quote, mod.quote), name: str(m.name, mod.name), ...opt('role', m.role, mod.role), ...opt('link', m.link, mod.link), ...opt('length', m.length, mod.length) }
    case 'pair':
      return { ...mod, items: byKey(mod.items as SectionModule[], m.items, (_, i) => k(i), (it, c) => mergeModule(it, c, imageUrl)) as [QuoteModule, QuoteModule | VideoModule] }
    case 'case':
      return { ...mod, title: str(m.title, mod.title), line: str(m.line, mod.line) }
  }
}

/** Lay CMS text over the report's code content. Never touches numbers, colors, ids or media (the CMS has no fields for them). */
export function applyMapCopy(content: MapContent, cms: MapCopy | undefined | null, imageUrl: ImageUrl): MapContent {
  if (!cms) return content
  const { landing: l, gate: g, question: q, method: me, framing: f, sections, takeaways: t, about: a, credits: cr, labels: lb } = cms
  const c = content
  const out: MapContent = {
    ...c,
    landing: { ...c.landing, headline: paras(l?.headline, c.landing.headline), subtitle: str(l?.subtitle, c.landing.subtitle), cta: str(l?.cta, c.landing.cta), nav: byKey(c.landing.nav, l?.navLabels, (_, i) => k(i), (n, m) => ({ ...n, label: str(m.label, n.label) })) },
    tickerLabel: str(l?.tickerLabel, c.tickerLabel),
    ticker: byKey(c.ticker, l?.ticker, (_, i) => k(i), (it, m) => ({ ...it, text: str(m.text, it.text) })),
    gate: { ...c.gate, title: str(g?.title, c.gate.title), subhead: str(g?.subhead, c.gate.subhead), submit: str(g?.submit, c.gate.submit) },
    intro: {
      question: {
        ...c.intro.question,
        lines: byKey(c.intro.question.lines, q?.lines, (_, i) => k(i), (ln, m) => ({ ...ln, text: str(m.text, ln.text), ...(ln.accent ? { accent: { ...ln.accent, word: str(m.accentWord, ln.accent.word) } } : {}) })),
        ...opt('subhead', q?.subhead, c.intro.question.subhead),
        ...(c.intro.question.copy ? { copy: paras(q?.copy, c.intro.question.copy) } : {}),
      },
      method: {
        ...c.intro.method,
        headline: { lines: paras(me?.headlineLines, c.intro.method.headline.lines), open: str(me?.open, c.intro.method.headline.open), circled: str(me?.circled, c.intro.method.headline.circled) },
        intro: paras(me?.intro, c.intro.method.intro),
        outro: paras(me?.outro, c.intro.method.outro),
        stats: byKey(c.intro.method.stats, me?.stats, (_, i) => k(i), (s, m) => ({ ...s, value: str(m.value, s.value), label: str(m.label, s.label), ...opt('detail', m.detail, s.detail), ...(s.list ? { list: paras(m.list, s.list) } : {}) })),
        ...(c.intro.method.memories ? { memories: byKey(c.intro.method.memories, me?.memories, (_, i) => k(i), (mm, m) => ({ ...mm, caption: str(m.caption, mm.caption), alt: str(m.alt, mm.alt) })) } : {}),
      },
      framing: {
        ...c.intro.framing,
        headline: str(f?.headline, c.intro.framing.headline),
        explainer: paras(f?.explainer, c.intro.framing.explainer),
        explore: byKey(c.intro.framing.explore, f?.explore, (_, i) => k(i), (e, m) => ({ ...e, ...opt('label', m.label, e.label), text: str(m.text, e.text), ...opt('short', m.short, e.short) })),
        pill: str(f?.pill, c.intro.framing.pill),
      },
    },
    labels: { ...c.labels, close: str(lb?.close, c.labels.close), videoSoon: str(lb?.videoSoon, c.labels.videoSoon), playVideo: str(lb?.playVideo, c.labels.playVideo), watchVideo: str(lb?.watchVideo, c.labels.watchVideo), pauseVideo: str(lb?.pauseVideo, c.labels.pauseVideo) },
  }
  if (c.sections) out.sections = byKey(c.sections, sections, (s) => s.id, (s, m) => ({ ...s, pill: str(m.pill, s.pill), headline: str(m.headline, s.headline), modules: byKey(s.modules, m.modules, (_, i) => k(i), (mod, mc) => mergeModule(mod, mc, imageUrl)) }))
  if (c.takeaways) out.takeaways = { ...c.takeaways, title: str(t?.title, c.takeaways.title), ...opt('lead', t?.lead, c.takeaways.lead), items: byKey(c.takeaways.items, t?.items, (_, i) => k(i), (it, m) => ({ ...it, headline: str(m.headline, it.headline), line: str(m.line, it.line) })) }
  if (c.about) out.about = { ...c.about, heading: str(a?.heading, c.about.heading), paragraphs: paras(a?.paragraphs, c.about.paragraphs), ...opt('deadline', a?.deadline, c.about.deadline), cta: { label: str(a?.ctaLabel, c.about.cta.label), href: str(a?.ctaHref, c.about.cta.href) } }
  if (c.credits) out.credits = {
    heading: str(cr?.heading, c.credits.heading),
    groups: byKey(c.credits.groups, cr?.groups, (_, i) => k(i), (gr, m) => {
      const people = (m.people ?? []).filter((p) => p.name && p.name.trim())
      return { label: str(m.label, gr.label), people: people.length ? people.map((p) => ({ name: p.name as string, title: p.title ?? '', ...(p.url && p.url.trim() ? { url: p.url } : {}) })) : gr.people }
    }),
  }
  return out
}
```

`buildContentCopy.ts` — the exact inverse (every text field, `kind` labels, `_key`s):

```ts
import type { MapContent, SectionModule } from '../types'
import type { MapCopy, ModuleCopy } from './types'

const k = (i: number) => `k${i}`
const KIND: Record<string, string> = { copy: 'Copy', quote: 'Quote', video: 'Video interview', pair: 'Quote + video', case: 'Case study' }

function buildModule(m: SectionModule, i: number): ModuleCopy {
  const base: ModuleCopy = { _key: k(i), kind: m.type === 'stat' ? `Stat · ${m.variant}` : KIND[m.type] }
  switch (m.type) {
    case 'copy': return { ...base, paragraphs: m.paragraphs }
    case 'stat': {
      const s: ModuleCopy = { ...base, caption: m.caption }
      if (m.question) s.question = m.question
      if ('big' in m) { s.big = m.big; if (m.unit) s.unit = m.unit }
      if (m.variant === 'meter') { s.minLabel = m.minLabel; s.maxLabel = m.maxLabel }
      if (m.variant === 'rows') s.rows = m.rows.map((r, j) => ({ _key: k(j), value: r.value, label: r.label, ...(r.detail ? { detail: r.detail } : {}) }))
      if (m.variant === 'split') s.parts = m.parts.map((p, j) => ({ _key: k(j), label: p.label, ...(p.detail ? { detail: p.detail } : {}) }))
      if (m.variant === 'bars') s.bars = m.bars.map((b, j) => ({ _key: k(j), label: b.label }))
      return s
    }
    case 'quote': return { ...base, quotes: m.quotes.map((q, j) => ({ _key: k(j), text: q.text, name: q.name, ...(q.role ? { role: q.role } : {}), ...(q.link ? { link: q.link } : {}), ...(q.cta ? { ctaLabel: q.cta.label, ctaHref: q.cta.href } : {}) })) }
    case 'video': return { ...base, quote: m.quote, name: m.name, ...(m.role ? { role: m.role } : {}), ...(m.link ? { link: m.link } : {}), ...(m.length ? { length: m.length } : {}) }
    case 'pair': return { ...base, items: m.items.map((it, j) => buildModule(it, j)) }
    case 'case': return { ...base, title: m.title, line: m.line }
  }
}

/** Today's code text as a `mapCopy` payload (the one-time import). Drawers (poles/themes) are added by the report. */
export function buildContentCopy(c: MapContent): Omit<MapCopy, 'themes' | 'poles'> {
  return {
    landing: { headline: c.landing.headline, subtitle: c.landing.subtitle, cta: c.landing.cta, navLabels: c.landing.nav.map((n, i) => ({ _key: k(i), label: n.label })), tickerLabel: c.tickerLabel, ticker: c.ticker.map((t, i) => ({ _key: k(i), text: t.text })) },
    gate: { ...c.gate },
    question: { lines: c.intro.question.lines.map((l, i) => ({ _key: k(i), text: l.text, ...(l.accent ? { accentWord: l.accent.word } : {}) })), ...(c.intro.question.subhead ? { subhead: c.intro.question.subhead } : {}), ...(c.intro.question.copy ? { copy: c.intro.question.copy } : {}) },
    method: {
      headlineLines: c.intro.method.headline.lines, open: c.intro.method.headline.open, circled: c.intro.method.headline.circled,
      intro: c.intro.method.intro, outro: c.intro.method.outro,
      stats: c.intro.method.stats.map((s, i) => ({ _key: k(i), value: s.value, label: s.label, ...(s.detail ? { detail: s.detail } : {}), ...(s.list ? { list: s.list } : {}) })),
      ...(c.intro.method.memories ? { memories: c.intro.method.memories.map((m, i) => ({ _key: k(i), caption: m.caption, alt: m.alt })) } : {}),
    },
    framing: { headline: c.intro.framing.headline, explainer: c.intro.framing.explainer, explore: c.intro.framing.explore.map((e, i) => ({ _key: k(i), ...(e.label ? { label: e.label } : {}), text: e.text, ...(e.short ? { short: e.short } : {}) })), pill: c.intro.framing.pill },
    ...(c.sections ? { sections: c.sections.map((s) => ({ _key: s.id, pill: s.pill, headline: s.headline, modules: s.modules.map(buildModule) })) } : {}),
    ...(c.takeaways ? { takeaways: { title: c.takeaways.title, ...(c.takeaways.lead ? { lead: c.takeaways.lead } : {}), items: c.takeaways.items.map((t, i) => ({ _key: k(i), headline: t.headline, line: t.line })) } } : {}),
    ...(c.about ? { about: { heading: c.about.heading, paragraphs: c.about.paragraphs, ...(c.about.deadline ? { deadline: c.about.deadline } : {}), ctaLabel: c.about.cta.label, ctaHref: c.about.cta.href } } : {}),
    ...(c.credits ? { credits: { heading: c.credits.heading, groups: c.credits.groups.map((g, i) => ({ _key: k(i), label: g.label, people: g.people.map((p, j) => ({ _key: k(j), name: p.name, title: p.title, ...(p.url ? { url: p.url } : {}) })) })) } } : {}),
    labels: { close: c.labels.close, videoSoon: c.labels.videoSoon, playVideo: c.labels.playVideo, watchVideo: c.labels.watchVideo, pauseVideo: c.labels.pauseVideo },
  }
}
```

Note: when a merged credits person has no url in code, the round trip must not add `url` — handled by the conditional spread; `title` is required in code so `?? ''` only applies to CMS-added people.

- [ ] **Step 4: Run — expect PASS** (6/6) and the full suite `ℹ fail 0`. If the round-trip fails, the diff names the field missed in build or apply — fix that function, never the test.
- [ ] **Step 5: Commit** `feat(map): copy types + applyMapCopy/buildContentCopy (CMS text over code, round-trip tested)`

### Task 2: W31 drawer copy (`applyThemeCopy`, `applyPoleCopy`, builders)

**Files:** Create `src/components/map/reports/w31/themeCopy.ts`; Test `src/components/map/reports/w31/themeCopy.test.mjs`

**Interfaces — Consumes:** `ThemeCopy`, `PoleCopy` (types only). The repo's tsconfig has no `allowImportingTsExtensions`, and `node --test` can't resolve extensionless runtime imports, so tested modules never import each other at runtime: `themeCopy.ts` keeps its own copies of the four helpers (`str`, `opt`, `byKey`, `k`), identical to Task 1's.
**Produces:** `applyThemeCopy(t: Theme, cms: ThemeCopy | undefined): Theme`, `buildThemeCopy(themes: Theme[]): ThemeCopy[]`, `type PoleText = typeof poleCopy.meaning`, `applyPoleCopy(p: PoleText, cms: PoleCopy | undefined): PoleText`, `buildPoleCopy(poles: typeof poleCopy): PoleCopy[]`.

- [ ] **Step 1: Failing tests**

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { poleCopy } from './content.ts'
import { applyThemeCopy, buildThemeCopy, applyPoleCopy, buildPoleCopy } from './themeCopy.ts'
const clone = (x) => JSON.parse(JSON.stringify(x))

test('theme drawers round-trip: built copy laid over code changes nothing', () => {
  const built = clone(buildThemeCopy(themes))
  assert.deepEqual(built.map((t) => t._key), themes.map((t) => t.id))
  for (const t of themes) assert.deepEqual(applyThemeCopy(t, built.find((b) => b._key === t.id)), t)
  for (const p of ['meaning', 'form']) assert.deepEqual(applyPoleCopy(poleCopy[p], clone(buildPoleCopy(poleCopy)).find((b) => b._key === p)), poleCopy[p])
})

test('theme CMS text wins (line, Why It Works, a memory, case study caption); counts, colors and videos stay', () => {
  const humor = themes.find((t) => t.id === 'humour')
  const cms = clone(buildThemeCopy(themes)).find((b) => b._key === 'humour')
  cms.line = 'New line.'
  cms.answers[0].why = 'New why.'
  cms.caseStudy.line = 'New caption.'
  cms.copy = '  '
  const out = applyThemeCopy(humor, cms)
  assert.equal(out.line, 'New line.')
  assert.equal(out.answers[0].why, 'New why.')
  assert.equal(out.caseStudy.line, 'New caption.')
  assert.equal(out.copy, humor.copy)
  assert.equal(out.count, humor.count)
  assert.equal(out.caseStudy.src, humor.caseStudy.src)
})

test('pole CMS text wins; empty falls back', () => {
  const out = applyPoleCopy(poleCopy.form, { _key: 'form', headline: 'New', quoteText: '' })
  assert.equal(out.headline, 'New')
  assert.equal(out.quote.text, poleCopy.form.quote.text)
})
```

- [ ] **Step 2: Run — FAIL** (module missing).
- [ ] **Step 3: Implement** `themeCopy.ts`:

```ts
import type { Theme, CaseStudy } from './themeMath'
import type { ThemeCopy, PoleCopy } from '../../copy/types'
import type { poleCopy } from './content'

// Same helpers as copy/applyMapCopy.ts (kept local: tested modules have no runtime imports).
const str = (cms: string | undefined | null, code: string): string => (cms && cms.trim() ? cms : code)
function opt<K extends string>(key: K, cms: string | undefined | null, code: string | undefined): Partial<Record<K, string>> {
  const v = cms && cms.trim() ? cms : code
  return v === undefined ? {} : ({ [key]: v } as Record<K, string>)
}
const k = (i: number) => `k${i}`
function byKey<C, M extends { _key: string }>(code: C[], cms: M[] | undefined | null, keyOf: (c: C, i: number) => string, merge: (c: C, m: M) => C): C[] {
  if (!cms || cms.length === 0) return code
  const map = new Map(cms.map((m) => [m._key, m]))
  return code.map((c, i) => { const m = map.get(keyOf(c, i)); return m ? merge(c, m) : c })
}

export type PoleText = (typeof poleCopy)['meaning']

export function applyThemeCopy(t: Theme, m: ThemeCopy | undefined): Theme {
  if (!m) return t
  const out: Theme = { ...t, line: str(m.line, t.line), ...opt('copy', m.copy, t.copy), answers: byKey(t.answers, m.answers, (_, i) => k(i), (a, c) => ({ ...a, project: str(c.project, a.project), why: str(c.why, a.why), ...opt('by', c.by, a.by), ...opt('link', c.link, a.link) })) }
  if (t.caseStudy && m.caseStudy) {
    const c = m.caseStudy, cs = t.caseStudy
    const merged: CaseStudy = { ...cs, title: str(c.title, cs.title), ...opt('award', c.award, cs.award), ...opt('awardHref', c.awardHref, cs.awardHref), ...opt('line', c.line, cs.line), ...opt('cta', c.cta, cs.cta), ...opt('href', c.href, cs.href), ...opt('credit', c.credit, cs.credit) }
    out.caseStudy = merged
  }
  return out
}

export function buildThemeCopy(themes: Theme[]): ThemeCopy[] {
  return themes.map((t) => ({
    _key: t.id,
    line: t.line,
    ...(t.copy ? { copy: t.copy } : {}),
    answers: t.answers.map((a, i) => ({ _key: k(i), project: a.project, why: a.why, ...(a.by ? { by: a.by } : {}), ...(a.link ? { link: a.link } : {}) })),
    ...(t.caseStudy ? { caseStudy: { title: t.caseStudy.title, ...pick(t.caseStudy, ['award', 'awardHref', 'line', 'cta', 'href', 'credit']) } } : {}),
  }))
}
const pick = (o: CaseStudy, keys: (keyof CaseStudy)[]) => Object.fromEntries(keys.filter((x) => o[x]).map((x) => [x, o[x]]))

export function applyPoleCopy(p: PoleText, m: PoleCopy | undefined): PoleText {
  if (!m) return p
  return { ...p, name: str(m.name, p.name), headline: str(m.headline, p.headline), copy: str(m.copy, p.copy), listLabel: str(m.listLabel, p.listLabel), quote: { text: str(m.quoteText, p.quote.text), name: str(m.quoteName, p.quote.name) } }
}

export function buildPoleCopy(poles: typeof poleCopy): PoleCopy[] {
  return (['meaning', 'form'] as const).map((key) => ({ _key: key, name: poles[key].name, headline: poles[key].headline, copy: poles[key].copy, listLabel: poles[key].listLabel, quoteText: poles[key].quote.text, quoteName: poles[key].quote.name }))
}
```

(`answers` without a CMS list keep `t.answers` via `byKey`; `allMemories` untouched.)

- [ ] **Step 4: PASS** + full suite. `npx tsc --noEmit`.
- [ ] **Step 5: Commit** `feat(map/w31): drawer copy merge + builders (themes, Meaning/Form), round-trip tested`

### Task 3: Sanity schema ("Interactive Map" tab) + Report type

**Files:** Create `src/sanity/schemas/mapCopy.ts`; Modify `src/sanity/schemas/report.ts` (group + field), `src/sanity/types.ts` (`mapCopy?: MapCopy` on `Report`); Test `src/components/map/copy/schema.test.mjs`

**Produces:** `mapCopyField` (plain Sanity field definition object, no `defineType` import so node can load it).

- [ ] **Step 1: Failing test** — every key the builders emit has a schema field at the same path:

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mapCopyField } from '../../../sanity/schemas/mapCopy.ts'
import { content, poleCopy } from '../reports/w31/content.ts'
import { themes } from '../reports/w31/themes.ts'
import { buildContentCopy } from './buildContentCopy.ts'
import { buildThemeCopy, buildPoleCopy } from '../reports/w31/themeCopy.ts'

function check(value, def, path) {
  if (Array.isArray(value)) {
    assert.equal(def.type, 'array', `${path} should be an array field`)
    value.forEach((v, i) => check(v, typeof v === 'string' ? def.of[0] : def.of.find((o) => o.type === 'object') ?? def.of[0], `${path}[${i}]`))
    return
  }
  if (value && typeof value === 'object') {
    const fields = def.fields
    assert.ok(fields, `${path} should be an object field`)
    for (const [key, v] of Object.entries(value)) {
      if (key === '_key' || key === '_type') continue
      const f = fields.find((x) => x.name === key)
      assert.ok(f, `missing schema field ${path}.${key}`)
      check(v, f, `${path}.${key}`)
    }
    return
  }
  assert.ok(['string', 'text', 'url'].includes(def.type), `${path} should be a text field (is ${def.type})`)
}

test('every field the import writes has a matching field in the "Interactive Map" tab', () => {
  const payload = { ...buildContentCopy(content), poles: buildPoleCopy(poleCopy), themes: buildThemeCopy(themes) }
  check(payload, mapCopyField, 'mapCopy')
  assert.equal(mapCopyField.group, 'interactiveMap')
  assert.equal(mapCopyField.hidden({ document: { template: 'map' } }), false)
  assert.equal(mapCopyField.hidden({ document: { template: 'vertical' } }), true)
})
```

- [ ] **Step 2: FAIL** (module missing).
- [ ] **Step 3: Implement** `mapCopy.ts` with small builders so it stays readable:

```ts
// "Interactive Map" tab: text-only copy for map-template reports (W31 first). Empty fields fall back to the text in code.
// Fixed lists (sections, modules, themes, stats…) can't be added to, removed or reordered: the layout lives in code.
const FIXED = { disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy'], sortable: false } as const
const s = (name: string, title: string, extra: Record<string, unknown> = {}) => ({ name, title, type: 'string', ...extra })
const t = (name: string, title: string, extra: Record<string, unknown> = {}) => ({ name, title, type: 'text', rows: 3, ...extra })
const paras = (name: string, title: string) => ({ name, title, type: 'array', of: [{ type: 'text', rows: 4 }], description: 'One box per paragraph. **bold**, [link](url) and {{color}} work as in the report.' })
const obj = (name: string, title: string, fields: object[], extra: Record<string, unknown> = {}) => ({ name, title, type: 'object', options: { collapsible: true, collapsed: true }, fields, ...extra })
const list = (name: string, title: string, fields: object[], previewTitle: string, fixed = true) => ({
  name, title, type: 'array', ...(fixed ? { options: FIXED } : {}),
  of: [{ type: 'object', fields, preview: { select: { title: previewTitle } } }],
})
const readOnlyKind = s('kind', 'Module', { readOnly: true })
const shown = (...kinds: string[]) => ({ hidden: ({ parent }: { parent?: { kind?: string } }) => !kinds.some((x) => parent?.kind?.startsWith(x)) })

const quoteFields = [t('text', 'Quote'), s('name', 'Name'), s('role', 'Role'), { name: 'link', title: 'Name link', type: 'url' }, { name: 'photo', title: 'Headshot', type: 'image', description: 'Empty = the headshot in code.' }, s('ctaLabel', 'Button label'), { name: 'ctaHref', title: 'Button link', type: 'url' }]
const moduleFields: object[] = [
  readOnlyKind,
  { ...paras('paragraphs', 'Paragraphs'), ...shown('Copy') },
  s('big', 'Big number', shown('Stat · meter', 'Stat · rows', 'Stat · plain')),
  s('unit', 'Under the number (e.g. /100)', shown('Stat · meter', 'Stat · rows', 'Stat · plain')),
  t('question', 'Survey question', shown('Stat')),
  t('caption', 'Caption', shown('Stat')),
  s('minLabel', 'Meter left label', shown('Stat · meter')),
  s('maxLabel', 'Meter right label', shown('Stat · meter')),
  { ...list('rows', 'Rows', [s('value', 'Value'), s('label', 'Label'), s('detail', 'Detail')], 'label'), ...shown('Stat · rows') },
  { ...list('parts', 'Bar segments', [s('label', 'Label'), s('detail', 'Detail')], 'label'), ...shown('Stat · split') },
  { ...list('bars', 'Bars', [s('label', 'Label')], 'label'), ...shown('Stat · bars') },
  { ...list('quotes', 'Quotes', quoteFields, 'name'), ...shown('Quote') },
  t('quote', 'Video quote', shown('Video')),
  s('name', 'Speaker', shown('Video')),
  s('role', 'Speaker role', shown('Video')),
  { name: 'link', title: 'Speaker link', type: 'url', ...shown('Video') },
  s('length', 'Video length (e.g. 00:43)', shown('Video')),
  s('title', 'Title', shown('Case')),
  t('line', 'Line', shown('Case')),
]
// Pair = a quote module + a quote or video module side by side.
moduleFields.push({ ...list('items', 'Side by side', moduleFields.filter((f) => (f as { name: string }).name !== 'items'), 'kind'), ...shown('Quote + video') })

export const mapCopyField = {
  name: 'mapCopy',
  title: 'Interactive Map copy',
  type: 'object',
  group: 'interactiveMap',
  hidden: ({ document }: { document?: { template?: string } }) => document?.template !== 'map',
  description: 'All the text in an Interactive Map report. Leave a field empty to use the text in code.',
  fields: [
    obj('landing', 'Landing & ticker', [paras('headline', 'Title lines'), t('subtitle', 'Subtitle'), s('cta', 'Button'), list('navLabels', 'Top buttons', [s('label', 'Label')], 'label'), s('tickerLabel', 'Ticker label'), list('ticker', 'Ticker items', [s('text', 'Text')], 'text')]),
    obj('gate', 'Sign-up gate', [s('title', 'Title'), t('subhead', 'Subhead'), s('submit', 'Submit button (if the Signup Form tab’s is empty)')]),
    obj('question', 'Opening question', [list('lines', 'Question lines', [s('text', 'Line'), s('accentWord', 'Colored word (must match the line)')], 'text'), t('subhead', 'Subhead'), paras('copy', 'Paragraphs')]),
    obj('method', 'Collective Memories', [paras('headlineLines', 'Headline lines'), s('open', 'Outline word'), s('circled', 'Circled word'), paras('intro', 'Paragraphs before the numbers'), paras('outro', 'Paragraphs after the numbers'), list('stats', 'Numbers', [s('value', 'Number'), s('label', 'Label'), s('detail', 'Detail'), { name: 'list', title: 'Pop-up list', type: 'array', of: [{ type: 'string' }] }], 'label'), list('memories', 'Images', [s('caption', 'Caption'), s('alt', 'Alt text')], 'caption')]),
    obj('framing', 'Map intro', [s('headline', 'Headline'), paras('explainer', 'Explainer'), list('explore', 'Instruction lines', [s('label', 'Label'), t('text', 'Text'), s('short', 'Short text')], 'text'), s('pill', 'Black pill on the map')]),
    list('sections', 'Sections', [s('pill', 'Pill'), t('headline', 'Headline'), list('modules', 'Modules', moduleFields, 'kind')], 'pill'),
    list('poles', 'Meaning / Form drawers', [s('name', 'Name'), t('headline', 'Headline'), t('copy', 'Copy'), s('listLabel', 'List label'), t('quoteText', 'Quote'), s('quoteName', 'Quote by')], 'name'),
    list('themes', 'Theme drawers', [s('line', 'Headline'), t('copy', 'Why It Works'), list('answers', 'Memories', [t('why', 'Memory'), s('project', 'Project'), s('by', 'By (name, title)'), { name: 'link', title: 'Project link', type: 'url' }], 'project'), obj('caseStudy', 'Case study', [s('title', 'Title'), s('award', 'Award'), { name: 'awardHref', title: 'Award link', type: 'url' }, t('line', 'Caption'), s('cta', 'Button label'), { name: 'href', title: 'Link (when there is no video)', type: 'url' }, s('credit', 'Credit')])], 'line'),
    obj('takeaways', 'Takeaways', [s('title', 'Title'), t('lead', 'Lead'), list('items', 'Takeaways', [s('headline', 'Headline'), t('line', 'Line')], 'headline')]),
    obj('about', 'About The Webby Awards', [s('heading', 'Heading'), paras('paragraphs', 'Paragraphs'), t('deadline', 'Deadline line'), s('ctaLabel', 'Button label'), { name: 'ctaHref', title: 'Button link', type: 'url' }]),
    obj('credits', 'Credits', [s('heading', 'Heading'), list('groups', 'Groups', [s('label', 'Label'), list('people', 'People', [s('name', 'Name'), s('title', 'Title'), { name: 'url', title: 'LinkedIn', type: 'url' }], 'name', false)], 'label')]),
    obj('labels', 'Small labels', [s('close', 'Close'), s('videoSoon', 'Video coming soon'), s('playVideo', 'Play video'), s('watchVideo', 'Watch video'), s('pauseVideo', 'Pause')]),
  ],
}
```

Note: the test treats a `list` whose `of[0]` is an object; string arrays (`paras`, pop-up list) have `of[0].type` text/string. Also the `themes`/`sections`/`poles` lists show `_key` implicitly — the import sets readable keys (`humour`, `attention`, `meaning`).

In `report.ts`: add `{ name: 'interactiveMap', title: 'Interactive Map', hidden: ({ document }) => document?.template !== 'map' }` to `groups`, `import { mapCopyField } from './mapCopy'`, and append `mapCopyField` to `fields`. In `types.ts`: `import type { MapCopy } from '@/components/map/copy/types'` and `mapCopy?: MapCopy | null` on `Report`.

- [ ] **Step 4: PASS** + suite + `npx tsc --noEmit`. Open `/studio` locally (dev server), open the By Popular Demand doc: the "Interactive Map" tab shows; an Anthem doc does not. Screenshot both.
- [ ] **Step 5: Commit** `feat(sanity): "Interactive Map" tab (mapCopy) for map-template reports`

### Task 4: Wire the page to the CMS copy

**Files:** Modify `src/sanity/queries.ts` (one line), `src/components/map/ReportView.tsx`, `src/components/map/reports/w31/ThemePanel.tsx`, `src/components/map/reports/w31/MemoryField.tsx`; Create `src/components/map/copy/context.tsx`, `src/components/map/copy/imageUrl.ts`

**Interfaces — Consumes:** Tasks 1–3. **Produces:** `MapCopyContext`, `useMapCopy(): MapCopy | null`, `cmsImageUrl(img: CmsImage): string | undefined`.

- [ ] **Step 1: Check today's non-map query results** (baseline for the Review Focus #5): run the current `reportBySlugQuery` for every slug via the public API and save to `/tmp/q-before.json`:

```bash
node --input-type=module -e "import {createClient} from '@sanity/client'; const c=createClient({projectId:'za6m18kc',dataset:'production',apiVersion:'2024-01-01',useCdn:false}); const {reportBySlugQuery:q}=await import('./src/sanity/queries.ts'); const slugs=await c.fetch('*[_type==\"report\"].slug.current'); const out={}; for (const s of slugs) out[s]=await c.fetch(q,{slug:s}); console.log(JSON.stringify(out))" > /tmp/q-before.json
```
(If `.ts` import of queries fails because of `next-sanity`'s `groq`, inline the query string by reading the file and stripping the template tag; note the method in the ledger.)

- [ ] **Step 2: Add the conditional projection** as the last line inside `reportBySlugQuery`'s projection: `template == "map" => { mapCopy }`. Re-run Step 1's command to `/tmp/q-after.json`; `diff` must show changes ONLY under map-template slugs (by-popular-demand), or none at all while `mapCopy` is still empty.
- [ ] **Step 3: Context + image URL**

```tsx
// context.tsx
'use client'
import { createContext, useContext } from 'react'
import type { MapCopy } from './types'
export const MapCopyContext = createContext<MapCopy | null>(null)
export const useMapCopy = () => useContext(MapCopyContext)
```
```ts
// imageUrl.ts — Sanity CDN URL for a headshot (416px = 2× the 104px circle).
import imageUrlBuilder from '@sanity/image-url'
import { projectId, dataset } from '@/sanity/config'
import type { CmsImage } from './types'
const builder = imageUrlBuilder({ projectId, dataset })
export function cmsImageUrl(img: CmsImage): string | undefined {
  return img?.asset?._ref ? builder.image(img).width(416).height(416).fit('crop').url() : undefined
}
```

- [ ] **Step 4: ReportView** — compute once and use everywhere `config.content` was used:

```tsx
const content = useMemo(() => applyMapCopy(config.content, report.mapCopy, cmsImageUrl), [config.content, report.mapCopy])
const cfg = useMemo(() => ({ ...config, content }), [config, content])
```
Replace every `config.` read in the JSX with `cfg.` and wrap the `<main>` children in `<MapCopyContext.Provider value={report.mapCopy ?? null}>`.

- [ ] **Step 5: W31 drawers read the CMS** — in `ThemePanel.tsx`: `const cms = useMapCopy()`; pole branch `const info = applyPoleCopy(poleCopy[pole], cms?.poles?.find((p) => p._key === pole))`; theme branch `const t = base && applyThemeCopy(base, cms?.themes?.find((x) => x._key === base.id))` where `base = summary.themes.find(...)` (keep `ThemeStat` fields by spreading: `{ ...base, ...applyThemeCopy(base, …) }`). In `MemoryField.tsx` the preview card's `peekTheme` goes through the same `applyThemeCopy`. Hooks are called before any early `return`.
- [ ] **Step 6: Verify** — suite, tsc, eslint; dev server: page identical to before (screenshot landing, a section with a quote, Humor drawer, Meaning drawer, credits — compare with the last pushed screenshots). Then a temporary local override test: in the browser console nothing to do; instead run the round-trip test (already green) — the CMS is still empty, so the page must be unchanged.
- [ ] **Step 7: Commit** `feat(map): page reads Interactive Map copy from the CMS (falls back to code); conditional query line`

### Task 5: One-time import script

**Files:** Create `sanity.cli.ts`, `scripts/map-copy-import.ts`

- [ ] **Step 1:** `sanity.cli.ts`:

```ts
import { defineCliConfig } from 'sanity/cli'
// Lets `npx sanity login` / `npx sanity exec` find the project (used by scripts/map-copy-import.ts).
export default defineCliConfig({ api: { projectId: 'za6m18kc', dataset: 'production' } })
```

- [ ] **Step 2:** `scripts/map-copy-import.ts`:

```ts
// One-time: copy W31's text from code into the report's "Interactive Map" tab, as a DRAFT.
// Run as yourself (after `npx sanity login`):
//   npx sanity exec scripts/map-copy-import.ts --with-user-token -- --dry   (prints, writes nothing)
//   npx sanity exec scripts/map-copy-import.ts --with-user-token            (writes the draft)
import { getCliClient } from 'sanity/cli'
import { buildContentCopy } from '../src/components/map/copy/buildContentCopy'
import { content, poleCopy } from '../src/components/map/reports/w31/content'
import { themes } from '../src/components/map/reports/w31/themes'
import { buildThemeCopy, buildPoleCopy } from '../src/components/map/reports/w31/themeCopy'

const SLUG = 'by-popular-demand'
const dry = process.argv.includes('--dry')
const client = getCliClient({ apiVersion: '2024-01-01' })

async function main() {
  const mapCopy = { ...buildContentCopy(content), poles: buildPoleCopy(poleCopy), themes: buildThemeCopy(themes) }
  const docs = await client.fetch(`*[_type == "report" && slug.current == $slug]{ _id }`, { slug: SLUG })
  const publishedId = docs.map((d: { _id: string }) => d._id.replace(/^drafts\./, ''))[0]
  if (!publishedId) throw new Error(`No report with slug ${SLUG}`)
  const draftId = `drafts.${publishedId}`
  console.log(`Report ${publishedId}: ${mapCopy.sections?.length} sections, ${mapCopy.themes.length} themes`)
  if (dry) { console.log(JSON.stringify(mapCopy, null, 2)); return }
  const draft = await client.getDocument(draftId)
  if (!draft) {
    const published = await client.getDocument(publishedId)
    if (!published) throw new Error('Report not found')
    await client.create({ ...published, _id: draftId })
  }
  await client.patch(draftId).set({ mapCopy }).commit()
  console.log(`Wrote mapCopy to ${draftId}. Review it in Studio → By Popular Demand → Interactive Map, then Publish.`)
}
main().catch((e) => { console.error(e.message); process.exit(1) })
```

- [ ] **Step 3:** `npx tsc --noEmit` passes (scripts are in the TS project). Do NOT run the import yet — it needs Jordana's login (runbook step 2).
- [ ] **Step 4: Commit** `chore: Sanity CLI config + one-time Interactive Map copy import (draft)`

### Finish

Final whole-branch review (fresh reviewer, most capable model) over Tasks 1–5, then report to Jordana. The go-live runbook (push → login → dry run → import → review/publish in preview Studio → merge main + PR → status Live) is executed WITH her, step by step, after she says "push to github".
