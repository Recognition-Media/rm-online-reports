import type { MapContent, SectionModule } from '../types'
import type { MapCopy, ModuleCopy } from './types'
import type { RichKit } from './rich'

const k = (i: number) => `k${i}`
const KIND: Record<string, string> = { copy: 'Copy', quote: 'Quote', video: 'Video interview', pair: 'Quote + video', case: 'Case study' }

function buildModule(m: SectionModule, i: number, kit: RichKit): ModuleCopy {
  const base: ModuleCopy = { _key: k(i), kind: m.type === 'stat' ? `Stat · ${m.variant}` : KIND[m.type] }
  switch (m.type) {
    case 'copy': return { ...base, body: kit.toPortable(m.paragraphs, 'underline', 'p') }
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
    case 'pair': return { ...base, items: m.items.map((it, j) => buildModule(it, j, kit)) }
    case 'case': return { ...base, title: m.title, line: m.line }
  }
}

/** Today's code text as a `mapCopy` payload (the one-time import). Drawers (poles/themes) are added by the report. */
export function buildContentCopy(c: MapContent, kit: RichKit): Omit<MapCopy, 'themes' | 'poles'> {
  return {
    landing: { headline: c.landing.headline, subtitle: c.landing.subtitle, cta: c.landing.cta, navLabels: c.landing.nav.map((n, i) => ({ _key: k(i), label: n.label })), tickerLabel: c.tickerLabel, ticker: c.ticker.map((t, i) => ({ _key: k(i), text: t.text })) },
    gate: { title: c.gate.title, subhead: c.gate.subhead, submit: c.gate.submit, ...(c.gate.keepReading ? { keepReading: c.gate.keepReading } : {}) },
    question: { lines: c.intro.question.lines.map((l, i) => ({ _key: k(i), text: l.text, ...(l.accent ? { accentWord: l.accent.word } : {}) })), ...(c.intro.question.subhead ? { subhead: c.intro.question.subhead } : {}), ...(c.intro.question.copy ? { copy: kit.toPortable(c.intro.question.copy, 'color', 'p') } : {}) },
    method: {
      headlineLines: c.intro.method.headline.lines, open: c.intro.method.headline.open, circled: c.intro.method.headline.circled,
      intro: kit.toPortable(c.intro.method.intro, 'underline', 'p'), outro: kit.toPortable(c.intro.method.outro, 'underline', 'p'),
      stats: c.intro.method.stats.map((s, i) => ({ _key: k(i), value: s.value, label: s.label, ...(s.detail ? { detail: s.detail } : {}), ...(s.list ? { list: s.list } : {}) })),
      ...(c.intro.method.memories ? { memories: c.intro.method.memories.map((m, i) => ({ _key: k(i), caption: m.caption, alt: m.alt })) } : {}),
    },
    framing: { headline: c.intro.framing.headline, explainer: kit.toPortable(c.intro.framing.explainer, 'underline', 'p'), explore: c.intro.framing.explore.map((e, i) => ({ _key: k(i), ...(e.label ? { label: e.label } : {}), text: kit.toPortable(e.text, 'underline', 'p'), ...(e.short ? { short: e.short } : {}) })), pill: c.intro.framing.pill },
    ...(c.sections ? { sections: c.sections.map((s) => ({ _key: s.id, pill: s.pill, headline: kit.toPortable(s.headline, 'color', 'h'), modules: s.modules.map((m, i) => buildModule(m, i, kit)) })) } : {}),
    ...(c.takeaways ? { takeaways: { title: c.takeaways.title, ...(c.takeaways.lead ? { lead: c.takeaways.lead } : {}), items: c.takeaways.items.map((t, i) => ({ _key: k(i), headline: t.headline, ...(t.line ? { line: t.line } : {}), ...(t.points ? { points: kit.toPortable(t.points, 'underline', 'p') } : {}) })) } } : {}),
    ...(c.about ? { about: { heading: c.about.heading, paragraphs: kit.toPortable(c.about.paragraphs, 'underline', 'p'), ...(c.about.deadline ? { deadline: kit.toPortable(c.about.deadline, 'underline', 'd') } : {}), ctaLabel: c.about.cta.label, ctaHref: c.about.cta.href } } : {}),
    ...(c.credits ? { credits: { heading: c.credits.heading, groups: c.credits.groups.map((g, i) => ({ _key: k(i), label: g.label, people: g.people.map((p, j) => ({ _key: k(j), name: p.name, title: p.title, ...(p.url ? { url: p.url } : {}) })) })) } } : {}),
    labels: { close: c.labels.close, videoSoon: c.labels.videoSoon, playVideo: c.labels.playVideo, watchVideo: c.labels.watchVideo, pauseVideo: c.labels.pauseVideo },
  }
}
