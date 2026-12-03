'use client'

import { useEffect, useRef, useState } from 'react'
import type { TickerItem } from '../types'
import { Ticker } from '../Ticker'

/**
 * Mock (Steve, 2026-12-03): the "What Stuck" ticker pinned to the bottom of the screen while reading.
 * Shows once the reader is into the report (same moment as the section nav), hides at About/Credits and
 * while a drawer is open. While it shows, the nav pill and the map's black pill sit above it (brand.css .has-pinned-ticker).
 */
export function PinnedTicker({ label, items, onPick, hidden }: { label: string; items: TickerItem[]; onPick: (theme: string) => void; hidden: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [inReport, setInReport] = useState(false)

  useEffect(() => {
    const sync = () => {
      const body = document.querySelector('.map-question-body')
      const about = document.getElementById('about')
      const started = !!body && body.getBoundingClientRect().top < window.innerHeight
      const ended = !!about && about.getBoundingClientRect().top < window.innerHeight * 0.75
      setInReport(started && !ended)
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  const shown = inReport && !hidden
  // Lift the nav pill and the map pill above the strip while it shows.
  useEffect(() => {
    const root = ref.current?.closest('.map-root')
    root?.classList.toggle('has-pinned-ticker', shown)
    return () => root?.classList.remove('has-pinned-ticker')
  }, [shown])

  return (
    <div ref={ref} className={`map-ticker-pin${shown ? ' is-shown' : ''}`} aria-hidden={!shown} inert={!shown}>
      <Ticker label={label} items={items} onPick={onPick} className="is-pinned" />
    </div>
  )
}
