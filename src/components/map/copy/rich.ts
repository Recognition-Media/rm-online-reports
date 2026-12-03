// Rich text for Interactive Map copy. One internal model (RichBlock[]) that both the code's marker strings
// (**bold**, {{accent}}, [text](url)) and the CMS's rich text (Sanity Portable Text) turn into, so one renderer draws both.
// Kept free of runtime imports so `node --test` can load it.

export type BrandColor = 'section' | 'pink' | 'orange' | 'yellow' | 'watermelon' | 'blue' | 'lightBlue' | 'green' | 'forest'
export type Mark = 'strong' | 'em' | 'underline' | 'strike'
export interface RichSpan { text: string; marks: Mark[]; href?: string; color?: BrandColor }
export interface RichBlock { style: 'normal' | 'kicker'; list?: 'bullet' | 'number'; spans: RichSpan[] }
/** A single formatted line or paragraph: a marker string (code) or rich blocks (CMS). */
export type RichText = string | RichBlock[]
/** Several paragraphs: marker strings and/or blocks (code), or rich blocks (CMS). */
export type RichParas = (string | RichBlock)[]
/** What today's {{accent}} means in a field: colored text (headlines, opening question) or the accent underline (body copy). */
export type AccentMode = 'color' | 'underline'

/** Minimal Portable Text block as stored in Sanity. */
export interface PortableBlock {
  _type: 'block'
  _key: string
  style?: string
  listItem?: string
  level?: number
  markDefs?: { _key: string; _type: string; href?: string; value?: string }[]
  children: { _type: 'span'; _key: string; text: string; marks?: string[] }[]
}

/** The Studio's Color menu, in order. "Section color" = the section's own color (what {{ }} does today). */
export const BRAND_COLORS: { title: string; value: BrandColor }[] = [
  { title: 'Section color', value: 'section' },
  { title: 'Pink', value: 'pink' },
  { title: 'Orange', value: 'orange' },
  { title: 'Yellow', value: 'yellow' },
  { title: 'Watermelon', value: 'watermelon' },
  { title: 'Blue', value: 'blue' },
  { title: 'Light Blue', value: 'lightBlue' },
  { title: 'Green', value: 'green' },
  { title: 'Forest', value: 'forest' },
]

const VARS: Record<BrandColor, string> = {
  section: 'var(--sec)', pink: 'var(--w31-pink)', orange: 'var(--w31-orange)', yellow: 'var(--w31-yellow)', watermelon: 'var(--w31-watermelon)',
  blue: 'var(--w31-blue)', lightBlue: 'var(--w31-blue-light)', green: 'var(--w31-green)', forest: 'var(--w31-forest)',
}
export const colorVar = (c: BrandColor): string => VARS[c]

const DECORATORS: Record<string, Mark> = { strong: 'strong', em: 'em', underline: 'underline', 'strike-through': 'strike' }
const PT_DECORATOR: Record<Mark, string> = { strong: 'strong', em: 'em', underline: 'underline', strike: 'strike-through' }

const same = (a: RichSpan, b: RichSpan) => a.href === b.href && a.color === b.color && a.marks.length === b.marks.length && a.marks.every((m, i) => m === b.marks[i])
function mergeSpans(spans: RichSpan[]): RichSpan[] {
  const out: RichSpan[] = []
  for (const s of spans) {
    if (!s.text) continue
    const last = out[out.length - 1]
    if (last && same(last, s)) last.text += s.text
    else out.push({ ...s, marks: [...s.marks] })
  }
  return out
}

/** One paragraph from a code string with today's markers (same rules as sections/inline.ts splitBold). */
export function richFromString(s: string, mode: AccentMode): RichBlock {
  const spans: RichSpan[] = []
  const re = /\*\*(.+?)\*\*|\{\{(.+?)\}\}|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
  let last = 0
  for (const m of s.matchAll(re)) {
    const at = m.index ?? 0
    if (at > last) spans.push({ text: s.slice(last, at), marks: [] })
    if (m[1] !== undefined) spans.push({ text: m[1], marks: ['strong'] })
    else if (m[2] !== undefined) spans.push(mode === 'color' ? { text: m[2], marks: [], color: 'section' } : { text: m[2], marks: ['underline'] })
    else spans.push({ text: m[3], marks: [], href: m[4] })
    last = at + m[0].length
  }
  if (last < s.length) spans.push({ text: s.slice(last), marks: [] })
  return { style: 'normal', spans: mergeSpans(spans) }
}

