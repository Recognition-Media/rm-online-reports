'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PortableText } from '@portabletext/react'
import type { Report } from '@/sanity/types'
import { HeroSection } from './HeroSection'
import { SignupGate } from './SignupGate'
import { EntryStats } from './EntryStats'
import { IadasSection } from './IadasSection'
import { IntroLetter } from './IntroLetter'
import { TrendSection } from './TrendSection'
import { TrendContainer } from './TrendContainer'
import { ReportFooter } from './ReportFooter'
import { AnalyticsScripts } from '../AnalyticsScripts'
import { ScrollReveal } from '../ScrollReveal'
import { ReportScroll } from '../SmoothScroll'
import { AnimatedBg } from './AnimatedBg'
import { IdleArrows } from './IdleArrows'
import { SlideFrame, TREND_STICKERS } from './SlideFrame'
import { urlFor } from '@/sanity/image'
import { assetPath } from '@/lib/assetPath'
import { AdviceSection } from './AdviceSection'
import { TrendIntro } from './TrendIntro'
import { PhoneSectionNav, type NavTab } from './SectionNav'
import './anthem.css'
import { trackCtaClick } from '@/lib/analytics'

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : undefined
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') return window.matchMedia('(max-width: 768px)').matches
    return false
  })
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isMobile
}

/**
 * The Anthem copy of the horizontal (Webby Entrant Report) layout, for Anthem reports set to Horizontal
 * (6th Annual Anthem report). Nothing here is shared with the live Webby report. Anthem-only styles live
 * in ./anthem.css under `body.anthem-horizontal-template`.
 */
