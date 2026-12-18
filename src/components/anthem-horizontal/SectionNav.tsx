'use client'

import { useEffect, useRef, useState } from 'react'

export type NavTab = { label: string; title: string }

const NAV_IDLE_MS = 30_000

/**
 * Report navigation (2026-12-17): the horizontal bar along the bottom — a thin progress line, and every section as
 * a tab (OPENING LETTER · HOW IT'S JUDGED · AT A GLANCE · TREND 1 … TREND 5 · ADVICE · THANK YOU). The current one
 * is highlighted; clicking any tab goes straight there. Each tab's full section name shows on hover. Nothing opens
 * over the slide. On phones the tabs scroll sideways and keep the current one in view.
 * Desktop passes the current slide and a `go(index)` that moves the slide track; phones work it out from the scroll
 * position (PhoneSectionNav).
 */
export function SectionNav({ tabs, current, go, shown = true }: {
  tabs: NavTab[]
  current: number
  go: (index: number) => void
  shown?: boolean
}) {
  const listRef = useRef<HTMLOListElement>(null)
  const idx = Math.min(Math.max(current, 0), tabs.length - 1)

  // Tucks away after 30 seconds without the reader doing anything, so it isn't always covering the slide. It comes
  // back when they scroll, swipe, use the keyboard, move the mouse to the bottom of the screen, or change section;
  // it stays while the mouse is over it.
  const [awake, setAwake] = useState(true)
  const hovering = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wake = useRef(() => {})
  wake.current = () => {
    setAwake(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => { if (!hovering.current) setAwake(false) }, NAV_IDLE_MS)
  }
  useEffect(() => {
    const w = () => wake.current()
    const onMove = (e: MouseEvent) => { if (e.clientY > window.innerHeight - 140) w() }
    w()
    window.addEventListener('wheel', w, { passive: true })
    window.addEventListener('scroll', w, { passive: true })
    window.addEventListener('touchmove', w, { passive: true })
    window.addEventListener('keydown', w)
    window.addEventListener('mousemove', onMove)
    return () => {
      if (timer.current) clearTimeout(timer.current)
      window.removeEventListener('wheel', w)
      window.removeEventListener('scroll', w)
      window.removeEventListener('touchmove', w)
      window.removeEventListener('keydown', w)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])
  useEffect(() => { wake.current() }, [idx])

  // Keep the current tab in view when the strip scrolls sideways (phones).
  useEffect(() => {
    const list = listRef.current
    const el = list?.children[idx] as HTMLElement | undefined
    if (!list || !el || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
  }, [idx])

  if (tabs.length === 0) return null

  return (
    <nav
      className={`ah-snav${shown && awake ? ' is-shown' : ''}`}
      aria-label="Report sections"
      aria-hidden={!shown}
      onMouseEnter={() => { hovering.current = true; wake.current() }}
      onMouseLeave={() => { hovering.current = false; wake.current() }}
      onFocus={() => wake.current()}
    >
      {/* Progress line */}
      <div className="ah-snav-track" aria-hidden="true">
        <div className="ah-snav-progress" style={{ width: `${((idx + 1) / tabs.length) * 100}%` }} />
      </div>
      <div className="ah-snav-bar">
        <ol ref={listRef} className="ah-snav-tabs">
          {tabs.map((t, i) => (
            <li key={i}>
              <button
                type="button"
                className="ah-snav-tab"
                aria-current={i === idx ? 'location' : undefined}
                tabIndex={shown ? 0 : -1}
                data-tip={t.title !== t.label ? t.title : undefined}
                onClick={() => go(i)}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}

/** Phones: the same tab bar, following the reader down the page. Each section's card carries id `ah-stop-<n>`; the
 *  current one is the last whose top has passed a line 35% down the screen. Choosing a section scrolls to it. */
export function PhoneSectionNav({ tabs, shown }: { tabs: NavTab[]; shown: boolean }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let idx = 0
      tabs.forEach((_, i) => {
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
  }, [tabs])

  const go = (i: number) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`ah-stop-${i}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return <SectionNav tabs={tabs} current={current} go={go} shown={shown} />
}
