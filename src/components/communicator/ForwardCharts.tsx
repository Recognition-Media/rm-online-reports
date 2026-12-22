'use client'

// Section 5 ("Looking Forward") charts. This section sits on white, so these
// are drawn dark-on-light, with the same campaign accent colours. Each chart
// has its own shape so the section doesn't read as a row of bar charts:
// planning = timeline, confidence = meter, expected use = slider,
// agree / disagree = dot rows. Percentages only, never juror counts.

import { motion } from 'framer-motion'
import type { Count } from './surveyTypes'
import { percents, pct } from './surveyTypes'

const ORANGE = '#FAA73E'
const RED = '#E9494D'
const PINK = '#BD3460'
const MAGENTA = '#902666'
const SCALE = [ORANGE, '#F2773F', RED, PINK, MAGENTA]

const inView = { initial: { opacity: 0, scale: 0.4 }, whileInView: { opacity: 1, scale: 1 }, viewport: { once: true, margin: '-40px' } }

/** Planning horizon as a timeline: one stop per answer, the circle sized by its share. */
export function PlanningTimeline({ items }: { items: Count[] }) {
  const p = percents(items.map((i) => i.count))
  const max = Math.max(...p, 1)
  return (
    <div className="relative pt-2">
      <div className="absolute left-[10%] right-[10%] top-[70px] h-1 rounded-full bg-gradient-to-r from-[#FAA73E] via-[#E9494D] to-[#902666]" />
      <ol className="relative m-0 grid list-none grid-cols-5 p-0">
        {items.map((it, i) => {
          // Circle size follows the share, capped by screen width so circles never overlap on phones.
          const d = `calc(22px + ${(p[i] / max).toFixed(3)} * min(74px, 10vw))`
          return (
            <li key={it.label} className="flex flex-col items-center text-center">
              <span className="flex h-[140px] items-center justify-center">
                <motion.span
                  {...inView}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="comm-display flex items-center justify-center rounded-full text-[10px] text-white shadow-[0_0_0_3px_#fff] md:text-[15px]"
                  style={{ width: d, height: d, background: SCALE[i] }}
                >
                  {p[i]}%
                </motion.span>
              </span>
              <span className="mt-1 max-w-[7rem] text-[12px] leading-tight text-black/75 md:text-[13px]">{it.label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Confidence (1–5) as a half-circle meter: five segments, each labelled with its share. */
export function ConfidenceMeter({ items, ends }: { items: Count[]; ends: [string, string] }) {
  const p = percents(items.map((i) => i.count))
  const max = Math.max(...p, 1)
  const cx = 180, cy = 186, r0 = 66
  const seg = (i: number) => {
    const a0 = Math.PI - (i * Math.PI) / 5 - 0.03
    const a1 = Math.PI - ((i + 1) * Math.PI) / 5 + 0.03
    const r1 = r0 + 28 + (p[i] / max) * 56
    const pt = (r: number, a: number) => `${cx + r * Math.cos(a)},${cy - r * Math.sin(a)}`
    const mid = (a0 + a1) / 2
    return {
      d: `M${pt(r0, a0)} A${r0},${r0} 0 0 1 ${pt(r0, a1)} L${pt(r1, a1)} A${r1},${r1} 0 0 0 ${pt(r1, a0)} Z`,
      lx: cx + (r1 + 16) * Math.cos(mid),
      ly: cy - (r1 + 16) * Math.sin(mid) + 5,
      nx: cx + (r0 - 14) * Math.cos(mid),
      ny: cy - (r0 - 14) * Math.sin(mid) + 5,
    }
  }
  return (
    // whileInView sits on the wrapper div: Safari on iPhone never reports SVG
    // shapes entering the screen, so watching each slice left them invisible.
    <motion.div initial="hidden" whileInView="shown" viewport={{ once: true }}>
      <svg viewBox="0 0 360 204" className="mx-auto h-auto w-full max-w-[420px]" role="img" aria-label={items.map((it, i) => `${it.label}: ${p[i]}%`).join(', ')}>
        {items.map((it, i) => {
          const s = seg(i)
          return (
            <g key={it.label}>
              <motion.path d={s.d} fill={SCALE[i]} variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }} transition={{ duration: 0.4, delay: i * 0.1 }} />
              <text x={s.lx} y={s.ly} textAnchor="middle" fontSize="14" fontWeight="700" fill="#000">{p[i]}%</text>
              <text x={s.nx} y={s.ny} textAnchor="middle" fontSize="11" fill="rgba(0,0,0,0.55)">{it.label}</text>
            </g>
          )
        })}
      </svg>
      <div className="mt-1 flex justify-between text-[11px] uppercase tracking-[0.12em] text-black/60">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </motion.div>
  )
}

/** Expected use as a slider track from "Much less" to "Much more", a marker per answer sized by share. */
export function ExpectedUseSlider({ items }: { items: Count[] }) {
  const p = percents(items.map((i) => i.count))
  const max = Math.max(...p, 1)
  return (
    <div className="pt-2">
      <div className="relative mx-[8%] h-[120px]">
        <div className="absolute inset-x-0 top-[78px] h-3 rounded-full bg-gradient-to-r from-black/10 via-[#FAA73E] to-[#902666]" />
        {items.map((it, i) => {
          const left = (i / (items.length - 1)) * 100
          const h = 14 + (p[i] / max) * 46
          return (
            <motion.div
              key={it.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="absolute flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${left}%`, bottom: 26 }}
            >
              <span className="comm-display mb-1 text-[14px] text-black md:text-[16px]">{p[i]}%</span>
              <span className="w-5 rounded-full border-[3px] border-white shadow-md md:w-6" style={{ height: h, background: SCALE[i] }} />
            </motion.div>
          )
        })}
      </div>
      <div className="mt-1 grid grid-cols-5 text-center text-[12px] leading-tight text-black/75 md:text-[13px]">
        {items.map((it) => <span key={it.label}>{it.label}</span>)}
      </div>
    </div>
  )
}

/** Horizontal bars on white. Percent of the answers shown. */
export function LightBars({ items, color = RED }: { items: Count[]; color?: string }) {
  const p = percents(items.map((i) => i.count))
  const max = Math.max(...p, 1)
  return (
    <ul className="m-0 list-none space-y-3 p-0">
      {items.map((it, k) => (
        <li key={it.label} className="grid grid-cols-[minmax(0,9rem)_1fr_3rem] items-center gap-3 text-[14px] md:grid-cols-[minmax(0,13rem)_1fr_3.5rem]">
          <span className="leading-tight text-black/80">{it.label}</span>
          <span className="relative h-3 overflow-hidden rounded-full bg-black/[0.07]">
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: k * 0.05 }}
              className="absolute inset-y-0 left-0 origin-left rounded-full"
              style={{ width: `${(p[k] / max) * 100}%`, background: color }}
            />
          </span>
          <span className="comm-display text-right text-[15px] text-black">{p[k]}%</span>
        </li>
      ))}
    </ul>
  )
}

/** Skills ranked top 3, full width: stacked 1st / 2nd / 3rd mentions, as % of all Jurors. */
export function SkillsChart({ skills, respondents }: { skills: { label: string; first: number; second: number; third: number }[]; respondents: number }) {
  const rows = [...skills].sort((a, b) => b.first + b.second + b.third - (a.first + a.second + a.third))
  const colors = [MAGENTA, RED, ORANGE]
  const max = Math.max(...rows.map((r) => pct(r.first + r.second + r.third, respondents)), 1)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 text-[12px] text-black/70">
        {['Ranked 1st', 'Ranked 2nd', 'Ranked 3rd'].map((l, i) => (
          <span key={l} className="inline-flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: colors[i] }} />
            {l}
          </span>
        ))}
      </div>
      {rows.map((r, k) => {
        const parts = [r.first, r.second, r.third].map((c) => pct(c, respondents))
        const total = pct(r.first + r.second + r.third, respondents)
        return (
          <div key={r.label} className="grid grid-cols-[minmax(0,8.5rem)_1fr_3.5rem] items-center gap-3 text-[14px] md:grid-cols-[minmax(0,15rem)_1fr_4rem] md:text-[15px]">
            <span className="leading-tight text-black/85">{r.label}</span>
            <span className="flex h-6 overflow-hidden rounded-full bg-black/[0.06]">
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: k * 0.05 }}
                className="flex h-full origin-left"
                style={{ width: `${(total / max) * 100}%` }}
              >
                {parts.map((v, i) => (
                  <span key={i} className="h-full" style={{ flexGrow: v, background: colors[i] }} title={`${['1st', '2nd', '3rd'][i]}: ${v}%`} />
                ))}
              </motion.span>
            </span>
            <span className="comm-display text-right text-[16px] text-black">{total}%</span>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Agree or Disagree: one row per statement, Disagree on the left, Neutral in
 * the middle, Agree on the right. "Somewhat" answers are grouped with their
 * side. Each dot is 5% of answers (not one dot per person).
 */
export function AgreeDots({ statements }: { statements: { label: string; counts: number[] }[] }) {
  const DOT = 5
  return (
    <div>
      <div className="mb-5 grid grid-cols-[1fr_4.5rem_1fr] border-b border-black/10 pb-3 text-[11px] uppercase tracking-[0.14em] text-black/60 md:grid-cols-[1fr_6.5rem_1fr] md:text-[12px]">
        <span>← Disagree</span>
        <span className="text-center">Neutral</span>
        <span className="text-right">Agree →</span>
      </div>
      <ul className="m-0 list-none space-y-7 p-0">
        {statements.map((s, k) => {
          const [disagree, neutral, agree] = percents([s.counts[0] + s.counts[1], s.counts[2], s.counts[3] + s.counts[4]])
          const dots = (v: number, color: string, alignRight: boolean) => (
            <span className={`flex flex-wrap gap-1 md:gap-1.5 ${alignRight ? 'flex-row-reverse' : ''}`}>
              {Array.from({ length: Math.round(v / DOT) }, (_, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: k * 0.05 + i * 0.02 }}
                  className="h-2.5 w-2.5 rounded-full md:h-3.5 md:w-3.5"
                  style={{ background: color }}
                />
              ))}
            </span>
          )
          return (
            <li key={s.label}>
              <p className="comm-display m-0 mb-2 text-[15px] leading-snug text-black md:text-center md:text-[17px]">“{s.label}”</p>
              <div className="grid grid-cols-[1fr_4.5rem_1fr] items-center gap-2 md:grid-cols-[1fr_6.5rem_1fr]">
                <span className="flex items-center justify-end gap-2">
                  <span className="comm-display shrink-0 text-[14px] text-[#902666] md:text-[16px]">{disagree}%</span>
                  {dots(disagree, MAGENTA, true)}
                </span>
                <span className="relative flex items-center justify-center">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-black/15" />
                  <span className="relative rounded-full bg-black/[0.07] px-2 py-0.5 text-[12px] text-black/70 md:text-[13px]">{neutral}%</span>
                </span>
                <span className="flex items-center gap-2">
                  {dots(agree, ORANGE, false)}
                  <span className="comm-display shrink-0 text-[14px] text-[#D9781A] md:text-[16px]">{agree}%</span>
                </span>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-black/65">
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: MAGENTA }} />Disagree or somewhat disagree</span>
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: ORANGE }} />Agree or somewhat agree</span>
        <span>Each dot = {DOT}% of Jurors</span>
      </div>
    </div>
  )
}
