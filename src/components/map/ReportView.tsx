'use client'

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { Report } from '@/sanity/types'
import { AnalyticsScripts } from '@/components/AnalyticsScripts'
import { getMapReport } from './reports'
import { Landing } from './Landing'
import { TopBar } from './TopBar'
import { Ticker } from './Ticker'
import { PinnedTicker } from './sections/PinnedTicker'
import { GateWall } from './sections/GateWall'
import { gateMode } from './copy/gateMode'
import { MapStage } from './MapStage'
import { SignupGate } from './SignupGate'
import { useReportAccess } from './useReportAccess'
import { Question } from './sections/Question'
import { Method } from './sections/Method'
import { FieldFraming } from './sections/FieldFraming'
import { ReportSections } from './sections/ReportSections'
import { ClosingTakeaways } from './sections/ClosingTakeaways'
import { SectionNav } from './sections/SectionNav'
import { AboutAwards } from './sections/AboutAwards'
import { Credits } from './sections/Credits'
import { FieldPill } from './sections/FieldPill'
import { applyMapCopy } from './copy/applyMapCopy'
import { MapCopyContext } from './copy/context'
import { cmsImageUrl } from './copy/imageUrl'
import { richKit } from './copy/rich'
import { visibleContent } from './copy/visibleContent'
import { usePhone } from './sections/usePhone'
import './map.css'

/**
 * Interactive Map template. Reusable layout: a central visual with the
 * report's sections as stops around it. Report-specific pieces live in
 * ./reports/<key>/.
 */
