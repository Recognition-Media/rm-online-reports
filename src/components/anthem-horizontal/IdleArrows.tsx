'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const IDLE_TIMEOUT = 2000

const arrowPath = {
  shaft: 'M-30,60 L100,60',
  chevron1: 'M100,60 L54,14',
  chevron2: 'M100,60 L54,106',
}

// Arrow button colours (2026-12-17, comparing): maroon with a white arrow (default), or blue with a cream arrow
// (?arrows=blue). Solid and fully opaque so readers notice them; the arrow is drawn chunky with round ends to sit
// with Decoy, which has no arrow character of its own.
function arrowColors() {
  const blue = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('arrows') === 'blue'
  return blue ? { bg: '#066DBA', hover: '#0A5A97', fg: '#E3DDCA' } : { bg: '#8C001C', hover: '#6E0016', fg: '#FFFFFF' }
}

function Arrow({ rotation, onClick, position, isTouch }: {
  rotation: number
  onClick: () => void
  position: { top?: string | number; bottom?: string | number; left?: string | number; right?: string | number }
  isTouch?: boolean
}) {
  return (
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      whileHover={{ scale: 1.08, backgroundColor: arrowColors().hover }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      className="no-custom-cursor"
      style={{
        position: 'fixed',
        ...position,
        zIndex: 50,
        background: arrowColors().bg,
        border: 'none',
        borderRadius: '50%',
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.35)',
        cursor: 'pointer',
        width: 68,
        height: 68,
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 120 120"
        fill="none"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <path d="M14 60 H98 M60 22 L98 60 L60 98" stroke={arrowColors().fg} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.button>
  )
}

function isTouchDevice() {
  if (typeof window === 'undefined') return false
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

/** Slide positions come from ReportView (they shift when optional slides are on or off). */
export function IdleArrows({ active, introSlide = 3, firstTrendSlide = 4, lastTrendSlide = Infinity }: { active: boolean; introSlide?: number; firstTrendSlide?: number; lastTrendSlide?: number }) {
  const [idle, setIdle] = useState(false)
  const [context, setContext] = useState<'vertical' | 'trend' | 'none'>(() => {
    if (typeof window !== 'undefined' && !window.matchMedia('(max-width: 768px)').matches) return 'trend'
    return 'none'
  })
  const [, forceUpdate] = useState(0)
  const [isTouch, setIsTouch] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)
  const timerRef = useRef<any>(null)

  useEffect(() => {
    setIsTouch(isTouchDevice())
  }, [])

  // Track active slide for re-rendering — poll + observe for reliability
  useEffect(() => {
    if (!active) return
    function updateSlide() {
      const container = document.getElementById('trends')
      if (container) {
        const val = parseInt(container.getAttribute('data-active-trend') || '0', 10)
        setActiveSlide((prev) => prev !== val ? val : prev)
      }
    }
    updateSlide()
    const observer = new MutationObserver(updateSlide)
    const container = document.getElementById('trends')
    if (container) observer.observe(container, { attributes: true, attributeFilter: ['data-active-trend'] })
    // Poll as backup every 500ms
    const interval = setInterval(updateSlide, 500)
    return () => { observer.disconnect(); clearInterval(interval) }
  }, [active])

  // Detect context: are we in trends or vertical sections
  useEffect(() => {
    if (!active) return

    function checkContext() {
      const trendActive = document.querySelector('[data-trend-active]')
      const trendsContainer = document.getElementById('trends')
      const trendsRect = trendsContainer?.getBoundingClientRect()
      const inTrends = trendsRect && trendsRect.top <= 50 && trendsRect.bottom >= window.innerHeight - 50

      // On desktop (non-mobile), everything is horizontal — always trend context
      const isMobile = window.matchMedia('(max-width: 768px)').matches
      if (isMobile) {
        if (trendActive || inTrends) {
          setContext('trend')
        } else {
          setContext('vertical')
        }
      } else {
        setContext('trend')
      }
      // Force re-render so arrows update when trend/phase changes
      forceUpdate((n) => n + 1)
    }

    checkContext()
    window.addEventListener('scroll', checkContext)
    const observer = new MutationObserver(checkContext)
    observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['data-trend-active', 'data-trend-phase', 'data-active-trend'] })

    return () => {
      window.removeEventListener('scroll', checkContext)
      observer.disconnect()
    }
  }, [active])

  // Idle timer — show after initial delay, stay visible
  useEffect(() => {
    if (!active) return

    function resetIdle() {
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setIdle(true), IDLE_TIMEOUT)
    }

    resetIdle()
    window.addEventListener('scroll', resetIdle)

    return () => {
      clearTimeout(timerRef.current)
      window.removeEventListener('scroll', resetIdle)
    }
  }, [active])

  // Hide entirely on touch/mobile — MobileNav handles navigation
  // On desktop, only show when idle
  // Hide on mobile — MobileNav handles navigation
  const [isMobileScreen, setIsMobileScreen] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    setIsMobileScreen(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobileScreen(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Keyboard left/right arrow navigation (desktop only)
  useEffect(() => {
    if (!active || isMobileScreen) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') { clickRight(); e.preventDefault() }
      if (e.key === 'ArrowLeft') { clickLeft(); e.preventDefault() }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  if (!active || isTouch || isMobileScreen) return null

  function clickDown() {
    // Simulate clicking the right side of screen (forward)
    const trendActive = document.querySelector('[data-trend-active]')
    if (trendActive) {
      const isCompleted = trendActive.getAttribute('data-trend-completed') === 'true'
      if (isCompleted) {
        window.dispatchEvent(new CustomEvent('trend-next-or-exit'))
      } else {
        window.dispatchEvent(new Event('trend-advance'))
      }
    } else {
      // Vertical: scroll to next snap section
      const sections = document.querySelectorAll('[data-snap]')
      const scrollY = window.scrollY
      for (const el of sections) {
        const top = (el as HTMLElement).offsetTop
        if (top > scrollY + 50) {
          el.scrollIntoView({ behavior: 'smooth' })
          break
        }
      }
    }
  }

  function clickUp() {
    const trendActive = document.querySelector('[data-trend-active]')
    if (trendActive) {
      window.dispatchEvent(new Event('trend-retreat'))
    } else {
      // Disable goodbye scroll clamp if on goodbye page
      window.dispatchEvent(new Event('goodbye-exit'))
      // Vertical: scroll to previous snap section
      const sections = Array.from(document.querySelectorAll('[data-snap]'))
      const scrollY = window.scrollY
      for (let i = sections.length - 1; i >= 0; i--) {
        const top = (sections[i] as HTMLElement).offsetTop
        if (top < scrollY - 50) {
          sections[i].scrollIntoView({ behavior: 'smooth' })
          break
        }
      }
    }
  }

  function getSpecialSlide() {
    const container = document.getElementById('trends')
    if (!container) return null
    const trendCount = parseInt(container.getAttribute('data-trend-count') || '0', 10)
    if (activeSlide === 0) return 'first'
    if (activeSlide === trendCount - 1) return 'thankYou'
    if (activeSlide === introSlide) return 'trendIntro'
    // Anything outside the trends (judging, numbers, advice) is a plain slide: the arrow just goes to the next one
    if (activeSlide < firstTrendSlide || activeSlide > lastTrendSlide) return 'nonTrend'
    return null
  }

  function clickRight() {
    const special = getSpecialSlide()
    if (special === 'thankYou') return
    if (special) {
      window.dispatchEvent(new CustomEvent('trend-next-or-exit'))
      return
    }
    // Always dispatch with slideIndex so only the correct trend responds
    window.dispatchEvent(new CustomEvent('trend-advance', { detail: { slideIndex: activeSlide } }))
  }

  function clickLeft() {
    const special = getSpecialSlide()
    // Non-trend slides (thankYou, trendIntro, nonTrend): just go prev
    if (special && special !== 'first') {
      window.dispatchEvent(new Event('trend-prev'))
      return
    }
    const trendActive = document.querySelector('[data-trend-active]')
    if (trendActive) {
      const trendPhase = trendActive.getAttribute('data-trend-phase')
      if (trendPhase === '0') {
        window.dispatchEvent(new Event('trend-prev'))
      } else {
        window.dispatchEvent(new Event('trend-retreat'))
      }
    } else {
      // Trend not yet detected — go to previous slide
      window.dispatchEvent(new Event('trend-prev'))
    }
  }

  return (
    <AnimatePresence>
      {context === 'vertical' && (() => {
        const thankYou = document.getElementById('thank-you')
        const thankYouRect = thankYou?.getBoundingClientRect()
        const onGoodbye = thankYouRect && thankYouRect.top <= 50 && thankYouRect.bottom >= window.innerHeight - 50
        return (
          <>
            {window.scrollY > 100 && (
              <Arrow
                key="up"
                rotation={-90}
                onClick={clickUp}
                position={{ top: '15px', left: '50%', transform: 'translateX(-50%)' } as any}
                isTouch={isTouch}
              />
            )}
            {!onGoodbye && (
              <Arrow
                key="down"
                rotation={90}
                onClick={clickDown}
                position={{ bottom: isTouch ? '80px' : '35px', left: '50%', transform: 'translateX(-50%)' } as any}
                isTouch={isTouch}
              />
            )}
          </>
        )
      })()}
      {!isMobileScreen && !isTouch && (() => {
        const special = getSpecialSlide()
        const showLeft = special !== 'first'
        const showRight = special !== 'thankYou'
        return (
          <>
            {showLeft && (
              <Arrow
                key="left"
                rotation={180}
                onClick={clickLeft}
                position={{ top: 'calc(50% - 35px)', left: '15px' }}
                isTouch={isTouch}
              />
            )}
            {showRight && special === 'trendIntro' && (
              <motion.button
                key="right-pill"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  boxShadow: [
                    '0 0 0px rgba(140,0,28, 0)',
                    '0 0 16px rgba(140,0,28, 0.45)',
                    '0 0 0px rgba(140,0,28, 0)',
                  ],
                }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                whileHover={{ scale: 1.03 }}
                transition={{
                  opacity: { duration: 0.6 },
                  boxShadow: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                }}
                onClick={(e) => { e.stopPropagation(); clickRight() }}
                className="no-custom-cursor"
                style={{
                  position: 'fixed',
                  top: 'calc(50% - 28px)',
                  right: '20px',
                  zIndex: 50,
                  // "See the Trends" — Anthem red with cream text (2026-12-16)
                  background: '#8C001C',
                  border: 'none',
                  borderRadius: 14,
                  cursor: 'pointer',
                  padding: '15px 22px 15px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  color: '#E3DDCA',
                }}
              >
                <span className="ah-btn-text" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>
                  See the Trends
                </span>
                <motion.svg
                  width="20"
                  height="20"
                  viewBox="0 0 120 120"
                  fill="none"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <line x1="-30" y1="60" x2="100" y2="60" stroke="white" strokeWidth="5" strokeLinecap="round" />
                  <line x1="100" y1="60" x2="54" y2="14" stroke="white" strokeWidth="5" strokeLinecap="round" />
                  <line x1="100" y1="60" x2="54" y2="106" stroke="white" strokeWidth="5" strokeLinecap="round" />
                </motion.svg>
              </motion.button>
            )}
            {showRight && special !== 'trendIntro' && (
              <Arrow
                key="right"
                rotation={0}
                onClick={clickRight}
                position={{ top: 'calc(50% - 35px)', right: '15px' }}
              />
            )}
          </>
        )
      })()}
    </AnimatePresence>
  )
}
