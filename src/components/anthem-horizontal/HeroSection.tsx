'use client'

import { motion } from 'framer-motion'
import type { Report, CarouselImage } from '@/sanity/types'
import { assetPath } from '@/lib/assetPath'
import { HeroCarousel } from './HeroCarousel'

interface HeroSectionProps {
  report: Report
  carouselImages?: CarouselImage[]
  onSeeReport?: () => void
}

/** Anthem landing page (designer mockup, 2026-12-16): rotating winner portraits on the left, a yellow panel
 *  with a curved edge on the right holding the Anthem + IADAS logos, the title and the button.
 *  No built-in copy: the CMS Hero Headline's first line (before a line break) is the small uppercase
 *  lead-in, the rest is the red title. */
export function HeroSection({ report, carouselImages, onSeeReport }: HeroSectionProps) {
  const lines = (report.heroHeadline || '').split(/\n|\\n/).map((l) => l.trim()).filter(Boolean)
  const lead = lines.length > 1 ? lines[0].replace(/:$/, '') : ''
  const title = lines.length > 1 ? lines.slice(1).join(' ') : lines[0]

  return (
    <section id="hero" className="anthem-hero">
      {/* Winner portraits on their berry studio backdrop */}
      <div className="anthem-hero-photo">
        {carouselImages && carouselImages.length > 0 && <HeroCarousel images={carouselImages} />}
      </div>

      {/* Yellow panel with the curved edge (desktop); a plain block under the photo on phones */}
      <svg className="anthem-hero-curve" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <path d="M1075 0 C1160 40 1215 160 1196 300 L1040 1080 L1920 1080 L1920 0 Z" fill="#FDC04F" />
      </svg>

      <div className="anthem-hero-panel">
        <motion.div
          className="anthem-hero-logos"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img src={assetPath('/anthem-horizontal/sticker-landing.svg')} alt="6th Annual Anthem Awards" className="anthem-hero-sticker" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img src={assetPath('/anthem-horizontal/iadas-dark.webp')} alt="IADAS" className="anthem-hero-iadas" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
          {lead && <p className="anthem-hero-lead">{lead}</p>}
          {title && <h1 className="anthem-hero-headline">{title}</h1>}
          {report.heroSubtitle && <p className="anthem-hero-subtitle">{report.heroSubtitle}</p>}
        </motion.div>

        <motion.button
          onClick={onSeeReport}
          className="anthem-hero-button"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <span>{report.heroButtonText || 'See The Report'}</span>
          <span aria-hidden="true">→</span>
        </motion.button>
      </div>
    </section>
  )
}
