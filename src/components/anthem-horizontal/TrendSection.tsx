'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import { motion } from 'framer-motion'
import type { TrendSection as TrendSectionType, DataStat } from '@/sanity/types'
import { AnimatedBg } from './AnimatedBg'
import { InterviewVideo } from './InterviewVideo'
import { ProjectCards } from './ProjectCards'
import { urlFor } from '@/sanity/image'
import { assetPath } from '@/lib/assetPath'

// Use Next.js basePath from config — works at build time for static export
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Runtime basePath hook for client-side rendering
function useBasePath() {
  const [bp, setBp] = useState(basePath)
  useEffect(() => {
    // Detect from current page URL if the env var was empty at build time
    if (!bp && typeof window !== 'undefined') {
      const match = window.location.pathname.match(/^(\/preview\/[^/]+)/)
      if (match) setBp(match[1])
    }
  }, [bp])
  return bp
}


// One accent for every trend: this report keeps to dark, yellow and cream (2026-12-16).
export const TREND_COLORS = ['var(--ah-accent)']



function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') return window.matchMedia('(max-width: 768px)').matches
    return false
  })
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    setIsMobile(mq.matches)
    // If mobile, immediately clear any scroll locks that may have been set
    if (mq.matches) {
      document.body.style.overflow = ''
      document.documentElement.classList.remove('snap-active')
    }
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isMobile
}

