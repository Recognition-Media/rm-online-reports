'use client'

import { useRef, useState } from 'react'
import { assetPath } from '@/lib/assetPath'

import type { PanelProps } from '../../types'
import { SidePanel } from '../../SidePanel'
import { summary } from './summary'
import { poleCopy } from './content'
import { rankPole, type CaseStudy, type Pole, type Theme } from './themeMath'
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
            <p className="w31-drawer-label is-first">
              Collective Memories{t.mentions ? <span className="w31-drawer-count">{t.mentions} memories</span> : null}
            </p>
            {t.answers.map((a) => (
              <figure key={a.project} className="w31-drawer-mem">
                <blockquote>“{a.why}”</blockquote>
                <figcaption>{a.link ? <a href={a.link} target="_blank" rel="noopener noreferrer">{a.project}</a> : a.project}</figcaption>
                {a.by && <p className="w31-drawer-mem-by">— {a.by}</p>}
              </figure>
            ))}
          </>
        )}
        <p className="w31-drawer-label">Why It Works</p>
        <p className="w31-drawer-copy is-after-label">{t.copy ?? '[Copy TK: why this makes work stick, and what it means for people making work.]'}</p>
        {t.caseStudy && <CaseStudyBlock c={t.caseStudy} />}
        {t.allMemories && t.allMemories.length > 0 && <AllMemories theme={t.name} items={t.allMemories} total={t.allMemories.length + t.answers.length} />}
      </div>
    </SidePanel>
  )
}

/** Case study: a Webby-honored project, with its video (poster + play; native controls once playing). */
function CaseStudyBlock({ c }: { c: CaseStudy }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const playable = Boolean(c.src || c.youtube)
  const play = () => {
    setStarted(true)
    if (c.src) ref.current?.play()
  }
  return (
    <figure className="w31-drawer-case">
      <p className="w31-drawer-label">Case Study</p>
      <h3 className="w31-drawer-case-title">{c.title}</h3>
      {c.award && <p className="w31-drawer-case-award">{c.awardHref ? <a href={c.awardHref} target="_blank" rel="noopener noreferrer">{c.award}</a> : c.award}</p>}
      {playable && (
        <div className="w31-drawer-case-video">
          {c.youtube && started ? (
            // YouTube plays in place once the reader asks for it (privacy-enhanced embed; nothing loads before the click).
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${c.youtube}?autoplay=1&rel=0`}
              title={c.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : c.youtube ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template
            <img src={c.poster ? assetPath(c.poster) : `https://i.ytimg.com/vi/${c.youtube}/hqdefault.jpg`} alt="" />
          ) : (
            <video ref={ref} src={assetPath(c.src!)} poster={c.poster ? assetPath(c.poster) : undefined} playsInline preload="none" controls={started} aria-label={c.title} />
          )}
          {!started && (
            <button type="button" className="w31-drawer-case-play" aria-label={`Watch the video: ${c.title}${c.length ? ` (${c.length})` : ''}`} onClick={play}>
              <span aria-hidden="true">▶</span> Watch{c.length && <span className="w31-drawer-case-len">{c.length}</span>}
            </button>
          )}
        </div>
      )}
      {c.line && <figcaption className="w31-drawer-case-line">{c.line}</figcaption>}
      {c.credit && <p className="w31-drawer-case-credit">{c.credit}</p>}
    </figure>
  )
}

/** Every memory in the theme, closed by default; opens under the case study. Judges first, then Community Talks. */
function AllMemories({ theme, items, total }: { theme: string; items: NonNullable<Theme['allMemories']>; total: number }) {
  const groups = [
    { key: 'judge', label: 'From Webby Judges' },
    { key: 'community', label: 'From Community Talks' },
  ] as const
  return (
    <details className="w31-drawer-all">
      <summary>
        <span className="w31-drawer-all-open">See all {total} {theme} memories</span>
        <span className="w31-drawer-all-close">Hide {theme} memories</span>
      </summary>
      {groups.map((g) => {
        const rows = items.filter((m) => m.group === g.key)
        if (!rows.length) return null
        return (
          <div key={g.key} className="w31-drawer-all-group">
            <p className="w31-drawer-all-h">{g.label}</p>
            <ul>
              {rows.map((m, i) => (
                <li key={i}>
                  <strong>{m.project}</strong>
                  <span>“{m.why}”</span>
                  {m.by && <small>{m.by}</small>}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </details>
  )
}
