'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import type { Report, CarouselImage } from '@/sanity/types'
import { urlFor } from '@/sanity/image'
import { assetPath } from '@/lib/assetPath'
import { HeroCarousel } from './HeroCarousel'

interface HeroSectionProps {
  report: Report
  carouselImages?: CarouselImage[]
  onSeeReport?: () => void
}

/** Anthem hero: same layout as the horizontal report's (carousel left, three stacked rows right), in the
 *  Winners Announcement look — yellow panel, red display headline, deep green, the 6th-winner trophy art.
 *  No built-in copy: headline, subtitle and button come from the CMS (Intro & Hero). */
export function HeroSection({ report, carouselImages, onSeeReport }: HeroSectionProps) {
  return (
    <section id="hero" className="anthem-hero flex flex-col md:flex-row w-full h-screen">
      {/* Left panel — 2/3 width, winner portraits on their berry studio backdrop */}
      <div className="w-full md:w-2/3 relative overflow-hidden anthem-hero-photo">
        {carouselImages && carouselImages.length > 0 && <HeroCarousel images={carouselImages} />}
      </div>

      {/* Right panel — 1/3 width, three stacked rows */}
      <div className="w-full md:w-1/3 flex flex-col h-full">
        {/* Top row — logo on deep green (20%) */}
        <div className="h-[20%] anthem-bg-deep flex items-center justify-center px-8">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {report.headerImage ? (
              <Image
                src={urlFor(report.headerImage).width(400).url()}
                alt={report.title}
                width={160}
                height={100}
                className="w-auto h-auto max-h-[70px]"
                priority
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
              <img src={assetPath('/anthem-horizontal/sticker-yellow.svg')} alt="The Anthem Awards" className="h-[70px] w-auto" />
            )}
          </motion.div>
        </div>

        {/* Middle row — CTA on Anthem yellow (55%) */}
        <div className="h-[55%] anthem-bg-yellow flex flex-col items-center justify-center px-8 text-center">
          {report.heroHeadline && (
            <motion.h1
              className="anthem-hero-headline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {/* A line break in the CMS headline splits it in two: the first line is a smaller lead-in. */}
              {report.heroHeadline.split(/\n|\\n/).map((line, i, arr) => (
                <span key={i} className={i === 0 && arr.length > 1 ? 'anthem-hero-lead' : 'block'}>{line}</span>
              ))}
            </motion.h1>
          )}

          <motion.div
            className="anthem-hero-rule mx-auto mb-4 mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          />

          {report.heroSubtitle && (
            <motion.p
              className="anthem-hero-subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {report.heroSubtitle}
            </motion.p>
          )}

          <motion.button
            onClick={onSeeReport}
            className="anthem-hero-button inline-flex items-center justify-between w-full max-w-[300px] uppercase font-medium py-[22px] px-7 mt-8 text-sm tracking-wider transition-colors cursor-pointer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <span>{report.heroButtonText || 'See The Report'}</span>
            <span className="text-lg">→</span>
          </motion.button>
        </div>

        {/* Bottom row — the 6th Annual winner trophy art (25%) */}
        <div className="h-[25%] anthem-bg-deep relative overflow-hidden">
          <Image
            src={assetPath('/anthem-horizontal/winner-silhouette.webp')}
            alt=""
            fill
            className="object-cover object-right-bottom"
            unoptimized
          />
        </div>
      </div>
    </section>
  )
}
