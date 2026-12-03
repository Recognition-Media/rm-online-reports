'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Report } from '@/sanity/types'
import { AnalyticsScripts } from '@/components/AnalyticsScripts'
import { getMapReport } from './reports'
import { Landing } from './Landing'
import { TopBar } from './TopBar'
import { Ticker } from './Ticker'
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

  // Once in, scroll down to the opening question (the landing stays above it, so readers can scroll back up).
  useEffect(() => {
    if (entered) document.getElementById('question')?.scrollIntoView({ behavior: 'smooth' })
  }, [entered])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <MapCopyContext.Provider value={mapCopy}>
      <main className={`map-root ${config.className}${entered ? ' is-entered' : ''}`}>
        <AnalyticsScripts report={report} />
        <TopBar content={config.content} entered={entered} />
        <Landing
          content={config.content}
          onExplore={() => {
            if (!hasAccess) setShowGate(true)
            else if (entered) document.getElementById('question')?.scrollIntoView({ behavior: 'smooth' })
            else setEntered(true)
          }}
        >
          <Ticker label={config.content.tickerLabel} items={config.content.ticker} />
        </Landing>
        {entered && (
          <>
            {/* Context first (thesis, how we answered, how to read the field), then the map. */}
            <Question s={config.content.intro.question} />
            <Method s={config.content.intro.method} />
            {config.content.sections && <ReportSections sections={config.content.sections} labels={config.content.labels} />}
            <FieldFraming f={config.content.intro.framing} />
            <MapStage config={config} selectedId={selectedId} onSelect={setSelectedId} />
            <FieldPill text={config.content.intro.framing.pill} />
            {config.content.takeaways && <ClosingTakeaways t={config.content.takeaways} />}
            {config.content.about && <AboutAwards about={config.content.about} logo={config.content.logoOnDark.src} footer={!config.content.credits} />}
            {config.content.credits && <Credits credits={config.content.credits} />}
            <SectionNav content={config.content} hidden={selectedId !== null} />
          </>
        )}
        {showGate && (
          <SignupGate
            report={report}
            copy={config.content.gate}
            logo={config.content.logo}
            onClose={() => setShowGate(false)}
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
