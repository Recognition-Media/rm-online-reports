'use client'

import { useEffect, useRef } from 'react'
import { assetPath } from '@/lib/assetPath'

/**
 * Chapter marker: the multicolor brand shape down both edges of a section, sliding in from the sides as it comes
 * into view (once; skipped for reduced motion or if already on screen). `flip` shows the image's other ends
 * (yellow/blue left, pink right) so a second chapter echoes the first without repeating it.
 * The parent needs `position: relative; isolation: isolate; overflow-x: clip` (class `map-glow-host`).
 */
export function useGlowReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return
    el.classList.add('is-glow-waiting')
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        el.classList.replace('is-glow-waiting', 'is-glow-in')
      },
      { rootMargin: '0px 0px -20% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      el.classList.remove('is-glow-waiting', 'is-glow-in')
    }
  }, [])
  return ref
}

export function EdgeGlows({ flip = false }: { flip?: boolean }) {
  return (
    <>
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className={`map-edge-glow is-${side}${flip ? ' is-flip' : ''}`} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
          <img src={assetPath('/map/w31/glow-multi.webp')} alt="" loading="lazy" />
        </div>
      ))}
    </>
  )
}
