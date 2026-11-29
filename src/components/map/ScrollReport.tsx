'use client'

import type { MapReportConfig, ReportSection } from './types'
import { ProgressRail } from './ProgressRail'
import { NavButtons } from './NavButtons'
import { Question } from './sections/Question'
import { Method } from './sections/Method'
import { PartOpener } from './sections/PartOpener'
import { Trend } from './sections/Trend'
import { PullQuote } from './sections/PullQuote'
import { FieldBeats } from './sections/FieldBeats'
import { TakeawaysFinale } from './sections/TakeawaysFinale'

/** The report after the landing: every section from content.ts, top to bottom. */
export function ScrollReport({ config }: { config: MapReportConfig }) {
  const { sections, rail } = config.content
  return (
    <div id="report" className="map-report">
      <ProgressRail sections={sections} aria={rail.aria} title={config.content.reportTitle} />
      {/* Anthem-style floating buttons, top right, instead of a top bar. */}
      <NavButtons nav={config.content.landing.nav} className="map-nav map-corner" panelId="map-info-report" />
      <div className="map-report-body">
        {sections.map((s) => <Section key={s.id} s={s} config={config} />)}
      </div>
    </div>
  )
}

function Section({ s, config }: { s: ReportSection; config: MapReportConfig }) {
  switch (s.kind) {
    case 'question':
      return <Question s={s} />
    case 'method':
      return <Method s={s} />
    case 'part':
      return <PartOpener s={s} />
    case 'trend':
      return <Trend s={s} labels={config.content.labels} />
    case 'quote':
      return <PullQuote s={s} />
    case 'field':
      return <FieldBeats s={s} config={config} />
    case 'takeaways':
      return <TakeawaysFinale s={s} />
  }
}