export function ReportView({ report }: { report: Report }) {
  const base = getMapReport(report.slug.current)
  // Text from the CMS ("Interactive Map" tab) laid over the text in code; empty fields keep the code's.
  const mapCopy = report.mapCopy ?? null
  const phone = usePhone()
  const config = useMemo(
    () => ({ ...base, content: visibleContent(applyMapCopy(base.content, mapCopy, cmsImageUrl, richKit), process.env.NODE_ENV === 'development', phone) }),
    [base, mapCopy, phone],
  )
  const { hasAccess, grantAccess } = useReportAccess(report)
  const [showGate, setShowGate] = useState(false)
  // Until the reader clicks Explore (and signs up, if needed) the report isn't
  // on the page at all, so the landing can't be scrolled past (Anthem pattern).
  const [entered, setEntered] = useState(false)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  // A ticker item picked before the report is on the page (from the landing): opened once the reader is in.
  const [pendingTheme, setPendingTheme] = useState<string | null>(null)

  // Teaser gate (2026-12-03): everyone gets in; without access the report stops at a wall before `freeUntil`
  // (Section 1), and the sign-up form pops up there once. Jumping past the wall (ticker, nav) opens the form first.
  const { teaser, freeUntil } = gateMode(report.signupGateStyle, config.content)
  const locked = teaser && !hasAccess
  const [pendingTarget, setPendingTarget] = useState<string | null>(null)
  const openGate = useCallback(() => setShowGate(true), [])


  // Once in, scroll down to the opening question (the landing stays above it, so readers can scroll back up),
  // or, if they came in by tapping a ticker item, open that item's drawer on the map.
  useEffect(() => {
    if (!entered) return
    if (!pendingTheme) {
      if (!pendingTarget) document.getElementById('question')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    if (!hasAccess) return
    const t = window.setTimeout(() => {
      setSelectedId(pendingTheme)
      setPendingTheme(null)
    }, 300)
    return () => window.clearTimeout(t)
  }, [entered, pendingTheme, hasAccess]) // eslint-disable-line react-hooks/exhaustive-deps -- pendingTarget only matters at entry

  // After signing up from a jump (a nav section), go where the reader was headed.
  useEffect(() => {
    if (!hasAccess || !pendingTarget) return
    const t = window.setTimeout(() => {
      document.getElementById(pendingTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setPendingTarget(null)
    }, 300)
    return () => window.clearTimeout(t)
  }, [hasAccess, pendingTarget])

  // Ticker items open the drawer where that memory lives (Steve, 2026-12-03). A reader without access signs up first.
  const pickTheme = (theme: string) => {
    if (entered && hasAccess) return setSelectedId(theme)
    setPendingTheme(theme)
    if (!entered && (hasAccess || teaser)) setEntered(true)
    if (!hasAccess) setShowGate(true)
  }

  // Mock switch while Jordana and Steve compare: ?ticker=pinned (pinned to the bottom) or the default (a strip above the map).
  // Mock switch: ?gate=asym shows the asymmetric sign-up pop-up corners (default: evenly rounded).
  const gateShape = useSyncExternalStore(
    () => () => {},
    () => (new URLSearchParams(window.location.search).get('gate') === 'asym' ? 'asym' : 'round'),
    () => 'round',
  )
  const tickerMode = useSyncExternalStore(
    () => () => {},
    () => (new URLSearchParams(window.location.search).get('ticker') === 'pinned' ? 'pinned' : 'map'),
    () => 'map',
  )

  return (
    <MapCopyContext.Provider value={mapCopy}>
      <main className={`map-root ${config.className}${entered ? ' is-entered' : ''}${gateShape === 'asym' ? ' gate-asym' : ''}`}>
        <AnalyticsScripts report={report} />
        <TopBar content={config.content} entered={entered} />
        <Landing
          content={config.content}
          onExplore={() => {
            if (!hasAccess && !teaser) setShowGate(true)
            else if (entered) document.getElementById('question')?.scrollIntoView({ behavior: 'smooth' })
            else setEntered(true)
          }}
        >
          <Ticker label={config.content.tickerLabel} items={config.content.ticker} onPick={pickTheme} />
        </Landing>
        {entered && (
          <>
            {/* Context first (thesis, how we answered, how to read the field), then the map. */}
            <Question s={config.content.intro.question} />
            <Method s={config.content.intro.method} />
            {locked ? (
              <GateWall next={config.content.sections?.find((x) => x.id === freeUntil)} label={config.content.gate.keepReading ?? 'Sign up to keep reading'} onReach={openGate} onOpen={openGate} />
            ) : (
              <>
                {config.content.sections && <ReportSections sections={config.content.sections} labels={config.content.labels} />}
                <FieldFraming f={config.content.intro.framing} />
                {tickerMode === 'map' && <Ticker label={config.content.tickerLabel} items={config.content.ticker} onPick={pickTheme} className="is-inline" />}
                <MapStage config={config} selectedId={selectedId} onSelect={setSelectedId} />
                <FieldPill text={config.content.intro.framing.pill} />
                {config.content.takeaways && <ClosingTakeaways t={config.content.takeaways} />}
                {config.content.about && <AboutAwards about={config.content.about} logo={config.content.logoOnDark.src} footer={!config.content.credits} />}
                {config.content.credits && <Credits credits={config.content.credits} />}
              </>
            )}
            <SectionNav
              content={config.content}
              hidden={selectedId !== null || showGate}
              onMissing={(target) => {
                // A section past the teaser wall: sign up first, then go there.
                setPendingTarget(target)
                setShowGate(true)
              }}
            />
            {tickerMode === 'pinned' && <PinnedTicker label={config.content.tickerLabel} items={config.content.ticker} onPick={pickTheme} hidden={selectedId !== null} />}
          </>
        )}
        {showGate && (
          <SignupGate
            report={report}
            copy={config.content.gate}
            logo={config.content.logo}
            onClose={() => {
              setShowGate(false)
              setPendingTheme(null)
              setPendingTarget(null)
            }}
            onComplete={() => {
              grantAccess()
              setShowGate(false)
              setEntered(true)
            }}
          />
        )}
      </main>
    </MapCopyContext.Provider>
  )
}
