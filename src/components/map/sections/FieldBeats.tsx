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

  const select = useCallback((id: string | null) => {
    if (id && !opener.current) opener.current = document.activeElement as HTMLElement | null
    setSelectedId(id)
  }, [])

  const close = useCallback(() => {
    setSelectedId(null)
    const back = opener.current
    opener.current = null
    requestAnimationFrame(() => back?.focus())
  }, [])

  useEffect(() => {
    if (!selectedId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, close])

  return (
    <section id={s.id} className="map-section map-field-section" aria-labelledby={`${s.id}-h`}>
      <div className="map-beat map-beat-split">
        <h2 id={`${s.id}-h`} className="map-beat-headline">{s.headline}</h2>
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
