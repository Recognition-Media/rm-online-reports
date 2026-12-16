'use client'

// Cover for "Human or Tech", in the Season 33 "Prove It." campaign look:
// the orange→magenta gradient, an echoed Unbounded headline (two cropped
// black copies above the white one, like the campaign's "Prove it" lockup),
// and the lime-on-black starburst badge.

import { motion } from 'framer-motion'
import { HERO } from './content'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export function HumanOrTechHero({ onExplore }: { onExplore: () => void }) {
  return (
    <section
      id="title"
      className="comm-gradient-photo relative flex min-h-[100svh] flex-col overflow-hidden px-6 pb-10 pt-8 md:px-14 md:pb-14"
      style={{ backgroundImage: `url(${base}/communicator/prove-it-gradient.jpg)` }}
    >
      <div className="flex items-center justify-between gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${base}/communicator/communicator-logo.svg`} alt="The Communicator Awards" className="h-10 w-auto md:h-12" />
        <span className="hidden text-right text-[11px] uppercase tracking-[0.2em] text-black/70 md:block">{HERO.eyebrow}</span>
      </div>

      <div className="relative my-auto py-12">
        <motion.div
          initial={{ rotate: -20, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 6, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.5 }}
          className="absolute -top-4 right-0 z-10 flex h-28 w-28 items-center justify-center md:right-[6%] md:top-0 md:h-40 md:w-40"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${base}/communicator/badge-star.svg`} alt="" className="absolute inset-0 h-full w-full" />
          <span className="comm-display relative text-center text-[13px] leading-tight text-[#E2FF23] md:text-[18px]">
            Trend<br />Report
          </span>
        </motion.div>

        <h1 className="comm-display m-0 uppercase leading-[0.9] tracking-[-0.02em]">
          <span aria-hidden className="block h-[0.42em] overflow-hidden whitespace-nowrap text-[clamp(30px,8.2vw,150px)] text-black">
            <span className="block -translate-y-[0.5em]">{HERO.title}</span>
          </span>
          <span aria-hidden className="block h-[0.62em] overflow-hidden whitespace-nowrap text-[clamp(30px,8.2vw,150px)] text-black">
            <span className="block -translate-y-[0.3em]">{HERO.title}</span>
          </span>
          <motion.span
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="block whitespace-nowrap text-[clamp(30px,8.2vw,150px)] text-white"
          >
            {HERO.title}
          </motion.span>
        </h1>

        <p className="comm-display mt-6 max-w-3xl text-[clamp(20px,2.6vw,36px)] uppercase leading-[1.1] text-black">{HERO.subtitle}</p>
        <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-black/80 md:text-[19px]">{HERO.logline}</p>

        <button
          type="button"
          onClick={onExplore}
          className="comm-display mt-9 inline-flex items-center gap-3 rounded-full bg-black px-8 py-4 text-[14px] uppercase tracking-[0.06em] text-white transition-transform hover:scale-[1.03] hover:text-[#E2FF23]"
        >
          {HERO.cta}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 2v12M3 9l5 5 5-5" /></svg>
        </button>
      </div>

      <p className="text-[11px] uppercase tracking-[0.2em] text-black/70 md:hidden">{HERO.eyebrow}</p>
    </section>
  )
}
