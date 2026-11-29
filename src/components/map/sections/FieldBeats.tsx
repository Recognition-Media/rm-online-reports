'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FieldSection, MapReportConfig } from '../types'
import { FieldStage } from './FieldStage'

const pct = (v: number) => `${Math.round(v * 100)}%`

/** Part 2. Beat 1: the 64/36 split (static, no animation). Beat 2: the field. Beat 3: a theme's drawer. */
export function FieldBeats({ s, config }: { s: FieldSection; config: MapReportConfig }) {
  const { Center, CenterCompact, Panel, poleShares } = config
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  const sectionRef = useRef<HTMLElement>(null)

  const close = useCallback(() => {
    setSelectedId(null)
    const back = opener.current
    opener.current = null
    requestAnimationFrame(() => back?.focus({ preventScroll: true }))
  }, [])

  const select = useCallback(
    (id: string | null) => {
      // Clicking the open shape again closes the drawer (same as Back).
      if (id === null) return close()
      if (!opener.current) opener.current = document.activeElement as HTMLElement | null
      setSelectedId(id)
    },
    [close],
  )

  // The drawer belongs to Part 2: scrolling out of the section closes it (without jumping back).
  useEffect(() => {
    const el = sectionRef.current
    if (!selectedId || !el) return
    // "In Part 2" = the section covers the band 20–40% down the screen. At the very bottom of the
    // page the end of Part 2 still peeks above Takeaways, so a plain visibility check never fires.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setSelectedId(null)
          opener.current = null
        }
      },
      { rootMargin: '-20% 0px -60% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, close])

  return (
    <section id={s.id} ref={sectionRef} className="map-section map-field-section" aria-labelledby={`${s.id}-h`}>
      <div className="map-beat map-beat-split">
        <h2 id={`${s.id}-h`} className="map-beat-headline">
          <span className="map-leadin">{s.headline}</span>
          {s.payoff && <span className="map-payoff">{s.payoff}</span>}
        </h2>
        <div className="map-split-bar" role="img" aria-label={`${s.meaning.name} ${pct(poleShares.meaning)}, ${s.form.name} ${pct(poleShares.form)}`}>
          <span className="is-meaning" style={{ flexGrow: poleShares.meaning }} />
          <span className="is-form" style={{ flexGrow: poleShares.form }} />
        </div>
        <div className="map-poles">
          {(['meaning', 'form'] as const).map((p) => (
            <div key={p} className={`map-pole map-pole-${p}`}>
              <p className="map-pole-num">{pct(poleShares[p])}</p>
              <h3>{s[p].name}</h3>
              <p>{s[p].definition}</p>
            </div>
          ))}
        </div>
        <p className="map-beat-caption">{s.caption}</p>
      </div>

      <div className="map-beat map-beat-field">
        <p className="map-field-hint">{s.hint}</p>
        <div className="map-field-wide">
          <FieldStage>
            <Center selectedId={selectedId} onSelect={select} />
          </FieldStage>
        </div>
        <div className="map-field-compact">
          <CenterCompact selectedId={selectedId} onSelect={select} />
        </div>
        <ol className="map-insights">
          {s.insights.map((i) => (
            <li key={i.headline}>
              <h3>{i.headline}</h3>
              <p>{i.line}</p>
            </li>
          ))}
        </ol>
      </div>

      {selectedId && <Panel id={selectedId} onClose={close} onSelect={select} />}
    </section>
  )
}
