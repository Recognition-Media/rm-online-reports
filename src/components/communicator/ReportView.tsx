'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Report } from '@/sanity/types'
import { SignupGate } from '../SignupGate'
import { AnalyticsScripts } from '../AnalyticsScripts'
import { ReportFooter } from './ReportFooter'
import { fontFaceCss } from './fonts'
import { HumanOrTechHero } from './HumanOrTechHero'
import { CraftSection } from './CraftSection'
import { IntroSection, SpotlightSection, ForwardSection, ClosingSection, CreditsSection } from './Sections'
import { SectionNav } from './SectionNav'

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : undefined
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`
}

/**
 * "Human or Tech" (Communicator Season 33): one vertical page in seven
 * sections, in the "Prove It." campaign look. Edit freely: nothing here is
 * shared with other reports. Communicator-only styles live under
 * `body.communicator-template` in globals.css. Copy is in content.ts, chart
 * numbers in surveyData.ts (generated from the jury survey).
 */
export function ReportView({ report }: { report: Report }) {
  useEffect(() => {
    document.body.classList.add('communicator-template')
    return () => { document.body.classList.remove('communicator-template') }
  }, [])
  const cookieKey = `report-access-${report.slug.current}`
  const [hasAccess, setHasAccess] = useState(false)
  const [showGate, setShowGate] = useState(false)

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
    // page load only (no cookie, no sign-up captured).
    if (new URLSearchParams(window.location.search).get('access') === 'direct') {
      setHasAccess(true)
      return
    }
    // Sign-up gate turned off in the CMS: everyone gets in.
    if (report.signupGateEnabled === false) {
      setHasAccess(true)
      return
    }
    if (getCookie(cookieKey)) setHasAccess(true)
  }, [cookieKey, report.signupGateEnabled])

  function scrollToReport() {
    // Wait a frame so the sections exist before scrolling to them.
    requestAnimationFrame(() => document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth' }))
  }

  function handleExplore() {
    if (hasAccess) scrollToReport()
    else setShowGate(true)
  }

  function handleSignupComplete() {
    setCookie(cookieKey, 'true', 365)
    setShowGate(false)
    setHasAccess(true)
    setTimeout(scrollToReport, 50)
  }

  return (
    <main className="bg-black">
      <style dangerouslySetInnerHTML={{ __html: fontFaceCss(process.env.NEXT_PUBLIC_BASE_PATH ?? '') }} />
      <AnalyticsScripts report={report} />

      <HumanOrTechHero onExplore={handleExplore} />

      <AnimatePresence>
        {showGate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <SignupGate report={report} onComplete={handleSignupComplete} />
          </motion.div>
        )}
      </AnimatePresence>

      {hasAccess && (
        <>
          <IntroSection />
          <CraftSection />
          <SpotlightSection />
          <ForwardSection />
          <ClosingSection property={report.property} slug={report.slug.current} />
          <CreditsSection />
          <ReportFooter report={report} />
        </>
      )}

      <SectionNav active={hasAccess} />
    </main>
  )
}
