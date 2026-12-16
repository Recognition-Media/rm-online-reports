'use client'

import { useRef } from 'react'
import { PortableText } from '@portabletext/react'
import { AnimatedBg } from './AnimatedBg'
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  type MotionValue,
} from 'framer-motion'
import type { HeroStat } from '@/sanity/types'

/* ------------------------------------------------------------------ */
/*  Defaults                                                          */
/* ------------------------------------------------------------------ */

// Per-position colors for the stat blocks. No built-in numbers or labels: they come from the CMS (By the Numbers).
const STAT_STYLE: { color: string; description: string }[] = [
  { color: '#8C001C', description: '' },
  { color: '#066DBA', description: '' },
  { color: '#21261A', description: '' },
  { color: '#8C001C', description: '' },
]
type StatData = HeroStat & { suffix?: string; color: string; description: string }

/* ------------------------------------------------------------------ */
/*  Animated counter                                                  */
/* ------------------------------------------------------------------ */

function CountUpNumber({
  value,
  suffix,
  color,
  progress,
}: {
  value: string
  suffix?: string
  color: string
  progress: MotionValue<number>
}) {
  const num = parseFloat(value.replace(/,/g, ''))
  const count = useTransform(progress, [0.15, 0.5], [0, num])
  const display = useTransform(count, (v) =>
    num >= 1000
      ? Math.round(v).toLocaleString('en-US')
      : Math.round(v).toString()
  )

  return (
    <span
      style={{
        fontSize: 'clamp(36px, 8vw, 88px)',
        fontWeight: 400,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        color,
      }}
    >
      <motion.span>{display}</motion.span>
      {suffix ?? ''}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Cause strip (replaces the Webby 1996 → 2026 year strip)           */
/* ------------------------------------------------------------------ */

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Anthem's seven causes, in the brief's order. Each icon is a stencil (CSS mask) so it can be recolored.
const CAUSES: { file: string; name: string }[] = [
  { file: 'diversity', name: 'Belonging & Inclusion' },
  { file: 'education', name: 'Education, Art & Culture' },
  { file: 'health', name: 'Health' },
  { file: 'humanrights', name: 'Human & Civil Rights' },
  { file: 'humanitarian', name: 'Humanitarian Action & Services' },
  { file: 'sustainability', name: 'Sustainability, Environment & Climate' },
  { file: 'technology', name: 'Technology' },
]

/** One cause icon: muted until the scroll reaches its turn, then it lights up in Anthem red. */
function CauseIcon({ cause, index, progress }: { cause: (typeof CAUSES)[number]; index: number; progress: MotionValue<number> }) {
  // The seven icons light up one after another across the same stretch of scroll as the numbers count up.
  const start = 0.05 + (index / CAUSES.length) * 0.4
  const lit = useTransform(progress, [start, start + 0.05], [0, 1])
  const color = useTransform(lit, [0, 1], ['rgba(33,38,26,0.22)', '#8C001C'])
  const scale = useTransform(lit, [0, 1], [0.88, 1])
  const labelOpacity = useTransform(lit, [0, 1], [0.45, 1])
  const mask = `url(${basePath}/anthem-horizontal/causes/${cause.file}.svg) center / contain no-repeat`
  return (
    <motion.li className="anthem-cause" style={{ scale }}>
      <motion.span className="anthem-cause-icon" aria-hidden style={{ backgroundColor: color, WebkitMask: mask, mask }} />
      <motion.span className="anthem-cause-name" style={{ opacity: labelOpacity }}>{cause.name}</motion.span>
    </motion.li>
  )
}

function CauseStrip({ progress }: { progress: MotionValue<number> }) {
  return (
    <ul className="anthem-causes" aria-label="Anthem Awards causes">
      {CAUSES.map((c, i) => (
        <CauseIcon key={c.file} cause={c} index={i} progress={progress} />
      ))}
    </ul>
  )
}

/* ------------------------------------------------------------------ */
/*  Stat block                                                        */
/* ------------------------------------------------------------------ */

function StatBlock({
  stat,
  index,
  progress,
}: {
  stat: StatData
  index: number
  progress: MotionValue<number>
}) {
  const blockRef = useRef(null)
  const inView = useInView(blockRef, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={blockRef}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.12, ease: 'easeOut' }}
      className="md:flex-1 md:border-l md:border-[#21261A]/[0.14] first:md:border-l-0 md:pl-6 md:pr-6 first:md:pl-0 py-4 md:py-0"
      style={{
        borderBottom: 'none',
      }}
    >
      <CountUpNumber
        value={stat.value}
        suffix={stat.suffix}
        color={stat.color}
        progress={progress}
      />
      <div
        style={{
          marginTop: 12,
          fontSize: 12,
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#4A4E40',
        }}
      >
        {stat.label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 13,
          color: '#4A4E40',
        }}
      >
        {stat.description}
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

export function EntryStats({ stats, eyebrow, statement }: { stats?: HeroStat[]; eyebrow?: string; statement?: any[] }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  // Merge Sanity data with defaults
  const data: StatData[] = (stats ?? []).map((s, i) => ({
    ...STAT_STYLE[Math.min(i, STAT_STYLE.length - 1)],
    label: s.label,
    value: s.value,
  }))

  // Fade-up for the statement
  const statementOpacity = useTransform(scrollYProgress, [0.05, 0.25], [0, 1])
  const statementY = useTransform(scrollYProgress, [0.05, 0.25], [24, 0])

  return (
    <section
      id="entry-stats"
      data-snap
      ref={ref}
      className="px-5 md:px-[60px] pt-24 md:pt-0"
      style={{
        background: '#FDC04F',
        minHeight: '100vh',
        paddingBottom: 50,
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >

      {/* 1. Anthem's seven causes light up as the numbers count */}
      <CauseStrip progress={scrollYProgress} />
      {/* 2. Big typography statement */}
      <motion.div
        data-content
        className="md:pt-[20px] pt-[80px]"
        style={{
          paddingBottom: 20,
          maxWidth: 1000,
          width: '100%',
          margin: '0 auto',
          opacity: statementOpacity,
          y: statementY,
        }}
      >
        <p
          style={{
            fontSize: 11,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#00B469',
            fontWeight: 500,
            marginBottom: 24,
          }}
        >
          {eyebrow || 'By the Numbers'}
        </p>
        {statement && statement.length > 0 ? (
          <div
            style={{
              fontSize: 'clamp(32px, 4vw, 52px)',
              fontWeight: 400,
              color: '#21261A',
              lineHeight: 1.2,
              letterSpacing: -1,
            }}
            className="[&_strong]:text-[#00B469] [&_strong]:font-normal [&_em]:text-[#066DBA] [&_em]:not-italic [&_em]:font-normal"
          >
            <PortableText value={statement} />
          </div>
        ) : null}
      </motion.div>

      {/* 3. Stat blocks (from the CMS) */}
      {data.length > 0 && (<div
        data-content
        className="grid grid-cols-2 md:flex"
        style={{
          maxWidth: 1000,
          width: '100%',
          margin: '0 auto',
          padding: '60px 0',
          gap: 0,
        }}
      >
        {data.map((stat, i) => (
          <StatBlock
            key={i}
            stat={stat}
            index={i}
            progress={scrollYProgress}
          />
        ))}
      </div>)}
    </section>
  )
}
