'use client'

import { useEffect, useRef } from 'react'
import type { ReportSection } from '../types'
import { RichLine } from './Rich'

/**
 * Teaser gate (2026-12-03, best practice for gated reports): readers get the opener and Collective Memories free,
 * then the next section's opening fades out here and the sign-up form pops up once, as they reach it. Closing the
 * form keeps the rest locked; this button reopens it.
 */
export function GateWall({ next, label, onReach, onOpen }: { next?: ReportSection; label: string; onReach: () => void; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const fired = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !fired.current) {
          fired.current = true
          onReach()
        }
      },
      // Fires when the wall's top comes ~15% up from the bottom of the screen: the reader is about to start the section.
      { rootMargin: '0px 0px -15% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [onReach])

  return (
    <section ref={ref} className="w31-gate-wall" aria-label="Sign up to keep reading" style={next ? { ['--sec' as string]: next.color, ['--sec-ink' as string]: next.pillInk ?? 'var(--w31-ink)' } : undefined}>
      {next && (
        <div className="w31-gate-wall-preview" aria-hidden="true">
          <p className="w31-sec-pill">{next.pill}</p>
          <h2><RichLine value={next.headline} mode="color" /></h2>
        </div>
      )}
      <button type="button" className="w31-gate-wall-btn" onClick={onOpen}>
        {label}
      </button>
    </section>
  )
}
