import type { MapContent, SectionModule, Quote, StatModule, QuoteModule, VideoModule } from '../types'
import type { MapCopy, ModuleCopy, QuoteCopy, CmsImage } from './types'
import type { PortableBlock, RichBlock, RichKit } from './rich'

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
/** CMS rich text (with visible text) wins, else the code value. */
export function rich<T>(kit: RichKit, cms: PortableBlock[] | undefined | null, code: T): RichBlock[] | T {
  const blocks = kit.fromPortable(cms)
  return blocks.length ? blocks : code
}
/** Same for an optional field: the key stays absent when neither side has a value. */
function richOpt<K extends string, T>(kit: RichKit, key: K, cms: PortableBlock[] | undefined | null, code: T | undefined): Partial<Record<K, RichBlock[] | T>> {
  const v = rich(kit, cms, code)
  return v === undefined ? {} : ({ [key]: v } as Record<K, RichBlock[] | T>)
}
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

/** Same labels buildContentCopy writes as `kind`. CMS module copy is matched by position, so a kind mismatch means the
 *  code's modules moved since the import: keep the code text rather than pour copy into the wrong module. */
const KIND: Record<string, string> = { copy: 'Copy', quote: 'Quote', video: 'Video interview', pair: 'Quote + video', case: 'Case study' }
const kindOf = (mod: SectionModule) => (mod.type === 'stat' ? `Stat · ${mod.variant}` : KIND[mod.type])

function mergeModule(mod: SectionModule, m: ModuleCopy, imageUrl: ImageUrl, kit: RichKit): SectionModule {
  if (m.kind && m.kind !== kindOf(mod)) return mod
  switch (mod.type) {
    case 'copy':
      return { ...mod, paragraphs: rich(kit, m.body, mod.paragraphs) }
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
      return { ...mod, items: byKey(mod.items as SectionModule[], m.items, (_, i) => k(i), (it, c) => mergeModule(it, c, imageUrl, kit)) as [QuoteModule, QuoteModule | VideoModule] }
    case 'case':
      return { ...mod, title: str(m.title, mod.title), line: str(m.line, mod.line) }
  }
}

/** Lay CMS text over the report's code content. Never touches numbers, colors, ids or media (the CMS has no fields for them). */
export function applyMapCopy(content: MapContent, cms: MapCopy | undefined | null, imageUrl: ImageUrl, kit: RichKit): MapContent {
  if (!cms) return content
  const { landing: l, gate: g, question: q, method: me, framing: f, sections, takeaways: t, about: a, credits: cr, labels: lb } = cms
  const c = content
  const out: MapContent = {
    ...c,
    landing: { ...c.landing, headline: paras(l?.headline, c.landing.headline), subtitle: str(l?.subtitle, c.landing.subtitle), cta: str(l?.cta, c.landing.cta), nav: byKey(c.landing.nav, l?.navLabels, (_, i) => k(i), (n, m) => ({ ...n, label: str(m.label, n.label) })) },
    tickerLabel: str(l?.tickerLabel, c.tickerLabel),
    ticker: byKey(c.ticker, l?.ticker, (_, i) => k(i), (it, m) => ({ ...it, text: str(m.text, it.text) })),
    gate: { ...c.gate, title: str(g?.title, c.gate.title), subhead: str(g?.subhead, c.gate.subhead), submit: str(g?.submit, c.gate.submit), ...opt('keepReading', g?.keepReading, c.gate.keepReading) },
    intro: {
      question: {
        ...c.intro.question,
        lines: byKey(c.intro.question.lines, q?.lines, (_, i) => k(i), (ln, m) => {
          const text = str(m.text, ln.text)
          const { accent, ...rest } = ln
          // The colored word must appear in the line (else Question would splice it in); drop the color when it doesn't.
          const word = accent ? str(m.accentWord, accent.word) : ''
          return { ...rest, text, ...(accent && text.includes(word) ? { accent: { ...accent, word } } : {}) }
        }),
        ...opt('subhead', q?.subhead, c.intro.question.subhead),
        ...(c.intro.question.copy ? { copy: rich(kit, q?.copy, c.intro.question.copy) } : {}),
      },
      method: {
        ...c.intro.method,
        headline: { lines: paras(me?.headlineLines, c.intro.method.headline.lines), open: str(me?.open, c.intro.method.headline.open), circled: str(me?.circled, c.intro.method.headline.circled) },
        intro: rich(kit, me?.intro, c.intro.method.intro),
        outro: rich(kit, me?.outro, c.intro.method.outro),
        stats: byKey(c.intro.method.stats, me?.stats, (_, i) => k(i), (s, m) => ({ ...s, value: str(m.value, s.value), label: str(m.label, s.label), ...opt('detail', m.detail, s.detail), ...(s.list ? { list: paras(m.list, s.list) } : {}) })),
        ...(c.intro.method.memories ? { memories: byKey(c.intro.method.memories, me?.memories, (_, i) => k(i), (mm, m) => ({ ...mm, caption: str(m.caption, mm.caption), alt: str(m.alt, mm.alt) })) } : {}),
      },
      framing: {
        ...c.intro.framing,
        headline: str(f?.headline, c.intro.framing.headline),
        explainer: rich(kit, f?.explainer, c.intro.framing.explainer),
        explore: byKey(c.intro.framing.explore, f?.explore, (_, i) => k(i), (e, m) => ({ ...e, ...opt('label', m.label, e.label), text: rich(kit, m.text, e.text), ...opt('short', m.short, e.short) })),
        pill: str(f?.pill, c.intro.framing.pill),
      },
    },
    labels: { ...c.labels, close: str(lb?.close, c.labels.close), videoSoon: str(lb?.videoSoon, c.labels.videoSoon), playVideo: str(lb?.playVideo, c.labels.playVideo), watchVideo: str(lb?.watchVideo, c.labels.watchVideo), pauseVideo: str(lb?.pauseVideo, c.labels.pauseVideo) },
  }
  if (c.sections) out.sections = byKey(c.sections, sections, (s) => s.id, (s, m) => ({ ...s, pill: str(m.pill, s.pill), headline: rich(kit, m.headline, s.headline), modules: byKey(s.modules, m.modules, (_, i) => k(i), (mod, mc) => mergeModule(mod, mc, imageUrl, kit)) }))
  if (c.takeaways) out.takeaways = { ...c.takeaways, title: str(t?.title, c.takeaways.title), ...opt('lead', t?.lead, c.takeaways.lead), items: byKey(c.takeaways.items, t?.items, (_, i) => k(i), (it, m) => ({ ...it, headline: str(m.headline, it.headline), ...opt('line', m.line, it.line), ...(it.points ? { points: rich(kit, m.points, it.points) } : {}) })) }
  if (c.about) out.about = { ...c.about, heading: str(a?.heading, c.about.heading), paragraphs: rich(kit, a?.paragraphs, c.about.paragraphs), ...richOpt(kit, 'deadline', a?.deadline, c.about.deadline), cta: { label: str(a?.ctaLabel, c.about.cta.label), href: str(a?.ctaHref, c.about.cta.href) } }
  if (c.credits) out.credits = {
    heading: str(cr?.heading, c.credits.heading),
    groups: byKey(c.credits.groups, cr?.groups, (_, i) => k(i), (gr, m) => {
      const people = (m.people ?? []).filter((p) => p.name && p.name.trim())
      return { label: str(m.label, gr.label), people: people.length ? people.map((p) => ({ name: p.name as string, title: p.title ?? '', ...(p.url && p.url.trim() ? { url: p.url } : {}) })) : gr.people }
    }),
  }
  return out
}
