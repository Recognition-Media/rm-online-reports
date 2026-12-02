'use client'

import type { PanelProps } from '../../types'
import { SidePanel } from '../../SidePanel'
import { summary } from './summary'
import { poleCopy } from './content'
import { rankPole, type Pole } from './themeMath'
import { splitBold } from '../../sections/inline'

/**
 * Drawers, in the report's type system (2026-12-01): GT pill + GT headline, Aktiv copy,
 * Terminal caps section label, memories as quote + dot caption. No percentages (Nick's feedback).
 */
export function ThemePanel({ id, onClose, onSelect }: PanelProps) {
  if (id.startsWith('pole:')) {
    const pole = id.slice(5) as Pole
    const info = poleCopy[pole]
    if (!info) return null
    return (
      <SidePanel onClose={onClose} closeLabel="← Back">
        <div className="w31-drawer" style={{ ['--fam' as string]: pole === 'meaning' ? 'var(--w31-orange)' : 'var(--w31-blue)' }}>
          <p className="w31-drawer-pill">{info.name}</p>
          <h2 className="w31-drawer-headline">{info.headline}</h2>
          <p className="w31-drawer-copy">{info.copy}</p>
          {info.quote && (
            <figure className="w31-drawer-mem">
              <blockquote>“{splitBold(info.quote.text).map((part, i) => (part.bold ? <strong key={i}>{part.text}</strong> : part.text))}”</blockquote>
              <figcaption>{info.quote.name}</figcaption>
            </figure>
          )}
          <p className="w31-drawer-label">{info.listLabel}</p>
          <ol className="w31-drawer-themes">
            {rankPole(summary, pole).map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => onSelect(t.id)} style={{ ['--dot' as string]: t.color }}>
                  {t.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </SidePanel>
    )
  }

  const t = summary.themes.find((x) => x.id === id)
  if (!t) return null

  return (
    // Full-color drawer in the theme's color (art director feedback, 2026-12-02); text in the theme's contrast ink.
    <SidePanel
      onClose={onClose}
      closeLabel="← Back"
      className="is-color"
      style={{ ['--panel-bg' as string]: t.color, ['--panel-ink' as string]: t.ink }}
    >
      <div className="w31-drawer" style={{ ['--fam' as string]: t.color }}>
        <p className="w31-drawer-pill">{t.family ? `${t.family} · ${t.name}` : t.name}</p>
        <h2 className="w31-drawer-headline">{t.line}</h2>
        <p className="w31-drawer-copy">{t.copy ?? '[Copy TK: why this makes work stick, and what it means for people making work.]'}</p>
        {t.answers.length > 0 && (
          <>
            <p className="w31-drawer-label">What People Remembered</p>
            {t.answers.map((a) => (
              <figure key={a.project} className="w31-drawer-mem">
                <blockquote>“{a.why}”</blockquote>
                <figcaption>{a.project}</figcaption>
              </figure>
            ))}
          </>
        )}
      </div>
    </SidePanel>
  )
}