/** Normalize a field's value (string, mixed array, or blocks) to blocks for rendering. */
export function toBlocks(v: RichText | RichParas | undefined | null, mode: AccentMode): RichBlock[] {
  if (v === undefined || v === null) return []
  if (typeof v === 'string') return [richFromString(v, mode)]
  return (v as (string | RichBlock)[]).map((x) => (typeof x === 'string' ? richFromString(x, mode) : x))
}

/** Rich blocks from the CMS's Portable Text; blocks with no visible text are dropped ([] = the box is empty). */
export function richFromPortable(pt: PortableBlock[] | undefined | null): RichBlock[] {
  // Anything but an array (e.g. a value saved before a field became rich text) counts as empty.
  if (!Array.isArray(pt)) return []
  const out: RichBlock[] = []
  for (const b of pt) {
    if (b?._type !== 'block' || !Array.isArray(b.children)) continue
    const defs = new Map((b.markDefs ?? []).map((d) => [d._key, d]))
    const spans = b.children.map((c): RichSpan => {
      const span: RichSpan = { text: c.text ?? '', marks: [] }
      for (const m of c.marks ?? []) {
        if (DECORATORS[m]) span.marks.push(DECORATORS[m])
        const d = defs.get(m)
        if (d?._type === 'link' && d.href) span.href = d.href
        if (d?._type === 'color' && d.value && d.value in VARS) span.color = d.value as BrandColor
      }
      return span
    })
    if (!spans.some((s) => s.text.trim())) continue
    const block: RichBlock = { style: b.style === 'kicker' ? 'kicker' : 'normal', spans: mergeSpans(spans) }
    if (b.listItem === 'bullet' || b.listItem === 'number') block.list = b.listItem
    out.push(block)
  }
  return out
}

/** Portable Text for the CMS from rich blocks (the one-time import). */
export function portableFromRich(blocks: RichBlock[], keyPrefix: string): PortableBlock[] {
  return blocks.map((b, i) => {
    const key = `${keyPrefix}b${i}`
    const markDefs: NonNullable<PortableBlock['markDefs']> = []
    const children = b.spans.map((s, j) => {
      const marks = s.marks.map((m) => PT_DECORATOR[m])
      if (s.href) { markDefs.push({ _key: `l${j}`, _type: 'link', href: s.href }); marks.push(`l${j}`) }
      if (s.color) { markDefs.push({ _key: `c${j}`, _type: 'color', value: s.color }); marks.push(`c${j}`) }
      return { _type: 'span' as const, _key: `s${j}`, text: s.text, marks }
    })
    const out: PortableBlock = { _type: 'block', _key: key, style: b.style, markDefs, children }
    if (b.list) { out.listItem = b.list; out.level = 1 }
    return out
  })
}

/** The converters the merge and import code need, passed in (tested modules can't import each other at runtime). */
export interface RichKit {
  fromPortable: (pt: PortableBlock[] | undefined | null) => RichBlock[]
  toPortable: (v: RichText | RichParas | undefined, mode: AccentMode, keyPrefix: string) => PortableBlock[]
}
export const richKit: RichKit = {
  fromPortable: richFromPortable,
  toPortable: (v, mode, keyPrefix) => portableFromRich(toBlocks(v, mode), keyPrefix),
}

/** Touch screens: "Click" → "Tap" (and "click" → "tap") in copy written for desktop. */
export function tapWords<T extends RichText | RichParas>(v: T): T {
  const swap = (s: string) => s.replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap')
  if (typeof v === 'string') return swap(v) as T
  return (v as (string | RichBlock)[]).map((x) => (typeof x === 'string' ? swap(x) : { ...x, spans: x.spans.map((s) => ({ ...s, text: swap(s.text) })) })) as T
}
