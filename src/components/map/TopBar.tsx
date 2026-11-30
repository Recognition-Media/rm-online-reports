'use client'

import { useEffect, useRef, useState } from 'react'
import { assetPath } from '@/lib/assetPath'
import type { MapContent, NavLink } from './types'
import { isDark, parseRgb } from './contrast'

/**
 * Landing: logo + nav buttons over the art. In the report there is no bar:
 * the nav button floats top right and flips light/dark for contrast with
 * whatever is behind it as the reader scrolls (Anthem pattern).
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
  return <FloatingNav nav={landing.nav} />
}

function NavButton({ n, className = 'map-btn map-btn-secondary' }: { n: NavLink; className?: string }) {
  return (
    <a href={n.href} className={className} {...(n.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {n.label}
    </a>
  )
}

/** Background color behind a point on screen, skipping `self` (null = no solid color found). */
function colorBehind(x: number, y: number, self: HTMLElement): [number, number, number] | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (self.contains(el)) continue
    for (let node: Element | null = el; node; node = node.parentElement) {
      const rgb = parseRgb(getComputedStyle(node).backgroundColor)
      if (rgb) return rgb
    }
  }
  return null
}

function FloatingNav({ nav }: { nav: NavLink[] }) {
  const ref = useRef<HTMLElement>(null)
  // Dark pill on light backgrounds (the default beige report); light pill over dark ones.
  const [onDark, setOnDark] = useState(false)

  useEffect(() => {
    const check = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const rgb = colorBehind(r.left + r.width / 2, r.top + r.height / 2, el)
      setOnDark(rgb ? isDark(rgb) : false)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    // Pop-ups and drawers change what sits behind the button without a scroll.
    const mo = new MutationObserver(check)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      mo.disconnect()
    }
  }, [])

  return (
    <nav ref={ref} className={`map-float-nav${onDark ? ' is-on-dark' : ''}`}>
      {nav.map((n) => <NavButton key={n.label} n={n} className="map-btn map-float-btn" />)}
    </nav>
  )
}
