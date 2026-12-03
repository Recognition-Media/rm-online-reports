import type { CSSProperties, ReactNode } from 'react'
import { colorVar, toBlocks, type AccentMode, type RichBlock, type RichParas, type RichSpan, type RichText } from '../copy/rich'

/**
 * Draws formatted copy from code (marker strings) or the CMS (rich text) the same way.
 * - underline = the report's accent underline (.w31-sec-accent, section color; a picked Color recolors it)
 * - Color without underline = colored text (in headlines: .w31-sec-accent, today's {{ }})
 * - Kicker = bold lead-in paragraph; lists group into one <ul>/<ol>.
 */
type Opts = {
  mode: AccentMode
  /** Set report numbers (57%, 10 hours…) in the Terminal face, as section copy does. */
  numbers?: boolean
  /** Color mode only: color for "Section color" text as an inline color (the opening question's copyAccent) instead of the accent class. */
  accentColor?: string
}

/** Numbers in running copy (57%, 10 hours, 30 seconds) set in the Terminal display face, like the data modules (Nick: more emphasis). */
const NUM = /(\d+(?:\.\d+)?%|\d+ seconds|\d+ hours)/g
function Numbers({ text }: { text: string }) {
  const bits = text.split(NUM)
  if (bits.length === 1) return <>{text}</>
  return <>{bits.map((b, i) => (i % 2 ? <span key={i} className="w31-sec-num">{b}</span> : b))}</>
}

function Span({ s, o }: { s: RichSpan; o: Opts }) {
  const underline = s.marks.includes('underline')
  let node: ReactNode = o.numbers && !underline && !s.color && !s.href ? <Numbers text={s.text} /> : s.text
  if (s.marks.includes('strike')) node = <s>{node}</s>
  if (s.marks.includes('em')) node = <em>{node}</em>
  if (s.marks.includes('strong')) node = <strong>{node}</strong>
  const recolor = s.color && s.color !== 'section' ? ({ ['--sec' as string]: colorVar(s.color) } as CSSProperties) : undefined
  if (underline) node = <span className="w31-sec-accent w31-rich-u" style={recolor}>{node}</span>
  else if (s.color && o.mode === 'color') {
    node = o.accentColor
      ? <span style={{ color: s.color === 'section' ? o.accentColor : colorVar(s.color) }}>{node}</span>
      : <span className="w31-sec-accent" style={recolor}>{node}</span>
  } else if (s.color) node = <span style={{ color: s.color === 'section' ? 'var(--sec)' : colorVar(s.color) }}>{node}</span>
  if (s.href) node = <a href={s.href} target="_blank" rel="noopener noreferrer">{node}</a>
  return <>{node}</>
}

function Spans({ spans, o }: { spans: RichSpan[]; o: Opts }) {
  return <>{spans.map((s, i) => <Span key={i} s={s} o={o} />)}</>
}

/** One line (headline, quote, instruction): the blocks' spans run together. */
export function RichLine({ value, ...o }: { value: RichText | undefined } & Opts) {
  const blocks = toBlocks(value, o.mode)
  if (blocks.length === 1) return <Spans spans={blocks[0].spans} o={o} />
  return <>{blocks.map((b, i) => <span key={i}>{i > 0 && ' '}<Spans spans={b.spans} o={o} /></span>)}</>
}

/** Paragraphs, Kicker paragraphs and lists. `pClass` goes on each normal paragraph. */
export function RichParas({ value, pClass, ...o }: { value: RichParas | RichText | undefined; pClass?: string } & Opts) {
  const blocks = toBlocks(value, o.mode)
  const out: ReactNode[] = []
  for (let i = 0; i < blocks.length; ) {
    const b = blocks[i]
    if (b.list) {
      const start = i
      const items: RichBlock[] = []
      while (i < blocks.length && blocks[i].list === b.list) items.push(blocks[i++])
      const List = b.list === 'number' ? 'ol' : 'ul'
      out.push(<List key={start} className={`w31-rich-list is-${b.list}`}>{items.map((it, j) => <li key={j}><Spans spans={it.spans} o={o} /></li>)}</List>)
      continue
    }
    // A Kicker keeps its box's paragraph class (size, spacing) and adds the bold lead-in style.
    const cls = [pClass, b.style === 'kicker' ? 'is-kicker' : undefined].filter(Boolean).join(' ') || undefined
    out.push(<p key={i} className={cls}><Spans spans={b.spans} o={o} /></p>)
    i++
  }
  return <>{out}</>
}

/** One <li> per paragraph (e.g. a takeaway's points); lists inside are flattened to items too. */
export function RichItems({ value, ...o }: { value: RichParas | RichText | undefined } & Opts) {
  return <>{toBlocks(value, o.mode).map((b, i) => <li key={i}><Spans spans={b.spans} o={o} /></li>)}</>
}
