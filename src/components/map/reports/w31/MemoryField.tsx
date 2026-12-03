'use client'

import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CenterProps } from '../../types'
import { CANVAS, placeThemesInFamily } from './themeMath'
import { families, fieldZoom, summary } from './summary'
import { PREVIEW_THEME_ID } from './drawerNav'
import { PreviewCard } from './PreviewCard'
import { cellFrames } from './cellShape'
import { useMapCopy } from '../../copy/context'
import { applyThemeCopy } from './themeCopy'
import { richKit } from '../../copy/rich'

/** Theme blob size factor (default 330; enlarged with the clouds on 2026-12-01). */
const THEME_SIZE_K = 420
/** Extra growth for the shapes inside each cloud (2026-12-01: +30% so every label fits inside its shape). Doesn't affect the stop pills. */
const THEME_GROW = 1.42

export function MemoryField({ selectedId, onSelect }: CenterProps) {
  // Shape under the pointer (or keyboard focus): shows a preview of its memories.
  const [hoverId, setHoverId] = useState<string | null>(null)
  // The map opens previewing Humor (Steve's feedback, 2026-12-03). The preview stays until the reader clicks
  // something on the map (hovering doesn't end it), then it's gone for good.
  const [peek, setPeek] = useState(true)
  if (peek && selectedId !== null) setPeek(false)
  const showPeek = peek && selectedId === null
  // On phones the card sits under the map (the map is too small to hold it), so it's rendered into the map section.
  const [mapSection, setMapSection] = useState<HTMLElement | null>(null)
  const fieldRef = useCallback((el: HTMLDivElement | null) => {
    const section = el?.closest<HTMLElement>('#map') ?? null
    setMapSection(section)
    // Phones scroll the map sideways (brand.css): open centered on the Meaning half.
    if (section && section.scrollWidth > section.clientWidth) section.scrollLeft = Math.max(0, (section.scrollWidth / 2 - section.clientWidth) / 2)
  }, [])
  const cms = useMapCopy()
  const peekBase = summary.themes.find((t) => t.id === PREVIEW_THEME_ID)
  const peekTheme = peekBase && applyThemeCopy(peekBase, cms?.themes?.find((x) => x._key === PREVIEW_THEME_ID), richKit)
  const peekFamily = families.find((f) => f.themes.some((t) => t.id === PREVIEW_THEME_ID))
  const peekPlace = peekFamily && placeThemesInFamily(peekFamily, THEME_SIZE_K, THEME_GROW).find((x) => x.theme.id === PREVIEW_THEME_ID)
  const openPeek = () => onSelect(PREVIEW_THEME_ID)
  return (
    // With a drawer open, clicking the map itself (anywhere but a shape or label button) goes back to the map, same as "← Back".
    // Clicking another shape still opens that shape. Keyboard users have Escape and the Back button.
    <div
      ref={fieldRef}
      className={`w31-field${showPeek ? ' has-peek' : ''}${selectedId ? ' is-drawer-open' : ''}`}
      style={{ transform: `scale(${fieldZoom})` }}
      onClick={(e) => {
        if (selectedId && !(e.target as Element).closest('button, a')) onSelect(null)
      }}
    >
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
              // Cellular movement: the outline morphs between its shape and two wobbled versions (brand.css .w31-blob-fill).
              const [cellA, cellB] = cellFrames(t.shape, t.id)
              const cell = { ['--cell-0' as string]: t.shape, ['--cell-a' as string]: cellA, ['--cell-b' as string]: cellB, ['--cell-dur' as string]: `${11 + ((i * 41) % 6)}s`, ['--cell-delay' as string]: `-${(i * 29) % 9}s` }
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`w31-blob w31-blob-in-family${dimmed ? ' is-dimmed' : ''}${selectedId === t.id ? ' is-selected' : ''}${t.id === PREVIEW_THEME_ID ? ' is-peek' : ''}`}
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
                    <span className="w31-blob-fill" style={{ background: t.color, clipPath: t.shape, ...cell }} />
                  </span>
                  <span
                    className="w31-blob-fill w31-blob-crisp"
                    aria-hidden="true"
                    style={{ background: t.color, clipPath: t.shape, ['--fade' as string]: `${fadeAngle}deg`, ...cell }}
                  />
                  {/* Hover preview removed (2026-12-02); memory / case-study images on hover come later. */}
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
                  className={`w31-blob-label${dimmed ? ' is-dimmed' : ''}${t.id === PREVIEW_THEME_ID ? ' is-peek' : ''}`}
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

      {showPeek && peekTheme && peekFamily && peekPlace && (
        <>
          {/* Desktop: in the open space just right of the divider, level with the top of Humor. Unzoomed so it reads at its true size. */}
          <PreviewCard
            theme={peekTheme}
            onOpen={openPeek}
            className="is-desk"
            style={{
              left: CANVAS.divider + 18 / fieldZoom,
              top: peekFamily.y + peekPlace.dy - peekPlace.size / 2 - 28 / fieldZoom,
              ['--peek-unzoom' as string]: 1 / fieldZoom,
            }}
          />
          {mapSection && createPortal(<PreviewCard theme={peekTheme} onOpen={openPeek} className="is-mob" />, mapSection)}
        </>
      )}
    </div>
  )
}
