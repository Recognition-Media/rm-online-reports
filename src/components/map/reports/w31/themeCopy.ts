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
