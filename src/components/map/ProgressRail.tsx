'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReportSection } from './types'
import { activeIndex } from './rail'

/** Slim sticky rail under the top bar: one link per landmark, the current one highlighted. */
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
    <nav className="map-rail" aria-label={aria}>
      {items.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          // Trend links are colored chips, like the old map pills ("somewhere in between" the map and a report).
          className={[s.kind === 'trend' ? 'map-rail-trend' : '', i === active ? 'is-current' : ''].join(' ').trim() || undefined}
          style={s.kind === 'trend' ? { ['--stop-color' as string]: s.color } : undefined}
          aria-current={i === active ? 'location' : undefined}
          aria-label={s.kind === 'trend' ? `${s.rail}: ${s.name}` : undefined}
        >
          {s.rail}
        </a>
      ))}
    </nav>
  )
}