/** `slideOffset`: the desktop slide number of the first trend (slides before it vary with the CMS content). */
export function TrendSection({ section, index, forceMobile, slideOffset = 4 }: { section: TrendSectionType; index: number; forceMobile?: boolean; slideOffset?: number }) {
  const _isMobile = useIsMobile()
  const isMobile = forceMobile || _isMobile
  const resolvedBasePath = useBasePath()
  const trendColor = TREND_COLORS[index % TREND_COLORS.length]

  // Quotes — from CMS, respecting toggle
  const allQuotes = (section.showQuotes !== false && section.expertQuotes) ? section.expertQuotes : []
  const quotes = allQuotes.slice(0, 3)

  // Data module — from CMS, respecting toggle
  const dataStats = section.showData !== false && section.dataStats && section.dataStats.length > 0
    ? section.dataStats
    : undefined
  const dataHeadline = section.dataHeadline || section.dataContext
  const dataSubheadline = section.dataSubheadline
  // Anthem: a trend's stat can be a single big number + sentence (Data Headline / Subheadline) with no bars.
  const hasStatOnly = section.showData === true && !dataStats && !!(dataHeadline || dataSubheadline)
  const hasData = (!!dataStats && dataStats.length > 0) || hasStatOnly

  // Video — from CMS trendVideo (primary) or legacy videoType/videoUrl fields
  const videoConfig = section.showVideo && section.videoUrl
    ? {
        type: (section.videoType || 'youtube') as 'local' | 'youtube',
        src: section.videoType === 'local' ? `${resolvedBasePath}${section.videoUrl}` : section.videoUrl,
      }
    : undefined
  const hasVideo = section.showVideo !== false && (!!section.trendVideo || !!videoConfig)

  // Build ordered module list based on CMS moduleOrder
  const defaultOrder = ['data', 'quotes', 'video']
  const rawOrder = section.moduleOrder && section.moduleOrder.length > 0
    ? section.moduleOrder.map((m) => typeof m === 'string' ? m : m.module).filter(Boolean)
    : []
  const moduleOrder = rawOrder.length > 0 ? rawOrder : defaultOrder

  // Build phase list: always starts with 'title', then ordered modules
  // Standout projects with images get their own step as image cards (2026-12-17), placed by the CMS Module Order
  // ("Project Cards"; at the end if it isn't listed). Without images they stay a text list on the title step.
  const projectCards = section.showFeaturedProjects !== false ? (section.featuredProjects || []).filter((p) => p.image) : []
  const hasProjectCards = projectCards.length > 0
  const titlePhoto = section.sectionImages?.[0]
  // Second CMS image: photo beside the stat on the "What Moved the Needle" step (2026-12-18)
  const statPhoto = section.sectionImages?.[1]

  type PhaseType = 'title' | 'data' | 'quote' | 'projects' | 'video'
  const phaseList: PhaseType[] = ['title']
  for (const mod of moduleOrder) {
    if (mod === 'data' && hasData) phaseList.push('data')
    if (mod === 'quotes') {
      for (let q = 0; q < quotes.length; q++) phaseList.push('quote')
    }
    if (mod === 'video' && hasVideo) phaseList.push('video')
    if (mod === 'projects' && hasProjectCards) phaseList.push('projects')
  }
  if (hasProjectCards && !phaseList.includes('projects')) phaseList.push('projects')

  const totalPhases = phaseList.length
  const dataPhase = phaseList.indexOf('data')
  const quoteStartPhase = phaseList.indexOf('quote')
  const lastQuotePhase = phaseList.lastIndexOf('quote')
  const projectsPhase = phaseList.indexOf('projects')
  const videoPhase = phaseList.indexOf('video')
  const [phase, setPhase] = useState(0)
  const stepKind = phaseList[phase] === 'quote' ? `quote-${phase - quoteStartPhase + 1}` : phaseList[phase]
  const [isActive, setIsActive] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [videoClosed, setVideoClosed] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)
  const lockRef = useRef(false)
  const enterCooldownRef = useRef(false)

  // Track when this section is the active slide (desktop only)
  // Use both IntersectionObserver AND container data-active-trend for reliability
  useEffect(() => {
    if (isMobile) return
    const el = sectionRef.current
    if (!el) return

    function checkActive() {
      const container = document.getElementById('trends')
      if (!container) return
      // The trend's slide index = its position after the slides that come before the trends
      const activeSlideIndex = parseInt(container.getAttribute('data-active-trend') || '0', 10)
      const mySlideIndex = index + slideOffset
      const shouldBeActive = activeSlideIndex === mySlideIndex
      setIsActive(shouldBeActive)
      if (shouldBeActive) {
        enterCooldownRef.current = true
        setTimeout(() => { enterCooldownRef.current = false }, 800)
        setVideoClosed(false)
      }
    }

    // Check immediately and on attribute changes
    checkActive()
    const observer = new MutationObserver(checkActive)
    const container = document.getElementById('trends')
    if (container) observer.observe(container, { attributes: true, attributeFilter: ['data-active-trend'] })

    return () => observer.disconnect()
  }, [])

  const advancePhase = useCallback(() => {
    if (lockRef.current) return
    if (phase < totalPhases - 1) {
      lockRef.current = true
      const nextPhase = phase + 1
      // Skip video if it was closed — go straight to next trend
      if (hasVideo && nextPhase === videoPhase && videoClosed) {
        setCompleted(true)
        setTimeout(() => { lockRef.current = false }, 600)
        window.dispatchEvent(new CustomEvent('trend-next-or-exit'))
        return
      }
      setPhase(nextPhase)
      if (nextPhase === totalPhases - 1) {
        setCompleted(true)
      }
      setTimeout(() => { lockRef.current = false }, 600)
    } else if (phase === totalPhases - 1) {
      // Already on last phase — go to next trend or exit
      window.dispatchEvent(new CustomEvent('trend-next-or-exit'))
    }
  }, [phase, totalPhases, hasVideo, videoClosed])

  const retreatPhase = useCallback(() => {
    if (lockRef.current) return
    if (phase > 0) {
      lockRef.current = true
      setPhase((p) => p - 1)
      setTimeout(() => { lockRef.current = false }, 600)
      return true
    }
    // At phase 0 — go to previous trend
    if (index > 0) {
      window.dispatchEvent(new Event('trend-prev'))
    }
    return false
  }, [phase, index])

  // Lock scrolling while inside an incomplete trend (desktop only)
  useEffect(() => {
    if (!isActive || isMobile) return
    document.documentElement.classList.remove('snap-active')
    return () => {}
  }, [isActive, phase, isMobile])

  // Expose advance/retreat for click-to-navigate (via custom events, desktop only)
  const mySlideIndex = index + slideOffset
  useEffect(() => {
    if (!isActive || isMobile) return
    function handleAdvance(e: Event) {
      const detail = (e as CustomEvent).detail
      if (detail?.slideIndex !== undefined && detail.slideIndex !== mySlideIndex) return
      advancePhase()
    }
    function handleRetreat() { retreatPhase() }
    window.addEventListener('trend-advance', handleAdvance)
    window.addEventListener('trend-retreat', handleRetreat)
    return () => {
      window.removeEventListener('trend-advance', handleAdvance)
      window.removeEventListener('trend-retreat', handleRetreat)
    }
  }, [isActive, advancePhase, retreatPhase])

  // Touch swipe support (desktop horizontal carousel only — mobile uses vertical scroll)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => {
    if (!isActive || isMobile) return
    const el = sectionRef.current
    if (!el) return

    function handleTouchStart(e: TouchEvent) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }

    function handleTouchEnd(e: TouchEvent) {
      if (!touchStartRef.current) return
      const dx = e.changedTouches[0].clientX - touchStartRef.current.x
      const dy = e.changedTouches[0].clientY - touchStartRef.current.y
      touchStartRef.current = null

      // Only handle horizontal swipes (dx > dy)
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return

      if (dx < 0) {
        // Swipe left = advance
        advancePhase()
      } else {
        // Swipe right = retreat
        retreatPhase()
      }
    }

    el.addEventListener('touchstart', handleTouchStart, { passive: true })
    el.addEventListener('touchend', handleTouchEnd, { passive: true })
    return () => {
      el.removeEventListener('touchstart', handleTouchStart)
      el.removeEventListener('touchend', handleTouchEnd)
    }
  }, [isActive, advancePhase, retreatPhase])

  // Reset to phase 0 when navigating via subnav (desktop only)
  useEffect(() => {
    if (isMobile) return
    function handleReset(e: Event) {
      const detail = (e as CustomEvent).detail
      // Reset this trend if specifically targeted, or if reset-all
      if (detail?.index === index || detail?.all) {
        setPhase(0)
        setCompleted(false)
        setVideoClosed(false)
      }
    }
    window.addEventListener('trend-reset-phase', handleReset)
    return () => window.removeEventListener('trend-reset-phase', handleReset)
  }, [index])

  // ── Mobile: vertical stacked layout ──
  if (isMobile) {
    return (
      <div
        ref={sectionRef}
        id={`mobile-trend-${index}`}
        data-mobile-trend={index}
        data-nav-id={`mobile-trend-${index}`}
        style={{
          padding: '60px 20px',
          position: 'relative',
          overflow: 'hidden',
          borderTop: index > 0 ? '1px solid color-mix(in srgb, var(--ah-text) 8%, transparent)' : 'none',
        }}
      >
        <AnimatedBg variant={index} />

        <div style={{ maxWidth: 1000, width: '100%', margin: '0 auto', position: 'relative' }}>
          {/* Title + Body + Projects */}
          <PhaseTitle
            title={section.trendTitle}
            body={section.trendBody}
            featuredProjects={section.showFeaturedProjects !== false && !hasProjectCards ? section.featuredProjects : undefined}
            index={index}
            color={trendColor}
            isMobile={true}
          />

          {/* Modules — rendered in CMS-defined order */}
          {[...moduleOrder, ...(moduleOrder.includes('projects') ? [] : ['projects'])].map((mod) => {
            if (mod === 'data' && hasData) return (
              <div key="data" style={{ marginTop: 48 }}>
                <PhaseData
                  stats={dataStats ?? []}
                  eyebrow={section.dataEyebrow}
                  headline={dataHeadline}
                  subheadline={dataSubheadline}
                  color={trendColor}
                  isActive={true}
                  isMobile={true}
                />
              </div>
            )
            if (mod === 'quotes' && quotes.length > 0) return (
              <div key="quotes" style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 32 }}>
                {quotes.map((quote, i) => (
                  <div key={i}>
                    <QuoteMark size={40} seed={quote.name} order={index + i} />
                    <div data-content className="ah-type-quote" style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--ah-text)', marginBottom: 12 }}>
                      <div className="report-links [&_p]:inline">
                        <PortableText value={quote.quoteText} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {(quote.headshot || quote.headshotUrl) ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={quote.headshot ? urlFor(quote.headshot).width(100).height(100).fit('crop').url() : `${resolvedBasePath}${quote.headshotUrl}`}
                          alt={quote.name}
                          style={{
                            width: 36, height: 36, borderRadius: '50%',
                            objectFit: 'cover', objectPosition: 'center 20%',
                            flexShrink: 0, border: `2px solid ${trendColor}`,
                          }}
                        />
                      ) : (
                        <div style={{ width: 24, height: 2, background: trendColor, borderRadius: 2 }} />
                      )}
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--ah-text)' }}>
                          {quote.linkedInUrl ? (
                            <a href={quote.linkedInUrl} target="_blank" rel="noopener noreferrer" className="ah-quote-name" aria-label={`${quote.name} on LinkedIn`}>{quote.name}</a>
                          ) : quote.name}
                        </p>
                        {quote.title && <p style={{ fontSize: 11, color: 'var(--ah-text-muted)', marginTop: 2 }}>{quote.title}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
            if (mod === 'projects' && hasProjectCards) return (
              <div key="projects" style={{ marginTop: 48 }}><ProjectCards projects={projectCards} /></div>
            )
            if (mod === 'video' && hasVideo && section.trendVideo) return (
              <div key="video" style={{ marginTop: 48 }}>

                <InterviewVideo video={section.trendVideo} label={section.videoFeatureLabel} stacked />
              </div>
            )
            if (mod === 'video' && hasVideo && videoConfig) return (
            <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '100%', maxWidth: 400, position: 'relative' }}>
                {(() => {
                  // CMS trendVideo (primary)
                  if (section.trendVideo) {
                    const tv = section.trendVideo
                    const isYT = tv.sourceType === 'youtube'
                    const ytId = isYT && tv.youtubeUrl
                      ? tv.youtubeUrl.match(/(?:v=|\/embed\/|youtu\.be\/)([^&?#]+)/)?.[1]
                      : null
                    const cssAR = tv.aspectRatio.replace(':', ' / ')
                    return isYT && ytId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        style={{ width: '100%', aspectRatio: cssAR, borderRadius: 8, border: '1px solid color-mix(in srgb, var(--ah-text) 12%, transparent)' }}
                      />
                    ) : (
                      <video
                        src={`${tv.videoFile?.url}#t=0.1`}
                        controls
                        playsInline
                        preload="metadata"
                        style={{ width: '100%', aspectRatio: cssAR, borderRadius: 8, border: '1px solid color-mix(in srgb, var(--ah-text) 12%, transparent)' }}
                      />
                    )
                  }
                  // Legacy videoConfig fallback
                  if (videoConfig) {
                    return videoConfig.type === 'youtube' ? (() => {
                      const youtubeId = videoConfig.src.match(/(?:v=|\/embed\/|youtu\.be\/)([^&?#]+)/)?.[1]
                      return youtubeId ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                          allow="autoplay; encrypted-media"
                          allowFullScreen
                          style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 8, border: '1px solid color-mix(in srgb, var(--ah-text) 12%, transparent)' }}
                        />
                      ) : null
                    })() : (
                      <video
                        src={`${videoConfig.src}#t=0.1`}
                        controls
                        playsInline
                        preload="metadata"
                        style={{ width: '100%', borderRadius: 8, border: '1px solid color-mix(in srgb, var(--ah-text) 12%, transparent)' }}
                      />
                    )
                  }
                  return null
                })()}
              </div>
              {/* Caption on mobile */}
              {section.trendVideo && (
                <div style={{ width: '100%', maxWidth: 400, marginTop: 12, paddingTop: 10, borderTop: `2px solid ${trendColor}` }}>
                  <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--ah-text)', margin: 0 }}>{section.trendVideo.name}</p>
                  {section.trendVideo.title && <p style={{ fontSize: 12, color: 'var(--ah-text-muted)', margin: '2px 0 0' }}>{section.trendVideo.title}</p>}
                  {section.trendVideo.description && <p style={{ fontSize: 13, color: 'var(--ah-text-muted)', lineHeight: 1.5, margin: '6px 0 0' }}>{section.trendVideo.description}</p>}
                </div>
              )}
            </div>
            )
            return null
          })}
        </div>
      </div>
    )
  }

  // ── Desktop: horizontal carousel with phases ──
  return (
    <div
      data-trend-active={isActive ? 'true' : undefined}
      data-trend-completed={completed ? 'true' : undefined}
      data-trend-total-phases={totalPhases}
      data-trend-index={index}
      data-trend-phase={phase}
      data-video-step={hasVideo && phase === videoPhase ? 'true' : undefined}
      data-runhead={phase > 0 ? 'true' : undefined}
      data-step-kind={stepKind}
      className="ah-trend"
      ref={sectionRef}
      style={{
        width: '100vw',
        height: '100vh',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'safe center',
        padding: '0 60px 50px',
        position: 'relative',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      <AnimatedBg variant={index} />

      {/* Running header (team feedback 2026-12-17): after the first step, the trend number and title stay at the top
          while the stat, quotes, video and projects change below it. Space for it is kept on every step (anthem.css). */}
      <div className="ah-runhead" aria-hidden={phase === 0}>
        <span className="ah-runhead-n">Trend {index + 1}</span>
        <span className="ah-runhead-t">{section.trendTitle}</span>
      </div>

      <div className="ah-steps" style={{ maxWidth: 1000, width: '100%', margin: '0 auto', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100%' }}>

        {/* Page 0: Title + Body — always rendered */}
        <motion.div
          animate={{ opacity: phase === 0 ? 1 : 0, x: phase === 0 ? 0 : -200 }}
          transition={stepTransition(phase === 0)}
          className={titlePhoto ? 'ah-title-with-photo' : undefined}
          style={{
            position: phase === 0 ? 'relative' : 'absolute',
            top: phase === 0 ? 0 : 12,
            left: 0, right: 0,
            bottom: phase === 0 ? undefined : 0,
            pointerEvents: phase === 0 ? 'auto' : 'none',
          }}
        >
          <PhaseTitle
            title={section.trendTitle}
            body={section.trendBody}
            featuredProjects={section.showFeaturedProjects !== false && !hasProjectCards ? section.featuredProjects : undefined}
            index={index}
            color={trendColor}
          />
        </motion.div>

        {/* Data module phase */}
        {hasData && (
          <motion.div
            animate={{
              opacity: phase === dataPhase ? 1 : 0,
              x: phase < dataPhase ? 200 : phase > dataPhase ? -200 : 0,
            }}
            transition={stepTransition(phase === dataPhase)}
            className={statPhoto ? 'ah-stat-with-photo' : undefined}
            style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              pointerEvents: phase === dataPhase ? 'auto' : 'none',
            }}
          >
            <PhaseData
              stats={dataStats ?? []}
              eyebrow={section.dataEyebrow}
              headline={dataHeadline}
              subheadline={dataSubheadline}
              color={trendColor}
              isActive={phase === dataPhase}
            />
          </motion.div>
        )}

        {/* Quote pages — each always rendered, accumulating on screen */}
        {quotes.map((quote, i) => {
          const quotePhase = quoteStartPhase + i
          const isCurrentPage = phase === quotePhase
          const isVisible = phase >= quotePhase && phase <= lastQuotePhase
          // Past the quotes (project cards, video): the quotes clear away
          const isVideoPhase = phase > lastQuotePhase
          const visibleCount = Math.max(0, Math.min(phase - quoteStartPhase + 1, quotes.length))
          const position = visibleCount - (i + 1)

          return (
            <div
              key={`quote-wrapper-${i}`}
              style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                pointerEvents: isCurrentPage ? 'auto' : 'none',
              }}
            >
              <PhaseQuote
                quote={quote}
                position={position}
                visibleCount={visibleCount}
                isNew={phase === quotePhase}
                visible={isVisible || isVideoPhase}
                videoActive={isVideoPhase}
                color={trendColor}
                markOrder={index + i}
              />
            </div>
          )
        })}
      </div>

      {/* Title-step photo (2026-12-18): the trend's first CMS image, tilted with rounded corners on the right */}
      {titlePhoto && (
        <motion.div
          className="ah-title-photo"
          aria-hidden="true"
          animate={{ opacity: phase === 0 ? 1 : 0, x: phase === 0 ? 0 : -200, rotate: 8 }}
          transition={stepTransition(phase === 0)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- sized by the Sanity CDN */}
          <img src={urlFor(titlePhoto).width(900).height(900).fit('crop').auto('format').url()} alt="" />
        </motion.div>
      )}

            {statPhoto && hasData && (
        <motion.div
          className="ah-title-photo ah-stat-photo"
          aria-hidden="true"
          initial={false}
          animate={{ opacity: phase === dataPhase ? 1 : 0, x: phase < dataPhase ? 200 : phase > dataPhase ? -200 : 0, rotate: 8 }}
          transition={stepTransition(phase === dataPhase)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- sized by the Sanity CDN */}
          <img src={urlFor(statPhoto).width(900).height(900).fit('crop').auto('format').url()} alt="" />
        </motion.div>
      )}

      {/* Standout projects — image cards */}
      {hasProjectCards && (
        <motion.div
          animate={{ opacity: phase === projectsPhase ? 1 : 0, x: phase < projectsPhase ? 200 : phase > projectsPhase ? -200 : 0 }}
          transition={stepTransition(phase === projectsPhase)}
          className="ah-step-abs"
          style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
            pointerEvents: phase === projectsPhase ? 'auto' : 'none',
            zIndex: 15,
          }}
        >
          <ProjectCards projects={projectCards} active={isActive && phase === projectsPhase} />
        </motion.div>
      )}

      {/* Video page — always rendered if trend has video */}
      {hasVideo && section.trendVideo && (
        <motion.div
          animate={{
            opacity: phase === videoPhase ? 1 : 0,
            x: phase > videoPhase ? -200 : 0,
          }}
          transition={stepTransition(phase === videoPhase)}
          className="ah-step-abs"
          style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: phase === videoPhase ? 'auto' : 'none',
            zIndex: 20,
          }}
        >
          <InterviewVideo
            video={section.trendVideo!}
            label={section.videoFeatureLabel}
            active={isActive && phase === videoPhase}
          />
        </motion.div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Phase: Title + Body                                                */
