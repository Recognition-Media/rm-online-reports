'use client'

import { useEffect, useState } from 'react'
import { assetPath } from '@/lib/assetPath'
import type { MapContent, NavLink } from './types'

/**
 * Landing: logo + nav buttons over the art. In the report there is no bar; the section menu carries the links.
 */
export function TopBar({ content, entered }: { content: MapContent; entered: boolean }) {
  const { landing } = content
  // Over the landing (top of the page) the full bar shows; once the reader scrolls into the report, only the floating button.
  const [overLanding, setOverLanding] = useState(true)
  useEffect(() => {
    const check = () => {
      const q = document.getElementById('question')
      setOverLanding(!q || q.getBoundingClientRect().top > 80)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [entered])
  if (!entered || overLanding) {
    return (
      <header className="map-topbar">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the other templates */}
        <img className="map-topbar-logo" src={assetPath(content.logo.src)} alt={content.logo.alt} />
        <nav className="map-nav">{landing.nav.map((n) => <NavButton key={n.label} n={n} />)}</nav>
      </header>
    )
  }
  // In the report, Enter the 31st Webbys lives in the section menu (SectionNav) instead of a floating button (Steve, 2026-12-02).
  return null
}

function NavButton({ n, className = 'map-btn map-btn-secondary' }: { n: NavLink; className?: string }) {
  return (
    <a href={n.href} className={className} {...(n.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {n.label}
    </a>
  )
}
