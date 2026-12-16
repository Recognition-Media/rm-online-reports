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

type StatBlock = HeroStat & { suffix?: string; color: string; description: string }

// Colors only: the numbers and labels come from the Studio. No default
// numbers, so an empty Studio field never shows another season's stats.
const STAT_COLORS = ['#80D064', '#6e91d6', '#8B70D1', '#FFB763']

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
/*  Timeline strip                                                    */
/* ------------------------------------------------------------------ */

function StatBlock({
  stat,
  index,
  progress,
}: {
  stat: StatBlock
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
      className="md:flex-1 md:border-l md:border-white/[0.14] first:md:border-l-0 md:pl-6 md:pr-6 first:md:pl-0 py-4 md:py-0"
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
          color: '#999',
        }}
      >
        {stat.label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 13,
          color: '#999',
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
  // "13,000+" → counts up to 13,000 and keeps the "+" (likewise "%").
  const data: StatBlock[] = (stats ?? []).map((s, i) => ({
    label: s.label,
    value: s.value,
    suffix: s.value.replace(/^[^0-9]*[0-9.,]+/, '') || undefined,
    color: STAT_COLORS[i % STAT_COLORS.length],
    description: '',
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
        background: '#191919',
        minHeight: '100vh',
        paddingBottom: 50,
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >

      {/* 1. Scroll-driven timeline strip */}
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
            color: '#80D064',
            fontWeight: 500,
            marginBottom: 24,
          }}
        >
          {eyebrow || 'Communicator 33: By the Numbers'}
        </p>
        {statement && statement.length > 0 ? (
          <div
            style={{
              fontSize: 'clamp(32px, 4vw, 52px)',
              fontWeight: 400,
              color: '#fff',
              lineHeight: 1.2,
              letterSpacing: -1,
            }}
            className="[&_strong]:text-[#80D064] [&_strong]:font-normal [&_em]:text-[#6e91d6] [&_em]:not-italic [&_em]:font-normal"
          >
            <PortableText value={statement} />
          </div>
        ) : null}
      </motion.div>

      {/* 3. Four stat blocks */}
      <div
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
      </div>
    </section>
  )
}
