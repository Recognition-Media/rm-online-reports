'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { MapContent } from '../types'
import { currentStop, navStops } from './navStops'

/**
 * Report navigation (option C, 2026-12-02): one black pill at the bottom centre showing where the reader is
 * ("3 / 8 · An Era of Optimization-Maxxing"). It opens a black menu of every stop, with "Enter the 31st Webbys"
 * as its last line (replacing the floating Enter button). Shows from Section 1 on; steps aside for the map's
 * instruction pill and while a drawer is open.
 */
/** `onMissing`: a stop whose section isn't on the page (past the teaser gate's wall). */
export function SectionNav({ content, hidden, onMissing }: { content: MapContent; hidden: boolean; onMissing?: (target: string) => void }) {
  const stops = useMemo(() => navStops(content), [content])
  const enter = content.landing.nav[0]
  const [idx, setIdx] = useState(-1)
  const [open, setOpen] = useState(false)
  const [fieldPillUp, setFieldPillUp] = useState(false)
  const [atAbout, setAtAbout] = useState(false)
  // Appears once the opening question has fully unfurled and its body copy is on screen.
  const [pastOpener, setPastOpener] = useState(false)
  const ref = useRef<HTMLElement>(null)

  // Which stop is being read: the last whose top has passed a line 35% down the screen.
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const tops = stops.map((s) => {
        const el = document.getElementById(s.target)
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity
      })
      setIdx(currentStop(tops, window.scrollY + window.innerHeight * 0.35))
      const body = document.querySelector('.map-question-body')
      setPastOpener(!!body && body.getBoundingClientRect().top < window.innerHeight * 0.85)
      // The closing About block has its own Enter button: the pill steps aside there.
      const about = document.getElementById('about')
      setAtAbout(!!about && about.getBoundingClientRect().top < window.innerHeight * 0.75)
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
  }, [stops])

  // The map's own black pill sits in the same spot: step aside while it's up.
  useEffect(() => {
    const pill = document.querySelector('.map-field-pill')
    if (!pill) return
    const sync = () => setFieldPillUp(pill.classList.contains('is-shown'))
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(pill, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  // Close on Escape or a click outside.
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

  const shown = pastOpener && !hidden && !fieldPillUp && !atAbout
  const cur = stops[Math.max(idx, 0)]
  const go = (target: string) => {
    setOpen(false)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = document.getElementById(target)
    if (!el) return onMissing?.(target)
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <nav ref={ref} className={`w31-snav${shown ? ' is-shown' : ''}${open ? ' is-open' : ''}`} aria-label="Report sections" aria-hidden={!shown}>
      {open && (
        <div className="w31-snav-menu" id="w31-snav-menu">
          <ol>
            {stops.map((s, i) => (
              <li key={s.target} style={{ ['--c' as string]: s.color }}>
                <button type="button" aria-current={i === idx ? 'location' : undefined} onClick={() => go(s.target)}>
                  <span className="w31-snav-n">{s.number}</span>
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
          {enter && (
            <a className="w31-snav-enter" href={enter.href} {...(enter.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {enter.label} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}
      <button
        type="button"
        className="w31-snav-pill"
        aria-expanded={open}
        aria-controls="w31-snav-menu"
        tabIndex={shown ? 0 : -1}
        onClick={() => setOpen((o) => !o)}
        style={{ ['--c' as string]: idx >= 0 ? cur.color : 'var(--w31-orange)' }}
      >
        <span className="w31-snav-dot" aria-hidden="true" />
        {idx >= 0 && <span className="w31-snav-count">{idx + 1} / {stops.length}</span>}
        {/* Before the first stop (still in the opening), the pill names the report. */}
        <span className="w31-snav-label">{idx >= 0 ? cur.label : 'By Popular Demand'}</span>
        <span className="w31-snav-chev" aria-hidden="true">{open ? '▾' : '▴'}</span>
      </button>
    </nav>
  )
}
