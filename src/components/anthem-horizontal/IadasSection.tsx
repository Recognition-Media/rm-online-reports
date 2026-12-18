'use client'

import { useRef, useEffect, useState } from 'react'
import { AnimatedBg } from './AnimatedBg'
import { motion, useInView, animate } from 'framer-motion'
import type { Report, HeroStat } from '@/sanity/types'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

// No built-in description: the IADAS paragraph comes from the CMS (How We Judge). The stats below are IADAS facts,
// the same for Anthem (the 6th Annual brief lists them).
const FALLBACK_DESCRIPTION = ''

const FALLBACK_STATS: (HeroStat & { color: string; description?: string })[] = [
  { label: 'IADAS Members', value: '3,300+', color: 'var(--ah-accent)' },
  { label: 'Countries', value: '77', color: 'var(--ah-accent)' },
  { label: 'Year Founded', value: '1998', color: 'var(--ah-text)' },
]

const STAT_COLORS = ['var(--ah-accent)', 'var(--ah-accent)', 'var(--ah-text)']

// Shows "International Academy of Digital Arts and/& Sciences" in the headline in yellow, wherever it appears.
function highlightAcademy(text: string) {
  // A full stop right after the name is part of the highlight (2026-12-18)
  const parts = text.split(/(International Academy of Digital Arts (?:and|&) Sciences\.?)/i)
  return parts.map((part, i) => (i % 2 === 1 ? <span key={i} className="ah-judged-highlight">{part}</span> : part))
}

function AnimatedNumber({ value, color, inView }: { value: string; color: string; inView: boolean }) {
  const [display, setDisplay] = useState('0')
  const match = value.match(/^([^0-9]*)([0-9,]+(?:\.\d+)?)(.*)$/)
  const num = match ? parseFloat(match[2].replace(/,/g, '')) : 0
  const prefix = match ? match[1] : ''
  const suffix = match ? match[3] : ''
  const hasComma = match ? match[2].includes(',') : false

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, num, {
      duration: 1.5,
      ease: 'easeOut',
      onUpdate(v) {
        const rounded = Math.round(v)
        setDisplay(hasComma ? rounded.toLocaleString('en-US') : rounded.toString())
      },
    })
    return () => controls.stop()
  }, [inView, num, hasComma])

  return (
    <span
      className="ah-type-number"
      style={{
        fontSize: 'clamp(36px, 8vw, 88px)',
        fontWeight: 400,
        fontVariantNumeric: 'tabular-nums',
        color,
        lineHeight: 1,
      }}
    >
      {prefix}{display}{suffix}
    </span>
  )
}

export function IadasSection({ report }: { report: Report }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.3 })

  const heading = report.howWeJudgeHeading || 'All work is reviewed by the International Academy of Digital Arts & Sciences.'
  const description = report.iadasDescription || FALLBACK_DESCRIPTION
  const rawStats = report.iadasStats && report.iadasStats.length > 0 ? report.iadasStats : FALLBACK_STATS
  const stats = rawStats.map((s, i) => ({
    ...s,
    color: STAT_COLORS[i] || STAT_COLORS[0],
  }))

  return (
    <section
      id="how-judged"
      data-snap
      ref={ref}
      className="px-5 md:px-[60px] md:pt-[calc(13vh-3px)]"
      style={{
        background: 'var(--ah-slide-bg)',
        minHeight: '100vh',
        paddingBottom: 50,
        position: 'relative',
        overflow: 'hidden',
      }}
    >

      <div data-content style={{ maxWidth: 1000, width: '100%', margin: '0 auto', position: 'relative' }}>
        {/* Section label */}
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
          How the Anthem Awards Are Judged
        </p>

        {/* Heading */}
        {/* Cream headline with the Academy's name in yellow (2026-12-16) */}
        <h2
          className="ah-judged-heading"
          style={{
            fontSize: 'clamp(24px, 2.4vw, 34px)',
            fontWeight: 400,
            lineHeight: 1.25,
            letterSpacing: '-0.3px',
            maxWidth: 850,
            marginBottom: 24,
          }}
        >
          {highlightAcademy(heading)}
        </h2>

        {/* Description */}
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.75,
            color: 'var(--ah-text)',
            fontWeight: 400,
            maxWidth: 750,
            marginBottom: 40,
            whiteSpace: 'pre-line',
          }}
        >
          {description}
        </p>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 md:flex md:flex-row" style={{ marginBottom: 32 }}>
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.15, ease: 'easeOut' }}
              className="py-4 md:pr-10 md:mr-10 md:border-r md:border-[color:var(--ah-text)]/[0.14] last:md:border-r-0 last:md:pr-0 last:md:mr-0"
            >
              <div style={{ marginBottom: 8 }}>
                <AnimatedNumber value={stat.value} color={stat.color} inView={isInView} />
              </div>
              <p
                style={{
                  fontSize: 12,
                  textTransform: 'uppercase',
                  letterSpacing: 2,
                  color: 'var(--ah-text-muted)',
                  fontWeight: 500,
                  marginBottom: 4,
                }}
              >
                {stat.label}
              </p>
            </motion.div>
          ))}
          {/* Phones: the IADAS logo fills the spot next to the last stat, in place of the card below (2026-12-18) */}
          <a href={report.iadasCardUrl || 'https://www.iadas.net'} target="_blank" rel="noopener noreferrer" className="md:hidden flex items-center py-4" aria-label="International Academy of Digital Arts & Sciences">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${basePath}/iadas-logo.png`} alt="IADAS" className="ah-iadas-logo" style={{ width: 56, height: 'auto', opacity: 0.85 }} />
          </a>
        </div>

        {/* Credential cards (desktop; on phones the logo sits beside the stats instead) */}
        <div className="hidden md:flex flex-col gap-4 md:flex-row md:gap-6" style={{ marginTop: 26 }}>
          {/* IADAS card — the only card: Anthem has no tabulation/auditor partner (KPMG card removed 2026-12-16) */}
          <a
            href={report.iadasCardUrl || 'https://www.iadas.net'}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: 1,
              maxWidth: 560,
              border: '1px solid color-mix(in srgb, var(--ah-text) 12%, transparent)',
              padding: '28px 32px',
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/iadas-logo.png`}
              alt="IADAS"
              // The IADAS logo file is white; .ah-iadas-logo shows it dark on yellow, cream inside the dark frame.
              className="ah-iadas-logo"
              style={{ width: 48, height: 'auto', opacity: 0.85, flexShrink: 0 }}
            />
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 500, color: 'var(--ah-text)', margin: 0 }}>
                {report.iadasCardTitle || 'International Academy of Digital Arts & Sciences'}
              </h4>
              <p style={{ fontSize: 12, color: 'var(--ah-text-muted)', lineHeight: 1.6, margin: '4px 0 0' }}>
                {report.iadasCardDescription || 'All entries to the Anthem Awards are reviewed by The International Academy of Digital Arts and Sciences.'}
              </p>
            </div>
          </a>

        </div>

        {/* Bottom gradient bar */}
      </div>
    </section>
  )
}
