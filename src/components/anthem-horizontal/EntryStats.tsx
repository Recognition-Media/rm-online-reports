'use client'

import { useEffect, useRef, useState } from 'react'
import { PortableText } from '@portabletext/react'
import { AnimatedBg } from './AnimatedBg'
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  animate,
  type MotionValue,
} from 'framer-motion'
import type { HeroStat } from '@/sanity/types'

/* ------------------------------------------------------------------ */
/*  Defaults                                                          */
/* ------------------------------------------------------------------ */

// Per-position colors for the stat blocks. No built-in numbers or labels: they come from the CMS (By the Numbers).
const STAT_STYLE: { color: string; description: string }[] = [
  { color: 'var(--ah-accent)', description: '' },
  { color: 'var(--ah-accent)', description: '' },
  { color: 'var(--ah-text)', description: '' },
  { color: 'var(--ah-accent)', description: '' },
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
  // Keep any text around the number from the CMS ("~70%", "50%+", "1 in 5"): only the first number counts up.
  // Counts on a timer once the number is on screen (the scroll-linked count stopped short on horizontal slides).
  void progress
  const parts = value.match(/^(\D*)([\d,.]+)(.*)$/)
  const prefix = parts?.[1] ?? ''
  const rest = parts?.[3] ?? ''
  const num = parts ? parseFloat(parts[2].replace(/,/g, '')) : NaN
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [display, setDisplay] = useState('0')
  useEffect(() => {
    if (!inView || Number.isNaN(num)) return
    const controls = animate(0, num, {
      duration: 1.5,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(num >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.round(v).toString()),
    })
    return () => controls.stop()
  }, [inView, num])

  return (
    <span
      ref={ref}
      className="ah-type-number"
      style={{
        fontSize: 'clamp(36px, 8vw, 88px)',
        fontWeight: 400,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        color,
      }}
    >
      {Number.isNaN(num) ? value : (
        <>
          {prefix}
          {display}
          {rest}
        </>
      )}
      {suffix ?? ''}
    </span>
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
      className="md:flex-1 md:border-l md:border-[color:var(--ah-rule)] first:md:border-l-0 md:pl-6 md:pr-6 first:md:pl-0 py-4 md:py-0"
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
          color: 'var(--ah-text-muted)',
        }}
      >
        {stat.label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 13,
          color: 'var(--ah-text-muted)',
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
        background: 'var(--ah-slide-bg)',
        minHeight: '100vh',
        paddingBottom: 50,
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >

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
            color: 'var(--ah-accent)',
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
              color: 'var(--ah-text)',
              lineHeight: 1.2,
              letterSpacing: -1,
            }}
            className="ah-type-statement [&_strong]:text-[color:var(--ah-accent)] [&_strong]:font-normal [&_em]:text-[color:var(--ah-accent)] [&_em]:not-italic [&_em]:font-normal"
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
