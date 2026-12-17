'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Report navigation (2026-12-17): the horizontal bar along the bottom (thin progress line + the current section),
 * always visible once the reader is in the report. The section name is a button: it opens a menu of every section,
 * By Popular Demand style, and choosing one goes straight there. Closes on Escape or a click outside.
 * Desktop passes the current slide and a `go(index)` that moves the slide track; phones work it out from the scroll
 * position (PhoneSectionNav).
 */
export function SectionNav({ titles, current, go, shown = true }: {
  titles: string[]
  current: number
  go: (index: number) => void
  shown?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (titles.length === 0) return null
  const idx = Math.min(Math.max(current, 0), titles.length - 1)

  return (
    <nav ref={ref} className={`ah-snav${shown ? ' is-shown' : ''}${open ? ' is-open' : ''}`} aria-label="Report sections" aria-hidden={!shown}>
      {open && (
        <div className="ah-snav-menu-wrap">
          <div className="ah-snav-menu" id="ah-snav-menu">
            <ol>
              {titles.map((t, i) => (
                <li key={i}>
                  <button
                    type="button"
                    aria-current={i === idx ? 'location' : undefined}
                    onClick={() => {
                      setOpen(false)
                      go(i)
                    }}
                  >
                    <span className="ah-snav-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="ah-snav-t">{t}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* Progress line */}
      <div className="ah-snav-track" aria-hidden="true">
        <div className="ah-snav-progress" style={{ width: `${((idx + 1) / titles.length) * 100}%` }} />
      </div>

      <div className="ah-snav-bar">
        <div className="ah-snav-inner">
          <button
            type="button"
            className="ah-snav-toggle"
            aria-expanded={open}
            aria-controls="ah-snav-menu"
            tabIndex={shown ? 0 : -1}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="ah-snav-label">{titles[idx]}</span>
            <span className="ah-snav-chev" aria-hidden="true">{open ? '▾' : '▴'}</span>
          </button>
          <span className="ah-snav-count">{idx + 1} / {titles.length}</span>
        </div>
      </div>
    </nav>
  )
}

/** Phones: the same bar, following the reader down the page. Each section's card carries id `ah-stop-<n>`; the
 *  current one is the last whose top has passed a line 35% down the screen. Choosing a section scrolls to it. */
export function PhoneSectionNav({ titles, shown }: { titles: string[]; shown: boolean }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let idx = 0
      titles.forEach((_, i) => {
        const el = document.getElementById(`ah-stop-${i}`)
        if (el && el.getBoundingClientRect().top <= line) idx = i
      })
      setCurrent(idx)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [titles])

  const go = (i: number) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`ah-stop-${i}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return <SectionNav titles={titles} current={current} go={go} shown={shown} />
}
