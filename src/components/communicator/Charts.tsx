'use client'

// Every chart in "Human or Tech". The human ↔ tool scale is drawn with the
// campaign's own "Prove It." gradient: orange = fully human, deep magenta =
// fully tool-assisted, so the same colours mean the same thing everywhere.

import { useId } from 'react'
import { motion } from 'framer-motion'
import type { Count, Stage } from './surveyTypes'
import { percents, pct, sum } from './surveyTypes'

export const SCALE_COLORS = ['#FAA73E', '#F2773F', '#E9494D', '#BD3460', '#902666']
const MUTED = 'rgba(255,255,255,0.55)'

const grow = { initial: { scaleX: 0 }, whileInView: { scaleX: 1 }, viewport: { once: true, margin: '-40px' } }

/** One bar per answer, longest first if `sort`. Percent of `base` (defaults to the item total). */
export function BarList({ items, base, color = '#FAA73E', sort = false }: { items: Count[]; base?: number; color?: string; sort?: boolean }) {
  const total = base ?? sum(items.map((i) => i.count))
  const list = sort ? [...items].sort((a, b) => b.count - a.count) : items
  const shares = base ? list.map((i) => pct(i.count, total)) : percents(list.map((i) => i.count))
  const max = Math.max(...shares, 1)
  return (
    <ul className="m-0 list-none space-y-3 p-0">
      {list.map((item, k) => (
        <li key={item.label} className="grid grid-cols-[minmax(0,11rem)_1fr_3rem] items-center gap-3 text-[14px] md:grid-cols-[minmax(0,15rem)_1fr_3.5rem]">
          <span className="leading-tight text-white/85">{item.label}</span>
          <span className="relative h-3 overflow-hidden rounded-full bg-white/10">
            <motion.span
              {...grow}
              transition={{ duration: 0.8, delay: k * 0.05, ease: 'easeOut' }}
              className="absolute inset-y-0 left-0 origin-left rounded-full"
              style={{ width: `${(shares[k] / max) * 100}%`, background: color }}
            />
          </span>
          <span className="comm-display text-right text-[15px] text-white">{shares[k]}%</span>
        </li>
      ))}
    </ul>
  )
}

/** Legend for the Fully human → Fully tool-assisted scale. */
export function ScaleLegend({ labels }: { labels: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-white/70">
      {labels.map((l, i) => (
        <span key={l} className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: SCALE_COLORS[i] }} />
          {l}
        </span>
      ))}
    </div>
  )
}

/**
 * One 100% bar per stage on the human ↔ tool scale. "Not part of my work"
 * answers are left out; each bar shows how many Jurors it is based on.
 */
