'use client'

import { useEffect, useState } from 'react'
import type { Report } from '@/sanity/types'
import { AnalyticsScripts } from '@/components/AnalyticsScripts'
import { getMapReport } from './reports'
import { Landing } from './Landing'
import { TopBar } from './TopBar'
import { Ticker } from './Ticker'
import { ScrollReport } from './ScrollReport'
import { SignupGate } from './SignupGate'
import { useReportAccess } from './useReportAccess'
import './map.css'

/**
 * Interactive Map template: landing, then the report as a vertical scroll of
 * sections. Report-specific pieces live in ./reports/<key>/.
 */
export function ReportView({ report }: { report: Report }) {
  const config = getMapReport(report.slug.current)
  const { hasAccess, grantAccess } = useReportAccess(report)
  const [showGate, setShowGate] = useState(false)
  // Until the reader clicks Explore (and signs up, if needed) the report isn't
  // on the page at all, so the landing can't be scrolled past (Anthem pattern).
  const [entered, setEntered] = useState(false)

  // Once the report mounts, jump down to it.
  useEffect(() => {
    if (entered) document.getElementById('report')?.scrollIntoView({ behavior: 'smooth' })
  }, [entered])

  return (
    <main className={`map-root ${config.className}`}>
      <AnalyticsScripts report={report} />
      <TopBar content={config.content} />
      <Landing
        content={config.content}
        onExplore={() => {
          if (!hasAccess) setShowGate(true)
          else if (entered) document.getElementById('report')?.scrollIntoView({ behavior: 'smooth' })
          else setEntered(true)
        }}
      >
        <Ticker label={config.content.tickerLabel} items={config.content.ticker} />
      </Landing>
      {entered && <ScrollReport config={config} />}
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
  )
}