/* ------------------------------------------------------------------ */

function PhaseTitle({
  title,
  body,
  featuredProjects,
  index,
  color,
  isMobile,
}: {
  title: string
  body?: any[]
  featuredProjects?: { title: string; url?: string }[]
  index: number
  color: string
  isMobile?: boolean
}) {
  // Strip emojis from title
  const cleanTitle = title.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').trim()
  const trendNumber = String(index + 1) // plain numbers, never "01"

  return (
    <div style={{ position: 'relative' }}>


      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Eyebrow with trend number */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
          <span
            style={{
              fontSize: 11,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: color,
              fontWeight: 500,
            }}
          >
            Trend {trendNumber}
          </span>
          <div style={{ width: 60, height: 2, background: color, borderRadius: 2 }} />
        </div>

        {/* Title — large, editorial */}
        <h2
          style={{
            fontSize: isMobile ? 28 : 48,
            fontWeight: 400,
            color: 'var(--ah-text)',
            lineHeight: isMobile ? '36px' : '58px',
            letterSpacing: isMobile ? '-1px' : '-2px',
            marginBottom: isMobile ? 24 : 32,
            maxWidth: '100%',
          }}
        >
          {cleanTitle}
        </h2>

        {/* Divider line */}
        <div
          style={{
            width: 80,
            height: 1,
            background: 'color-mix(in srgb, var(--ah-text) 14%, transparent)',
            marginBottom: 32,
          }}
        />

        {/* Body — two column feel with narrower text */}
        {body && (
          <div style={{ display: 'flex', gap: isMobile ? 0 : 60 }}>
            <div
              data-content
              style={{
                fontSize: isMobile ? 15 : 16,
                lineHeight: '28px',
                color: 'var(--ah-text)',
                maxWidth: '100%',
                flex: isMobile ? '1 1 auto' : '0 0 auto',
                minWidth: 0,
              }}
            >
              <div className="report-links [&_p]:mb-4">
                <PortableText value={body} />
              </div>

              {/* Featured projects */}
              {featuredProjects && featuredProjects.length > 0 && (
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid color-mix(in srgb, var(--ah-text) 8%, transparent)' }}>
                  <p style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: color, fontWeight: 500, marginBottom: isMobile ? 12 : 8 }}>
                    Standout Projects
                  </p>
                  {isMobile ? (
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {featuredProjects.map((project, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 4, height: 4, borderRadius: '50%', background: color, flexShrink: 0 }} />
                          {project.url ? (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="report-link"
                              style={{ color: 'var(--ah-text)', fontWeight: 500, fontSize: 14, lineHeight: 1.4 }}
                            >
                              {project.title}
                            </a>
                          ) : (
                            <span style={{ color: 'var(--ah-text)', fontSize: 14 }}>{project.title}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: 14, color: 'var(--ah-text-muted)', lineHeight: 1.6 }}>
                      {featuredProjects.map((project, i) => (
                        <span key={i}>
                          {i > 0 && '  ·  '}
                          {project.url ? (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="report-link"
                              style={{ color: 'var(--ah-text)', fontWeight: 500 }}
                            >
                              {project.title}
                            </a>
                          ) : (
                            <span style={{ color: 'var(--ah-text)' }}>{project.title}</span>
                          )}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Phase: Quote                                                       */
/* ------------------------------------------------------------------ */

// Positions for quotes as they accumulate
// Counter-clockwise: newest enters right-center, older ones rotate left and up
// Quote-mark sticker (2026-12-17): the designer's quotation marks. Colours alternate within each trend (lilac/maroon,
// cream/blue, …) so every trend shows both, and the starting colour alternates from trend to trend; each mark has a
// slight tilt taken from the author's name. Same on every visit, there from the first frame.
function QuoteMark({ size, seed, order }: { size: number; seed: string; order: number }) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const variant = order % 2 === 0 ? 'lilac' : 'blue'
  const tilt = (h % 13) - 6
  return (
    <div className="ah-quote-mark" style={{ width: size, height: size * 0.99 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
      <img src={assetPath(`/anthem-horizontal/quote-${variant}.svg`)} alt="" aria-hidden="true" style={{ transform: `rotate(${tilt}deg)` }} />
    </div>
  )
}

// Step changes (2026-12-17): the outgoing step clears quickly, then the incoming one arrives, so two steps never
// overlap on screen.
const EASE = [0.23, 1, 0.32, 1] as const
function stepTransition(arriving: boolean) {
  return arriving ? { duration: 0.5, delay: 0.22, ease: EASE } : { duration: 0.22, ease: EASE }
}

function getQuoteLayout(position: number, visibleCount: number) {
  if (visibleCount === 1) {
    return { top: '50%', left: 'calc(50% - 103px)', xOffset: '-50%', yOffset: '-50%', scale: 1, opacity: 1, maxWidth: 'min(87vw, 1195px)' }
  }
  if (visibleCount === 2) {
    if (position === 0) {
      return { top: '45%', left: 'calc(50% - 103px)', xOffset: '-50%', yOffset: '-50%', scale: 1, opacity: 1, maxWidth: 'min(87vw, 1195px)' }
    }
    return { top: '20%', left: '0%', xOffset: '0%', yOffset: '0%', scale: 0.8, opacity: 0.35, maxWidth: 'min(35vw, 500px)' }
  }
  // 3 quotes
  if (position === 0) {
    return { top: '2%', left: 'calc(50% - 103px)', xOffset: '-50%', yOffset: '0%', scale: 1, opacity: 1, maxWidth: 'min(87vw, 1195px)' }
  }
  if (position === 1) {
    return { top: '57%', left: 'calc(35% - 50px)', xOffset: '-50%', yOffset: '-50%', scale: 0.8, opacity: 0.35, maxWidth: 'min(65vw, 900px)' }
  }
  return { top: '20%', left: '0%', xOffset: '0%', yOffset: '0%', scale: 0.8, opacity: 0.35, maxWidth: 'min(35vw, 500px)' }
}

function PhaseQuote({
  quote,
  position,
  visibleCount,
  isNew,
  visible = false,
  videoActive = false,
  color,
  isMobile,
  markOrder = 0,
}: {
  quote: { name: string; title?: string; quoteText: any[]; linkedInUrl?: string; headshot?: any; headshotUrl?: string }
  /** Trend number + quote number: picks the quote-mark colour so both colours appear in every trend. */
  markOrder?: number
  position: number
  visibleCount: number
  isNew: boolean
  visible?: boolean
  videoActive?: boolean
  color: string
  isMobile?: boolean
}) {
  const layout = getQuoteLayout(position, visibleCount)
  const isLatest = position === 0

  // When video is active, all quotes dim further and the newest shrinks too
  const finalOpacity = !visible ? 0 : videoActive ? 0 : layout.opacity
  const finalScale = videoActive && isLatest ? 0.8 : layout.scale

  const isNewest = position === 0
  // Resolve headshot: prefer Sanity image upload, fall back to URL path
  const bp = typeof window !== 'undefined' ? (window.location.pathname.match(/^(\/preview\/[^/]+)/)?.[1] || basePath) : basePath
  const resolvedHeadshot = quote.headshot
    ? urlFor(quote.headshot).width(250).height(250).fit('crop').url()
    : quote.headshotUrl
      ? `${bp}${quote.headshotUrl}`
      : undefined
  const hasImage = !!resolvedHeadshot

  // Attribution line (shared)
  const attributionLine = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {hasImage && !isNewest && !isMobile ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={resolvedHeadshot}
          alt={quote.name}
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            flexShrink: 0,
            border: `2px solid ${color}`,
          }}
        />
      ) : hasImage && isMobile ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={resolvedHeadshot}
          alt={quote.name}
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            flexShrink: 0,
            border: `2px solid ${color}`,
          }}
        />
      ) : (
        <div style={{ width: 40, height: 2, background: color, borderRadius: 2 }} />
      )}
      <div>
        <p style={{ fontSize: isMobile ? 14 : 16, fontWeight: 500, color: 'var(--ah-text)' }}>
          {quote.linkedInUrl ? (
            <a href={quote.linkedInUrl} target="_blank" rel="noopener noreferrer" className="ah-quote-name" aria-label={`${quote.name} on LinkedIn`}>{quote.name}</a>
          ) : quote.name}
        </p>
        {quote.title && (
          <p style={{ fontSize: isMobile ? 11 : 13, color: 'var(--ah-text-muted)', marginTop: 2 }}>{quote.title}</p>
        )}
      </div>
    </div>
  )

  // When it's the only quote on screen it shows large, and shrinks as the next ones arrive (team feedback 2026-12-17).
  const solo = !isMobile && isNewest && visibleCount === 1 && !videoActive

  // Desktop newest quote with large image: image to the left, everything else to the right
  const quoteContent = !isMobile && isNewest && hasImage ? (
    <div className={`ah-quote-main${solo ? ' is-solo' : ''}`} style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
      {/* Large portrait — centered vertically against the whole quote block */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolvedHeadshot}
        alt={quote.name}
        className="ah-quote-portrait"
        style={{
          width: 125,
          height: 125,
          borderRadius: '50%',
          objectFit: 'cover',
          objectPosition: 'center 20%',
          flexShrink: 0,
          border: `3px solid ${color}`,
        }}
      />

      {/* Quote mark + text + attribution */}
      <div style={{ flex: 1 }}>
        <QuoteMark size={solo ? 76 : 56} seed={quote.name} order={markOrder} />
        <div data-content className="ah-type-quote ah-quote-text" style={{ fontSize: 19, lineHeight: 1.45, color: 'var(--ah-text)', fontWeight: 400, marginBottom: 20 }}>
          <div className="report-links [&_p]:inline">
            <PortableText value={quote.quoteText} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 2, background: color, borderRadius: 2 }} />
          <div>
            <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--ah-text)' }}>
              {quote.linkedInUrl ? (
                <a href={quote.linkedInUrl} target="_blank" rel="noopener noreferrer" className="ah-quote-name" aria-label={`${quote.name} on LinkedIn`}>{quote.name}</a>
              ) : quote.name}
            </p>
            {quote.title && <p style={{ fontSize: 13, color: 'var(--ah-text-muted)', marginTop: 2 }}>{quote.title}</p>}
          </div>
        </div>
      </div>
    </div>
  ) : (
    <>
      {/* Quote mark */}
      <QuoteMark size={isMobile ? 44 : 48} seed={quote.name} order={markOrder} />
      {/* Quote text */}
      <div data-content className="ah-type-quote" style={{ fontSize: isMobile ? 16 : 19, lineHeight: isMobile ? 1.5 : 1.45, color: 'var(--ah-text)', fontWeight: 400, marginBottom: isMobile ? 14 : 20 }}>
        <div className="report-links [&_p]:inline">
          <PortableText value={quote.quoteText} />
        </div>
      </div>
      {attributionLine}
    </>
  )

  if (isMobile) {
    // Mobile: only show the current (newest) quote, centered
    const mobileOpacity = !visible ? 0 : isLatest ? 1 : 0.2
    return (
      <motion.div
        initial={isNew ? { opacity: 0, x: 100 } : false}
        animate={{ opacity: mobileOpacity, x: 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        style={{
          position: 'absolute',
          top: '5%',
          left: 0,
          right: 0,
          padding: '0 4px',
          transform: isLatest ? 'none' : 'scale(0.85)',
          transformOrigin: 'top center',
          pointerEvents: isLatest ? 'auto' : 'none',
        }}
      >
        {quoteContent}
      </motion.div>
    )
  }

  // Webby Entrant Report motion (2026-12-18): the new quote slides in from the right while the earlier ones glide to
  // their corner spots and dim, all at once. The lone first quote is the same text block scaled up (not re-set in a
  // bigger font), so it shrinks smoothly with no rewrapping when the next quote arrives.
  // A little less enlargement on short laptop screens so the block clears the nav bar
  // Wider block, gentler enlargement (2026-12-18): the lone first quote spans most of the slide's width so its lines
  // aren't narrow; on short laptop screens it's barely enlarged so it clears the nav bar.
  const shortScreen = typeof window !== 'undefined' && window.innerHeight <= 800
  const SOLO_SCALE = shortScreen ? 1.2 : 1.24
  const SOLO_WIDTH = shortScreen ? 'min(720px, 72%)' : 'min(760px, 76%)'
  // While hidden, wait in the shape it will appear in, so it never rewraps as it fades in: the first quote waits as
  // the big centred block, the others as the newest-quote width.
  const upcomingSolo = !visible && visibleCount === 0 && position === -1
  const big = solo || upcomingSolo
  const place = !visible && !upcomingSolo ? getQuoteLayout(0, 2) : layout
  // Scaling from the top-left corner: shift by half the scaled size to keep the block centred.
  const soloShift = `-${(SOLO_SCALE / 2) * 100}%`
  return (
    <motion.div
      initial={isNew ? { opacity: 0, x: big ? '-52%' : '18%', y: big ? soloShift : '0%', top: big ? '50%' : place.top, left: big ? '50%' : place.left, scale: big ? SOLO_SCALE : 1, maxWidth: big ? SOLO_WIDTH : place.maxWidth } : false}
      animate={{
        opacity: finalOpacity,
        scale: big ? SOLO_SCALE : finalScale,
        x: big ? soloShift : '0%',
        y: big ? soloShift : '0%',
        top: big ? '50%' : place.top,
        left: big ? '50%' : place.left,
        maxWidth: big ? SOLO_WIDTH : place.maxWidth,
      }}
      transition={{ duration: 0.7, ease: EASE }}
      // The big first quote takes a set width (an absolute block otherwise shrinks to its content)
      className={big ? 'ah-quote-block is-big' : 'ah-quote-block'}
      style={{ position: 'absolute', transformOrigin: 'top left', width: big ? SOLO_WIDTH : undefined }}
    >
      {quoteContent}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/*  Phase: Data Module — Editorial Spread                              */
/* ------------------------------------------------------------------ */

// Words wrapped in **double asterisks** in the CMS show as the yellow highlight (e.g. a trend's stat sentence).
function highlightStars(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <span key={i} className="ah-highlight">{part}</span> : part))
}

function PhaseData({
  stats,
  eyebrow,
  headline,
  subheadline,
  color,
  isActive,
  isMobile,
}: {
  stats: DataStat[]
  eyebrow?: string
  headline?: string
  subheadline?: string
  color: string
  isActive: boolean
  isMobile?: boolean
}) {
  const [hasAnimated, setHasAnimated] = useState(false)
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set())
  const [barWidths, setBarWidths] = useState<Record<number, boolean>>({})

  const maxValue = Math.max(...stats.map((s) => s.value))


  useEffect(() => {
    if (!isActive || hasAnimated) return
    setHasAnimated(true)

    stats.forEach((_, i) => {
      const delay = 100 + i * 120
      setTimeout(() => {
        setVisibleItems((prev) => new Set(prev).add(i))
      }, delay)
      setTimeout(() => {
        setBarWidths((prev) => ({ ...prev, [i]: true }))
      }, delay + 200)
    })
  }, [isActive, hasAnimated, stats])

  // No bars: the stat is one big number (headline) and its sentence (subheadline).
  if (stats.length === 0) {
    return (
      <div style={{ maxWidth: 820 }}>
        <div style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color, fontWeight: 500, marginBottom: isMobile ? 16 : 28 }}>
          {eyebrow || 'What Moved the Needle'}
        </div>
        {headline && (
          <div className="ah-type-number" style={{ fontSize: isMobile ? 64 : 'clamp(72px, 9vw, 132px)', lineHeight: 0.95, color, marginBottom: isMobile ? 16 : 24 }}>
            {headline}
          </div>
        )}
        {subheadline && (
          <p className="ah-type-statement" style={{ fontSize: isMobile ? 22 : 'clamp(24px, 2.4vw, 34px)', lineHeight: 1.25, color: 'var(--ah-text)', margin: 0 }}>
            {highlightStars(subheadline)}
          </p>
        )}
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        gap: isMobile ? 32 : 80,
        alignItems: 'center',
      }}
    >
      {/* Left — Header + Subheader */}
      <div>
        <div
          style={{
            fontSize: 11,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: color,
            fontWeight: 500,
            marginBottom: 24,
          }}
        >
          {eyebrow || 'What Moved the Needle'}
        </div>
        {headline && (
          <h2
            style={{
              fontSize: isMobile ? 24 : 42,
              fontWeight: 400,
              color: 'var(--ah-text)',
              lineHeight: 1.15,
              letterSpacing: isMobile ? '-0.5px' : '-1.5px',
              marginBottom: isMobile ? 12 : 20,
            }}
          >
            {headline}
          </h2>
        )}
        {subheadline && (
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.6,
              color: 'var(--ah-text)',
            }}
          >
            {highlightStars(subheadline)}
          </p>
        )}
      </div>

      {/* Right — Stats with bars */}
      <div>
        {stats.map((stat, i) => {
          const fillPct = (stat.value / maxValue) * 100
          const isVisible = visibleItems.has(i)
          const barExpanded = barWidths[i]

          return (
            <div
              key={i}
              style={{
                padding: '28px 0',
                borderBottom: i < stats.length - 1 ? '1px solid color-mix(in srgb, var(--ah-text) 6%, transparent)' : 'none',
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(16px)',
                transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Number */}
              <div
                style={{
                  fontSize: isMobile ? 40 : 64,
                  fontWeight: 400,
                  color: 'var(--ah-text)',
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '-0.03em',
                  marginBottom: 10,
                }}
              >
                {stat.value}%
              </div>

              {/* Bar */}
              <div
                style={{
                  height: 6,
                  background: 'color-mix(in srgb, var(--ah-text) 6%, transparent)',
                  borderRadius: 3,
                  overflow: 'hidden',
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    height: '100%',
                    borderRadius: 3,
                    background: color,
                    width: barExpanded ? `${fillPct}%` : '0%',
                    transition: 'width 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>

              {/* Label */}
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--ah-text)',
                  letterSpacing: 0.5,
                }}
              >
                {stat.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
