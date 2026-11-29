'use client'

import type { CenterProps } from '../../types'
import { CANVAS, placeThemesInFamily } from './themeMath'
import { families, fieldZoom, summary } from './summary'

export function MemoryField({ selectedId, onSelect }: CenterProps) {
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
        return (
          <div
            key={f.name}
            className={`w31-family${familyDimmed ? ' is-dimmed' : ''}`}
            style={{ left: f.x - f.r, top: f.y - f.r, width: f.r * 2, height: f.r * 2, ['--fam' as string]: f.color }}
          >
            <span className="w31-family-cloud" aria-hidden="true" />
            <span className={`w31-family-label${f.y < 470 ? ' is-top' : ''}`}>
              <span className="w31-family-name">{f.name}</span>
              <span className="w31-family-pct">{f.label}</span>
            </span>
            {placeThemesInFamily(f).map(({ theme: t, dx, dy, size }, ti) => {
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
                  <span className="w31-blob-name">{t.name}</span>
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