export function ReportView({ report }: { report: Report }) {
  useEffect(() => {
    document.body.classList.add('anthem-horizontal-template')
    // Browser-tab icon: the Anthem "A" (same as anthemawards.com) for this report only, put back on leave.
    // Next.js can add its own icon link after this runs, so new ones are caught too.
    const saved = new Map<HTMLLinkElement, [string | null, string | null]>()
    const swap = () => {
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach((l) => {
        const want = assetPath(l.rel === 'apple-touch-icon' ? '/anthem-horizontal/favicon-180.png' : '/anthem-horizontal/favicon-32.png')
        if (l.getAttribute('href') === want) return
        if (!saved.has(l)) saved.set(l, [l.getAttribute('href'), l.getAttribute('type')])
        l.setAttribute('href', want)
        l.setAttribute('type', 'image/png')
      })
    }
    swap()
    const mo = new MutationObserver(swap)
    mo.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] })
    return () => {
      mo.disconnect()
      document.body.classList.remove('anthem-horizontal-template')
      saved.forEach(([href, type], l) => { if (href) l.setAttribute('href', href); if (type) l.setAttribute('type', type) })
    }
  }, [])
  const isMobile = useIsMobile()
  const cookieKey = `report-access-${report.slug.current}`
  const [hasAccess, setHasAccess] = useState(false)
  const [showGate, setShowGate] = useState(false)
  const [entered, setEntered] = useState(false)
  const [showGoodbye, setShowGoodbye] = useState(false)
  const reportRef = useRef<HTMLDivElement>(null)

  // Show goodbye only when all trends are complete (desktop)
  // On mobile, always show it since trends are just vertical scroll
  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 768px)').matches
    if (isMobile) {
      setShowGoodbye(true)
      return
    }
    function handleExit() { setShowGoodbye(true) }
    window.addEventListener('trend-next-or-exit', handleExit)
    return () => window.removeEventListener('trend-next-or-exit', handleExit)
  }, [])

  // Prevent scrolling up past the goodbye page (desktop only)
  // Listen for 'goodbye-exit' event to disable the clamp when user clicks to go back
  useEffect(() => {
    if (!showGoodbye) return
    const isMobile = window.matchMedia('(max-width: 768px)').matches
    if (isMobile) return
    let goodbyeTop: number | null = null
    let clampEnabled = true

    function clampScroll() {
      if (!clampEnabled) return
      const thankYou = document.getElementById('thank-you')
      if (!thankYou) return
      if (goodbyeTop === null) {
        goodbyeTop = thankYou.offsetTop
      }
      if (window.scrollY < goodbyeTop) {
        window.scrollTo(0, goodbyeTop)
      }
    }

    function disableClamp() {
      clampEnabled = false
    }

    function reEnableClamp() {
      goodbyeTop = null
      clampEnabled = true
    }

    window.addEventListener('scroll', clampScroll)
    window.addEventListener('goodbye-exit', disableClamp)
    window.addEventListener('trend-next-or-exit', reEnableClamp)
    return () => {
      window.removeEventListener('scroll', clampScroll)
      window.removeEventListener('goodbye-exit', disableClamp)
      window.removeEventListener('trend-next-or-exit', reEnableClamp)
    }
  }, [showGoodbye])

  useEffect(() => {
    // Dev shortcut: add ?reset to the URL to clear the signup cookie and test the gate
    if (window.location.search.includes('reset')) {
      document.cookie = `${cookieKey}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
      document.cookie = `${cookieKey}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${window.location.pathname}`
      document.cookie = `${cookieKey}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`
      window.location.replace(window.location.pathname)
      return
    }
    // Shareable "skip the gate" link: ?access=direct grants access for this
    // page load only — no cookie, no signup capture — same as a returning
    // visitor who already has the cookie.
    if (new URLSearchParams(window.location.search).get('access') === 'direct') {
      setHasAccess(true)
      return
    }
    // If the signup gate is turned off in the CMS, grant access without
    // checking the cookie — visitors enter the report directly.
    if (report.signupGateEnabled === false) {
      setHasAccess(true)
      return
    }
    if (getCookie(cookieKey)) {
      setHasAccess(true)
    }
  }, [cookieKey, report.signupGateEnabled])

  // Once access is granted, scroll to report and hide hero — but only for
  // returning visitors who already have the cookie. When the signup gate is
  // disabled in the CMS, or when access was granted via the ?access=direct
  // bypass link, hasAccess is also true from mount, but we want those
  // visitors to see the hero and click "Explore" themselves instead of
  // being auto-scrolled straight into the report.
  useEffect(() => {
    if (!hasAccess) return
    if (report.signupGateEnabled === false) return
    // Shareable "skip the gate" link: land on the hero like any first-time
    // visitor and let them click through themselves — don't auto-scroll past
    // the cover the way a returning (cookie-present) visitor does.
    if (new URLSearchParams(window.location.search).get('access') === 'direct') return
    // Small delay to let report content render
    setTimeout(() => {
      reportRef.current?.scrollIntoView({ behavior: 'smooth' })
      // After scroll animation completes, hide the hero
      setTimeout(() => setEntered(true), 800)
    }, 100)
  }, [hasAccess])

  function handleSeeReport() {
    if (hasAccess) {
      reportRef.current?.scrollIntoView({ behavior: 'smooth' })
      setTimeout(() => setEntered(true), 800)
    } else {
      setShowGate(true)
    }
  }

  function handleSignupComplete() {
    setCookie(cookieKey, 'true', 365)
    setShowGate(false)
    setHasAccess(true)
  }

  // Links inside CMS copy (e.g. "Shared Influence" in Trend 3) open in a new tab, like every other outbound link here.
  useEffect(() => {
    const mark = () => document.querySelectorAll<HTMLAnchorElement>('.anthem-horizontal-template .report-links a[href^="http"]').forEach((a) => {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    })
    mark()
    const mo = new MutationObserver(mark)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])

  // Desktop slide order: letter, judging, (numbers), glance, trends, (advice), thank you. Slides that only show
  // when the CMS fills them in shift the ones after, so positions are worked out here and passed down.
  const hasAdvice = !!(report.adviceHeadline || report.adviceItems?.length)
  const hasNumbers = !!(report.entryStats?.length || report.byTheNumbersStatement?.length)
  const firstTrendSlide = 2 + (hasNumbers ? 1 : 0) + 1
  const enabledTrendCount = (report.trendSections || []).filter((s) => s.enabled !== false).length
  const introSlide = firstTrendSlide - 1
  const lastTrendSlide = firstTrendSlide + enabledTrendCount - 1

  return (
    <main className="anthem-horizontal-template">
      <AnalyticsScripts report={report} />

      {/* Hero — hidden once you've entered the report */}
      {!entered && (
        <HeroSection report={report} carouselImages={report.carouselImages} onSeeReport={handleSeeReport} />
      )}

      {/* Signup gate modal */}
      <AnimatePresence>
        {showGate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <SignupGate report={report} onComplete={handleSignupComplete} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation arrows */}
      <IdleArrows active={entered} introSlide={introSlide} firstTrendSlide={firstTrendSlide} lastTrendSlide={lastTrendSlide} />


      {/* Report content */}
      {hasAccess && (() => {
        const allTrends = (report.trendSections || []).filter((s) => s.enabled !== false)
        const trendTitles = allTrends.map((s) =>
          s.trendTitle.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').trim()
        )


        // Desktop: all slides in one horizontal carousel
        const desktopSlideCount = 2 + (hasNumbers ? 1 : 0) + 1 + allTrends.length + (hasAdvice ? 1 : 0) + 1 // letter, iadas, stats, intro, trends, advice, thank you
        // Nav tabs, in slide order: a short label for the bar, and the full section name shown on hover.
        // Numbers are plain ("Trend 1", never "Trend 01").
        const navTabs: NavTab[] = [
          { label: 'Opening Letter', title: 'Opening Letter' },
          { label: 'How It’s Judged', title: 'How the Anthem Awards Are Judged' },
          ...(hasNumbers ? [{ label: 'By the Numbers', title: report.byTheNumbersEyebrow || 'By the Numbers' }] : []),
          { label: 'At a Glance', title: report.trendIntroEyebrow || 'Trends at a Glance' },
          ...trendTitles.map((t, i) => ({ label: `Trend ${i + 1}`, title: `Trend ${i + 1}: ${t}` })),
          ...(hasAdvice ? [{ label: 'Advice', title: report.adviceHeadline || 'Advice' }] : []),
          { label: 'Thank You', title: 'Thank You' },
        ]

        // Phone section stops follow the same order as the desktop slides (and the same titles in the pill).
        let phoneStop = 0
        const stop = () => phoneStop++
        const firstPhoneTrendStop = firstTrendSlide
        const afterTrendsStop = firstTrendSlide + allTrends.length

        return (
          <div ref={reportRef}>
            {/* ── Mobile: vertical scroll ── */}
            {isMobile && <PhoneSectionNav tabs={navTabs} shown={entered} />}
            {isMobile && (
              <ReportScroll active={entered} trendCount={allTrends.length}>
                {/* Each slide sits in the dark frame, a rounded card on phones */}
                <SlideFrame navId={`ah-stop-${stop()}`}><IntroLetter report={report} /></SlideFrame>
                <SlideFrame navId={`ah-stop-${stop()}`}><IadasSection report={report} /></SlideFrame>
                {hasNumbers && <SlideFrame navId={`ah-stop-${stop()}`}><EntryStats stats={report.entryStats} eyebrow={report.byTheNumbersEyebrow} statement={report.byTheNumbersStatement} /></SlideFrame>}

                <SlideFrame navId={`ah-stop-${stop()}`}>
                  <TrendIntro
                    eyebrow={report.trendIntroEyebrow}
                    headline={report.trendIntroHeadline}
                    body={report.trendIntroBody}
                    stats={report.trendIntroStats}
                    highlights={report.trendIntroHighlights}
                    quote={report.trendIntroQuote}
                    quoteAttribution={report.trendIntroQuoteAttribution}
                    ctaText={report.trendIntroCta}
                    onCta={() => {}}
                  />
                </SlideFrame>

                {allTrends.length > 0 && (
                  <TrendContainer trendCount={allTrends.length}>
                    {allTrends.map((section, i) => (
                      <SlideFrame key={`mobile-${i}`} navId={`ah-stop-${firstPhoneTrendStop + i}`}><TrendSection section={section} index={i} forceMobile /></SlideFrame>
                    ))}
                  </TrendContainer>
                )}

                {hasAdvice && <SlideFrame navId={`ah-stop-${afterTrendsStop}`}><AdviceSection report={report} /></SlideFrame>}

                {/* Mobile Thank You */}
                {showGoodbye && (
                  <SlideFrame navId={`ah-stop-${afterTrendsStop + (hasAdvice ? 1 : 0)}`}>
                  <section
                    id="thank-you"
                    className="px-5"
                    style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', backgroundColor: 'var(--ah-slide-bg)', position: 'relative', overflow: 'hidden' }}
                  >
                    <AnimatedBg variant={3} />
                    <div style={{ maxWidth: 1000, width: '100%', margin: '0 auto', position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
                        <span style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--ah-accent)', fontWeight: 500 }}>
                          {report.thankYouEyebrow || 'Thank You'}
                        </span>
                        <div style={{ width: 60, height: 2, background: 'var(--ah-accent)', borderRadius: 2 }} />
                      </div>
                      <h2 className="text-[28px] leading-[36px]" style={{ fontWeight: 400, color: 'var(--ah-text)', letterSpacing: '-2px', marginBottom: 40, maxWidth: 750 }}>
                        {report.thankYouHeading}
                      </h2>
                      <div style={{ width: 80, height: 1, background: 'color-mix(in srgb, var(--ah-text) 14%, transparent)', marginBottom: 32 }} />
                      <div data-content style={{ fontSize: 16, lineHeight: '28px', color: 'var(--ah-text)', maxWidth: 749, marginBottom: 40 }} className="[&_p]:mb-5">
                        {report.thankYouBody && <PortableText value={report.thankYouBody} />}
                      </div>
                    </div>
                  </section>
                  </SlideFrame>
                )}

                {showGoodbye && <ReportFooter report={report} />}
              </ReportScroll>
            )}

            {/* ── Desktop: fully horizontal carousel ── */}
            {!isMobile && (
              <TrendContainer trendCount={desktopSlideCount} navTabs={navTabs} showNav={entered}>
                {/* Slide 1: Welcome Letter */}
                <div style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                  <SlideFrame index={0} art="letter">
                    <IntroLetter report={report} />
                  </SlideFrame>
                </div>

                {/* Slide 2: How the Anthem Awards Are Judged */}
                <div style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                  <SlideFrame index={1} art="judged">
                    <IadasSection report={report} />
                  </SlideFrame>
                </div>

                {/* Slide 3: By the Numbers — only when the CMS has stats or a statement */}
                {hasNumbers && (
                  <div style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                    <SlideFrame art="trophy" index={2}>
                      <EntryStats stats={report.entryStats} eyebrow={report.byTheNumbersEyebrow} statement={report.byTheNumbersStatement} />
                    </SlideFrame>
                  </div>
                )}

                {/* Slide 4: Trend Intro */}
                <div style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                  <SlideFrame art="stickers" index={introSlide}>
                    <TrendIntro
                      eyebrow={report.trendIntroEyebrow}
                      headline={report.trendIntroHeadline}
                      body={report.trendIntroBody}
                      stats={report.trendIntroStats}
                    highlights={report.trendIntroHighlights}
                    quote={report.trendIntroQuote}
                    quoteAttribution={report.trendIntroQuoteAttribution}
                      ctaText={report.trendIntroCta}
                      onCta={() => window.dispatchEvent(new CustomEvent('trend-next-or-exit'))}
                    />
                  </SlideFrame>
                </div>

                {/* Slides 5+: Trend sections */}
                {allTrends.map((section, i) => (
                  <div key={i} style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                    {/* Trend 1's video has no sticker on the bottom edge (Jordana, 2026-12-17) */}
                    <SlideFrame index={firstTrendSlide + i} videoDeco videoCause={section.trendVideo?.cause} stepStickers={TREND_STICKERS[i]} statPhoto={section.sectionImages?.[1] ? urlFor(section.sectionImages[1]).width(900).height(900).fit('crop').auto('format').url() : undefined}>
                      <TrendSection section={section} index={i} slideOffset={firstTrendSlide} />
                    </SlideFrame>
                  </div>
                ))}

                {/* Advice for Future Projects */}
                {hasAdvice && (
                  <div style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                    <SlideFrame index={lastTrendSlide + 1} art="advice">
                      <AdviceSection report={report} />
                    </SlideFrame>
                  </div>
                )}

                {/* Last slide: Thank You */}
                <div style={{ width: '100vw', height: '100vh', flexShrink: 0 }}>
                <SlideFrame index={lastTrendSlide + (hasAdvice ? 2 : 1)} art="thanks">
                <div
                  id="thank-you-desktop"
                  style={{ width: '100vw', height: '100vh', flexShrink: 0, display: 'flex', alignItems: 'safe center', position: 'relative', overflowX: 'hidden', overflowY: 'auto', padding: '0 60px', paddingBottom: 50 }}
                >
                  <AnimatedBg variant={3} />
                  <div style={{ maxWidth: 1000, width: '100%', margin: '0 auto', position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
                      <span style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--ah-accent)', fontWeight: 500 }}>
                        {report.thankYouEyebrow || 'Thank You'}
                      </span>
                      <div style={{ width: 60, height: 2, background: 'var(--ah-accent)', borderRadius: 2 }} />
                    </div>
                    <h2 style={{ fontSize: 48, fontWeight: 400, color: 'var(--ah-text)', lineHeight: '58px', letterSpacing: '-2px', marginBottom: 40, maxWidth: 1000 }}>
                      {report.thankYouHeading}
                    </h2>
                    <div style={{ width: 80, height: 1, background: 'color-mix(in srgb, var(--ah-text) 14%, transparent)', marginBottom: 32 }} />
                    <div data-content style={{ fontSize: 16, lineHeight: '28px', color: 'var(--ah-text)', maxWidth: 1000, marginBottom: 40 }} className="[&_p]:mb-5">
                      {report.thankYouBody && <PortableText value={report.thankYouBody} />}
                    </div>
                    {/* The two closing links as matching cards (2026-12-18): small yellow label, title, one line, ↗ — no boxes */}
                    {[
                      { key: 'thank_you_learn_more', url: report.thankYouLinkUrl, eyebrow: report.thankYouLinkEyebrow || 'Learn More', title: report.thankYouLinkTitle, text: report.thankYouLinkDescription },
                      { key: 'thank_you_get_in_touch', url: report.thankYouCtaUrl, eyebrow: report.thankYouCtaEyebrow || 'Join the Academy', title: report.thankYouCtaTitle, text: report.thankYouCtaDescription },
                    ].filter((l) => l.title).map((l) => {
                      const href = l.url || 'https://www.anthemawards.com/'
                      return (
                        <a key={l.key} href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackCtaClick(l.key, href, report.property, report.slug.current)} className="ah-closing-link no-custom-cursor">
                          <div>
                            <div className="ah-closing-eyebrow">{l.eyebrow}</div>
                            <div className="ah-closing-title">{l.title}</div>
                            {l.text && <div className="ah-closing-text">{l.text}</div>}
                          </div>
                          <span className="ah-closing-arrow" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>
                          </span>
                        </a>
                      )
                    })}
                  </div>
                </div>
                </SlideFrame>
                </div>
              </TrendContainer>
            )}
          </div>
        )
      })()}
    </main>
  )
}
