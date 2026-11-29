'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReportSection } from './types'
import { activeIndex, groupIndex } from './rail'

/**
 * Floating side menu that follows the reader down the report (between the
 * Telly watchlist rail and Anthem's floating controls): a progress line,
 * Part headings with their trends underneath as colored dots, and the
 * current section highlighted. On phones it folds into a menu button.
 */
export function ProgressRail({ sections, aria, title }: { sections: ReportSection[]; aria: string; title: string }) {
  const items = useMemo(() => sections.filter((s) => s.rail), [sections])
  const kinds = useMemo(() => items.map((s) => s.kind), [items])
  const [active, setActive] = useState(-1)
  const [progress, setProgress] = useState(0)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const update = () => {
      const tops = items.map((s) => document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const atBottom = window.scrollY >= max - 2
      setActive(activeIndex(tops, window.innerHeight * 0.4, atBottom))
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const group = groupIndex(kinds, active)
  const activeItem = items[active]
  const lineColor = activeItem?.kind === 'trend' ? activeItem.color : 'var(--map-ink)'

  return (
    <aside className={`map-sidenav${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="map-sidenav-toggle"
        aria-expanded={open}
        aria-controls="map-sidenav-list"
        aria-label={open ? 'Close sections' : 'Open sections'}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true">{open ? '×' : '☰'}</span>
      </button>
      <nav className="map-sidenav-card" id="map-sidenav-list" aria-label={aria}>
        <p className="map-sidenav-title">{title}</p>
        <div className="map-sidenav-list">
          <div className="map-sidenav-track" aria-hidden="true">
            <span style={{ height: `${progress * 100}%`, background: lineColor }} />
          </div>
          <ol>
            {items.map((s, i) => {
              const current = i === active
              const lit = current || i === group
              const cls = ['map-sidenav-item', `is-${s.kind}`, lit ? 'is-lit' : '', current ? 'is-current' : ''].filter(Boolean).join(' ')
              return (
                <li key={s.id} className={cls}>
                  <a
                    href={`#${s.id}`}
                    aria-current={current ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                    style={s.kind === 'trend' ? { ['--stop-color' as string]: s.color } : undefined}
                  >
                    {s.kind === 'trend' && <span className="map-sidenav-dot" aria-hidden="true" />}
                    {s.kind === 'part' ? (
                      <>
                        <span className="map-sidenav-part">{s.rail}</span>
                        <span className="map-sidenav-part-title">{s.title}</span>
                      </>
                    ) : s.kind === 'trend' && /^\d+$/.test(s.eyebrow) ? (
                      <span>
                        <span className="map-sidenav-num">{s.eyebrow}</span> {s.rail}
                      </span>
                    ) : (
                      <span>{s.rail}</span>
                    )}
                  </a>
                </li>
              )
            })}
          </ol>
        </div>
      </nav>
    </aside>
  )
}
