'use client'

import { useRef, useState } from 'react'
import { assetPath } from '@/lib/assetPath'

import type { PanelProps } from '../../types'
import { SidePanel } from '../../SidePanel'
import { summary } from './summary'
import { poleCopy } from './content'
import { rankPole, type CaseStudy, type Pole } from './themeMath'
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
        {/* People first (2026-12-02): their memories, then why the theme works, then a Webby-honored example. */}
        {t.answers.length > 0 && (
          <>
            <p className="w31-drawer-label is-first">Collective Memories</p>
            {t.answers.map((a) => (
              // The memory first (what they remembered), then their reason why.
              <figure key={a.project} className="w31-drawer-mem is-memory">
                <figcaption>{a.link ? <a href={a.link} target="_blank" rel="noopener noreferrer">{a.project}</a> : a.project}</figcaption>
                <blockquote>“{a.why}”</blockquote>
              </figure>
            ))}
          </>
        )}
        <p className="w31-drawer-label">Why It Works</p>
        <p className="w31-drawer-copy is-after-label">{t.copy ?? '[Copy TK: why this makes work stick, and what it means for people making work.]'}</p>
        {t.caseStudy && <CaseStudyBlock c={t.caseStudy} />}
      </div>
    </SidePanel>
  )
}

/** Case study: a Webby-honored project, with its video (poster + play; native controls once playing). */
function CaseStudyBlock({ c }: { c: CaseStudy }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <figure className="w31-drawer-case">
      <p className="w31-drawer-label">Case Study</p>
      <h3 className="w31-drawer-case-title">{c.title}</h3>
      <p className="w31-drawer-case-award">{c.awardHref ? <a href={c.awardHref} target="_blank" rel="noopener noreferrer">{c.award}</a> : c.award}</p>
      {c.src && (
        <div className="w31-drawer-case-video">
          <video ref={ref} src={assetPath(c.src)} poster={c.poster ? assetPath(c.poster) : undefined} playsInline preload="none" controls={started} aria-label={c.title} />
          {!started && (
            <button
              type="button"
              className="w31-drawer-case-play"
              aria-label={`Watch the video: ${c.title}${c.length ? ` (${c.length})` : ''}`}
              onClick={() => {
                setStarted(true)
                ref.current?.play()
              }}
            >
              <span aria-hidden="true">▶</span> Watch{c.length && <span className="w31-drawer-case-len">{c.length}</span>}
            </button>
          )}
        </div>
      )}
      <figcaption className="w31-drawer-case-line">{c.line}</figcaption>
    </figure>
  )
}
