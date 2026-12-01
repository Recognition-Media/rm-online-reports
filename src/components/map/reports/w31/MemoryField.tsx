'use client'

import { useState } from 'react'
import type { CenterProps } from '../../types'
import { CANVAS, placeThemesInFamily } from './themeMath'
import { families, fieldZoom, summary } from './summary'

/** Theme blob size factor (default 330; enlarged with the clouds on 2026-12-01). */
const THEME_SIZE_K = 420
/** Extra growth for the shapes inside each cloud (2026-12-01: +30% so every label fits inside its shape). Doesn't affect the stop pills. */
const THEME_GROW = 1.3

export function MemoryField({ selectedId, onSelect }: CenterProps) {
  // Shape under the pointer (or keyboard focus): shows a preview of its memories.
  const [hoverId, setHoverId] = useState<string | null>(null)
  return (
    <div className="w31-field" style={{ transform: `scale(${fieldZoom})` }}>
      {/* Faint color washes behind each side */}
      <div className="w31-wash w31-wash-meaning" aria-hidden="true" />
      <div className="w31-wash w31-wash-form" aria-hidden="true" />

      <button type="button" className="w31-pole w31-pole-meaning" onClick={() => onSelect('pole:meaning')}>
        <span className="w31-pole-name">Meaning</span>
        <span className="w31-pole-pct">{summary.poles.meaning.label}</span>
      </button>
      <button type="button" className="w31-pole w31-pole-form" onClick={() => onSelect('pole:form')}>
        <span className="w31-pole-pct">{summary.poles.form.label}</span>
        <span className="w31-pole-name">Form</span>
      </button>
      <div className="w31-divider" style={{ left: CANVAS.divider }} />

      {/* 8 family clouds: cloud size = share of memories LED by that family (the % on its label).
          The themes inside are sized by how often they were named at all. */}
      {families.map((f, fi) => {
        const selectedPole = selectedId?.startsWith('pole:') ? selectedId.slice(5) : null
        const familyDimmed = selectedPole ? f.pole !== selectedPole : false
        const placed = placeThemesInFamily(f, THEME_SIZE_K, THEME_GROW)
        return (
          <div
            key={f.name}
            className={`w31-family${familyDimmed ? ' is-dimmed' : ''}${f.themes.some((x) => x.id === hoverId) ? ' is-hovered' : ''}`}
            style={{ left: f.x - f.r, top: f.y - f.r, width: f.r * 2, height: f.r * 2, ['--fam' as string]: f.color }}
          >
            <span className="w31-family-cloud" aria-hidden="true" />
            <span className={`w31-family-label${f.y < 470 ? ' is-top' : ''}`}>
              <span className="w31-family-name">{f.name}</span>
              <span className="w31-family-pct">{f.label}</span>
            </span>
            {placed.map(({ theme: t, dx, dy, size }, ti) => {
              const i = fi * 4 + ti
              const fadeAngle = (i * 67 + 20) % 360
              const dimmed = !familyDimmed && selectedId !== null && !selectedPole && selectedId !== t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`w31-blob w31-blob-in-family${dimmed ? ' is-dimmed' : ''}${selectedId === t.id ? ' is-selected' : ''}`}
                  style={{
                    left: f.r + dx - size / 2,
                    top: f.r + dy - size / 2,
                    width: size,
                    height: size,
                    color: t.ink,
                    ['--float-dur' as string]: `${9 + ((i * 37) % 7)}s`,
                    ['--float-delay' as string]: `-${(i * 53) % 11}s`,
                    ['--float-x' as string]: `${((i * 29) % 9) - 4}px`,
                    ['--float-y' as string]: `${i % 2 ? 6 : -6}px`,
                  }}
                  onClick={() => onSelect(selectedId === t.id ? null : t.id)}
                  onMouseEnter={() => setHoverId(t.id)}
                  onMouseLeave={() => setHoverId((h) => (h === t.id ? null : h))}
                  onFocus={() => setHoverId(t.id)}
                  onBlur={() => setHoverId((h) => (h === t.id ? null : h))}
                  aria-label={`${t.name} (${f.name})`}
                >
                  <span className="w31-blob-glow" aria-hidden="true">
                    <span className="w31-blob-fill" style={{ background: t.color, clipPath: t.shape }} />
                  </span>
                  <span
                    className="w31-blob-fill w31-blob-crisp"
                    aria-hidden="true"
                    style={{ background: t.color, clipPath: t.shape, ['--fade' as string]: `${fadeAngle}deg` }}
                  />
                  {hoverId === t.id && selectedId !== t.id && t.answers.length > 0 && (
                    <span className="w31-preview" aria-hidden="true">
                      <span className="w31-preview-theme">{t.name}</span>
                      {t.answers.slice(0, 2).map((a) => (
                        <span key={a.project} className="w31-preview-memory">{a.project}</span>
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
            {/* Labels in their own layer above every shape, so an overlapping neighbour can't cover them. They float with their shape. */}
            {placed.map(({ theme: t, dx, dy, size }, ti) => {
              const i = fi * 4 + ti
              const dimmed = familyDimmed || (selectedId !== null && !selectedPole && selectedId !== t.id)
              return (
                <span
                  key={`${t.id}-label`}
                  className={`w31-blob-label${dimmed ? ' is-dimmed' : ''}`}
                  aria-hidden="true"
                  style={{
                    left: f.r + dx - size / 2,
                    top: f.r + dy - size / 2,
                    width: size,
                    height: size,
                    color: t.ink,
                    ['--float-dur' as string]: `${9 + ((i * 37) % 7)}s`,
                    ['--float-delay' as string]: `-${(i * 53) % 11}s`,
                    ['--float-x' as string]: `${((i * 29) % 9) - 4}px`,
                    ['--float-y' as string]: `${i % 2 ? 6 : -6}px`,
                  }}
                >
                  <span className="w31-blob-name">{t.name}</span>
                </span>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