export function StageBars({ stages, labels }: { stages: Stage[]; labels: string[] }) {
  return (
    <div className="space-y-5">
      <div className="flex justify-between text-[11px] uppercase tracking-[0.18em] text-white/60">
        <span>← Human</span>
        <span>Tool-assisted →</span>
      </div>
      {stages.map((s) => {
        const n = sum(s.counts)
        const p = percents(s.counts)
        const human = p[0] + p[1]
        const tool = p[3] + p[4]
        return (
          <div key={s.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-[14px] text-white">{s.label}</span>
              <span className="shrink-0 text-[11px] text-white/50">{n} Jurors</span>
            </div>
            <div className="flex h-7 overflow-hidden rounded-md" role="img" aria-label={`${s.label}: ${labels.map((l, i) => `${l} ${p[i]}%`).join(', ')}`}>
              {p.map((v, i) =>
                v > 0 ? (
                  <motion.div
                    key={i}
                    {...grow}
                    transition={{ duration: 0.6, delay: i * 0.06 }}
                    className="flex origin-left items-center justify-center text-[11px] font-semibold text-black/80"
                    style={{ width: `${v}%`, background: SCALE_COLORS[i] }}
                    title={`${labels[i]}: ${v}%`}
                  >
                    {v >= 9 ? `${v}%` : ''}
                  </motion.div>
                ) : null,
              )}
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-white/55">
              <span>{human}% human-led</span>
              <span>{tool}% tool-assisted</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export type Series = { id: string; name: string; color: string; values: number[] }

/**
 * Line chart over Never → Always. `values` are percentages. Series not in
 * `visible` are hidden; the chart's scale stays fixed so switching media types
 * doesn't make lines jump.
 */
export function FrequencyLines({ series, labels, visible, yLabel }: { series: Series[]; labels: string[]; visible: Set<string>; yLabel: string }) {
  const W = 640, H = 360, L = 48, R = 36, T = 24, B = 44
  const max = Math.max(40, Math.ceil(Math.max(...series.flatMap((s) => s.values)) / 10) * 10)
  const x = (i: number) => L + (i * (W - L - R)) / (labels.length - 1)
  const y = (v: number) => T + (1 - v / max) * (H - T - B)
  const ticks = Array.from({ length: max / 10 + 1 }, (_, i) => i * 10)
  const shown = series.filter((s) => visible.has(s.id))
  const single = shown.length === 1
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${yLabel}, by answer from Never to Always`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
          <text x={L - 10} y={y(t) + 4} textAnchor="end" fontSize="11" fill={MUTED}>{t}%</text>
        </g>
      ))}
      {labels.map((l, i) => (
        <text key={l} x={x(i)} y={H - 16} textAnchor="middle" fontSize="12" fill="rgba(255,255,255,0.8)">{l}</text>
      ))}
      {shown.map((s) => (
        <g key={s.id}>
          <motion.polyline
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            fill="none"
            stroke={s.color}
            strokeWidth={single ? 2.5 : 1.25}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {s.values.map((v, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(v)} r={single ? 4.5 : 2.5} fill={s.color}>
                <title>{`${s.name}, ${labels[i]}: ${v}%`}</title>
              </circle>
              {single && (
                <text x={x(i)} y={y(v) - 14} textAnchor="middle" fontSize="14" fontWeight="600" fill="#fff">{v}%</text>
              )}
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

/** Vertical columns, one per answer (used for single-question distributions). */
export function Columns({ items, color = '#FAA73E', ends }: { items: Count[]; color?: string; ends?: [string, string] }) {
  const p = percents(items.map((i) => i.count))
  const max = Math.max(...p, 1)
  return (
    <div>
      <div className="flex h-48 items-end gap-2 md:gap-3">
        {items.map((it, i) => (
          <div key={it.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="comm-display text-[15px] text-white">{p[i]}%</span>
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.06 }}
              className="w-full origin-bottom rounded-t-md"
              style={{ height: `${(p[i] / max) * 100}%`, minHeight: p[i] ? 4 : 0, background: color }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 md:gap-3">
        {items.map((it) => (
          <span key={it.label} className="flex-1 text-center text-[12px] leading-tight text-white/75">{it.label}</span>
        ))}
      </div>
      {ends && (
        <div className="mt-2 flex justify-between text-[11px] uppercase tracking-[0.14em] text-white/50">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
    </div>
  )
}

/** Skills ranked top 3: stacked 1st / 2nd / 3rd mentions, as % of all Jurors. */
export function RankedSkills({ skills, respondents }: { skills: { label: string; first: number; second: number; third: number }[]; respondents: number }) {
  const rows = [...skills].sort((a, b) => b.first + b.second + b.third - (a.first + a.second + a.third))
  const colors = ['#E2FF23', '#FAA73E', '#E9494D']
  const max = Math.max(...rows.map((r) => pct(r.first + r.second + r.third, respondents)), 1)
  return (
    <div className="space-y-4">
      <div className="flex gap-4 text-[12px] text-white/70">
        {['Ranked 1st', 'Ranked 2nd', 'Ranked 3rd'].map((l, i) => (
          <span key={l} className="inline-flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: colors[i] }} />
            {l}
          </span>
        ))}
      </div>
      {rows.map((r) => {
        const parts = [r.first, r.second, r.third].map((c) => pct(c, respondents))
        const total = pct(r.first + r.second + r.third, respondents)
        return (
          <div key={r.label} className="grid grid-cols-[minmax(0,10rem)_1fr_3.5rem] items-center gap-3 text-[14px] md:grid-cols-[minmax(0,14rem)_1fr_4rem]">
            <span className="leading-tight text-white/85">{r.label}</span>
            <span className="flex h-4 overflow-hidden rounded-full bg-white/10">
              <span className="flex h-full" style={{ width: `${(total / max) * 100}%` }}>
                {parts.map((v, i) => (
                  <span key={i} className="h-full" style={{ flexGrow: v, background: colors[i] }} title={`${['1st', '2nd', '3rd'][i]}: ${v}%`} />
                ))}
              </span>
            </span>
            <span className="comm-display text-right text-[15px] text-white">{total}%</span>
          </div>
        )
      })}
      <p className="text-[12px] text-white/50">% of all Jurors who ranked the skill in their top 3</p>
    </div>
  )
}

/** Diverging agree / disagree bars, centred on Neutral. */
export function AgreeBars({ statements, labels }: { statements: { label: string; counts: number[] }[]; labels: string[] }) {
  const colors = ['#902666', '#BD3460', 'rgba(255,255,255,0.25)', '#F2773F', '#FAA73E']
  const id = useId()
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-white/70">
        {labels.map((l, i) => (
          <span key={`${id}-${l}`} className="inline-flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: colors[i] }} />
            {l}
          </span>
        ))}
      </div>
      {statements.map((s) => {
        const p = percents(s.counts)
        const agree = p[3] + p[4]
        const disagree = p[0] + p[1]
        const left = disagree + p[2] / 2
        return (
          <div key={s.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-[15px] text-white">“{s.label}”</span>
              <span className="comm-display shrink-0 text-[15px] text-[#FAA73E]">{agree}% agree</span>
            </div>
            <div className="relative h-6">
              <div className="absolute inset-y-0 left-1/2 w-px bg-white/40" />
              <div className="absolute inset-y-0 flex overflow-hidden rounded-md" style={{ left: `${50 - left / 2}%`, width: '50%' }}>
                {p.map((v, i) => (
                  <span key={i} className="h-full" style={{ width: `${v}%`, background: colors[i] }} title={`${labels[i]}: ${v}%`} />
                ))}
              </div>
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-white/55">
              <span>{disagree}% disagree</span>
              <span>{p[2]}% neutral</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
