'use client'

import { assetPath } from '@/lib/assetPath'
import type { MapContent } from './types'
import { NavButtons } from './NavButtons'

/** Bar over the landing art: logo + nav buttons. The report itself has no top bar. */
export function TopBar({ content }: { content: MapContent }) {
  return (
    <header className="map-topbar">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the other templates */}
      <img className="map-topbar-logo" src={assetPath(content.logo.src)} alt={content.logo.alt} />
      <NavButtons nav={content.landing.nav} className="map-nav" panelId="map-info" />
    </header>
  )
}
