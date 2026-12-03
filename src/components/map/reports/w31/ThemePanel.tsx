'use client'

import { useRef, useState, type MouseEvent } from 'react'
import { assetPath } from '@/lib/assetPath'

import type { PanelProps } from '../../types'
import { SidePanel } from '../../SidePanel'
import { summary } from './summary'
import { poleCopy } from './content'
import { rankPole, type CaseStudy, type Pole, type Theme } from './themeMath'
import { RichLine, RichParas } from '../../sections/Rich'
import { groupByProject } from './memoryGroups'
import { drawerNeighbors } from './drawerNav'
import { useMapCopy } from '../../copy/context'
import { applyPoleCopy, applyThemeCopy } from './themeCopy'
import { richKit } from '../../copy/rich'

/**
 * Drawers, in the report's type system (2026-12-01): GT pill + GT headline, Aktiv copy,
 * Terminal caps section label, memories as quote + dot caption. No percentages (Nick's feedback).
 */
/** Full memory lists are parked until every theme's export is in (Jordana, 2026-12-02); the Craft and Emotion lists stay in themes.ts. */
const SHOW_ALL_MEMORIES = false

export function ThemePanel({ id, onClose, onSelect }: PanelProps) {
  // CMS copy ("Interactive Map" tab) over the text in code.
  const cms = useMapCopy()
  if (id.startsWith('pole:')) {
    const pole = id.slice(5) as Pole
    if (!poleCopy[pole]) return null
    const info = applyPoleCopy(poleCopy[pole], cms?.poles?.find((p) => p._key === pole), richKit)
    return (
      <SidePanel onClose={onClose} closeLabel="← Back">
        <div className="w31-drawer" style={{ ['--fam' as string]: pole === 'meaning' ? 'var(--w31-orange)' : 'var(--w31-blue)' }}>
          <p className="w31-drawer-pill">{info.name}</p>
          <h2 className="w31-drawer-headline">{info.headline}</h2>
          <RichParas value={info.copy} mode="underline" pClass="w31-drawer-copy" />
          {info.quote && (
            <figure className="w31-drawer-mem">
              <blockquote>“<RichLine value={info.quote.text} mode="underline" />”</blockquote>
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

  const base = summary.themes.find((x) => x.id === id)
  if (!base) return null
  const t = { ...base, ...applyThemeCopy(base, cms?.themes?.find((x) => x._key === base.id), richKit) }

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
        {t.copy ? <RichParas value={t.copy} mode="underline" pClass="w31-drawer-copy is-after-label" /> : <p className="w31-drawer-copy is-after-label">[Copy TK: why this makes work stick, and what it means for people making work.]</p>}
        {t.caseStudy && <CaseStudyBlock c={t.caseStudy} />}
        {SHOW_ALL_MEMORIES && t.allMemories && t.allMemories.length > 0 && <AllMemories theme={t.name} items={t.allMemories} />}
        <DrawerSteps id={t.id} onSelect={onSelect} />
      </div>
    </SidePanel>
  )
}

/** Previous / next theme at the foot of every theme drawer, so readers can move through all 18 without going back to the map. */
function DrawerSteps({ id, onSelect }: { id: string; onSelect: (id: string) => void }) {
  const n = drawerNeighbors(id)
  if (!n) return null
  const name = (x: string) => summary.themes.find((t) => t.id === x)?.name ?? x
  const go = (e: MouseEvent<HTMLButtonElement>, to: string) => {
    // The drawer stays open and swaps its content, so start the next theme at its top.
    e.currentTarget.closest('.map-panel')?.scrollTo({ top: 0 })
    onSelect(to)
  }
  return (
    <nav className="w31-drawer-steps" aria-label="More themes">
      <button type="button" className="w31-drawer-step is-prev" onClick={(e) => go(e, n.prev)}>
        ← {name(n.prev)}
      </button>
      <button type="button" className="w31-drawer-step is-next" onClick={(e) => go(e, n.next)}>
        {name(n.next)} →
      </button>
    </nav>
  )
}

/** Case study: a Webby-honored project, with its video (poster + play; native controls once playing). */
function CaseStudyBlock({ c }: { c: CaseStudy }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const playable = Boolean(c.src || c.youtube || c.vimeo)
  const embed = c.youtube
    ? `https://www.youtube-nocookie.com/embed/${c.youtube}?autoplay=1&rel=0`
    : c.vimeo
      ? `https://player.vimeo.com/video/${c.vimeo}?autoplay=1&dnt=1`
      : null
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
          {embed && started ? (
            // YouTube/Vimeo play in place once the reader asks for it (privacy-friendly embeds; nothing loads before the click).
            <iframe
              src={embed}
              title={c.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : embed ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template
            <img src={c.poster ? assetPath(c.poster) : c.youtube ? `https://i.ytimg.com/vi/${c.youtube}/hqdefault.jpg` : ''} alt="" />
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
      {!playable && c.href && c.poster && (
        // No video: the still links to the project, with a "Visit" pill in place of Watch.
        <a className="w31-drawer-case-video" href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${c.cta ?? 'Visit'}: ${c.title} (opens in a new tab)`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
          <img src={assetPath(c.poster)} alt="" />
          <span className="w31-drawer-case-play" aria-hidden="true">{c.cta ?? 'Visit'} <span>↗</span></span>
        </a>
      )}
      {c.line && <figcaption className="w31-drawer-case-line">{c.line}</figcaption>}
      {c.credit && <p className="w31-drawer-case-credit">{c.credit}</p>}
    </figure>
  )
}

/** Every memory in the theme, closed by default; opens under the case study as one list (each row says who: a judge or a Community Talk). */
function AllMemories({ theme, items }: { theme: string; items: NonNullable<Theme['allMemories']> }) {
  return (
    <details className="w31-drawer-all">
      <summary>
        <span className="w31-drawer-all-open">See All {theme} Memories</span>
        <span className="w31-drawer-all-close">Hide {theme} Memories</span>
      </summary>
      <ul>
        {groupByProject(items).map((g) => (
          // A project named by several people appears once: the first person's words, and "×N" for how many named it.
          <li key={g.project}>
            <strong>
              {g.project}
              {g.voices.length > 1 && (
                <span className="w31-drawer-all-times" aria-label={`named ${g.voices.length} times`}>×{g.voices.length}</span>
              )}
            </strong>
            <span>“{g.voices[0].why}”</span>
            {g.voices[0].by && <small>{g.voices[0].by}</small>}
          </li>
        ))}
      </ul>
    </details>
  )
}
