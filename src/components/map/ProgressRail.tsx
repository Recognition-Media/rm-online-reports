'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReportSection } from './types'
import { activeIndex } from './rail'

/**
 * Edge dots (nav option C): a quiet column of dots on the right edge, one per
 * section, trends in their own color. The current section shows its name;
 * hovering or focusing a dot shows where it goes.
 */
export function ProgressRail({ sections, aria }: { sections: ReportSection[]; aria: string }) {
  const items = useMemo(() => sections.filter((s) => s.rail), [sections])
  const [active, setActive] = useState(-1)

  useEffect(() => {
    const update = () => {
      const tops = items.map((s) => document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity)
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      setActive(activeIndex(tops, window.innerHeight * 0.4, atBottom))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  return (
    <nav className="map-dots" aria-label={aria}>
      {items.map((s, i) => {
        const label = s.kind === 'part' ? `${s.rail} · ${s.title}` : s.kind === 'trend' && /^\d+$/.test(s.eyebrow) ? `${s.eyebrow}. ${s.rail}` : s.rail
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={`map-dots-item is-${s.kind}`}
            aria-current={i === active ? 'location' : undefined}
            aria-label={label}
            style={s.kind === 'trend' ? { ['--stop-color' as string]: s.color } : undefined}
          >
            <span className="map-dots-label" aria-hidden="true">{label}</span>
            <span className="map-dots-dot" aria-hidden="true" />
          </a>
        )
      })}
    </nav>
  )
}
