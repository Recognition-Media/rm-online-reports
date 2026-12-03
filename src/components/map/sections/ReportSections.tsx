'use client'

import { useEffect, useRef, useState } from 'react'
import { assetPath } from '@/lib/assetPath'
import type { MapContent, Quote, ReportSection, SectionModule, StatModule } from '../types'
import { countAt, parseCount, stepDelay } from './countUp'
import { splitBold } from './inline'

type Labels = MapContent['labels']

/** Vertical report sections (Story layout): one reading column per section; stat breaks and video interviews run wider. */
export function ReportSections({ sections, labels }: { sections: ReportSection[]; labels: Labels }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.id} id={`section-${s.id}`} className="w31-sec" style={{ ['--sec' as string]: s.color, ['--sec-ink' as string]: s.pillInk ?? 'var(--w31-ink)' }} aria-labelledby={`section-${s.id}-h`}>
          <div className="w31-sec-col w31-sec-head">
            <p className="w31-sec-pill">{s.pill}</p>
            <h2 id={`section-${s.id}-h`}><Inline text={s.headline} /></h2>
          </div>
          {s.modules.map((m, i) => <Module key={i} m={m} labels={labels} />)}
        </section>
      ))}
    </>
  )
}

function Module({ m, labels }: { m: SectionModule; labels: Labels }) {
  switch (m.type) {
    case 'copy':
      return (
        <div className={`w31-sec-col w31-sec-copy${m.emphasis ? ' is-emphasis' : ''}`}>
          {m.paragraphs.map((p) => <p key={p}><Inline text={p} /></p>)}
        </div>
      )
    case 'stat':
      return <Stat m={m} />
    case 'quote':
      return (
        <div className={`w31-sec-quotes${m.quotes.length > 1 ? ' is-pair' : ' w31-sec-col'}`}>
          {m.quotes.map((q) => <QuoteFigure key={q.text} q={q} />)}
        </div>
      )
    case 'pair': {
      // Quotes side by side like a quote pair. A video in the pair stays where a video interview always sits
      // (square player at the right edge, caption under it); its quote joins the pair, next to it.
      const video = m.items.find((it) => it.type === 'video')
      const quotes = (
        <div className="w31-sec-quotes is-pair">
          {m.items.map((it, i) =>
            it.type === 'quote' ? (
              it.quotes.map((q) => <QuoteFigure key={q.text} q={q} />)
            ) : (
              <figure key={i}>
                <blockquote>“{it.quote}”</blockquote>
              </figure>
            ),
          )}
        </div>
      )
      if (!video || video.type !== 'video') return quotes
      // Staggered (designer, 2026-12-02): the quote runs wide across the top; the video's own quote and the video
      // step down to the right, the video at its usual size with its caption under it.
      const lead = m.items.find((it) => it.type === 'quote')
      return (
        <div className="w31-sec-stagger">
          {lead && lead.type === 'quote' && lead.quotes.map((q) => <QuoteFigure key={q.text} q={q} />)}
          <blockquote className="w31-sec-stagger-quote">“{video.quote}”</blockquote>
          <figure className="w31-sec-stagger-video">
            <Player src={video.src} poster={video.poster} length={video.length} label={video.name} labels={labels} shape="square" />
            <figcaption className="w31-sec-by">
              <strong><Name name={video.name} link={video.link} /></strong>
              {video.role && <span>{video.role}</span>}
            </figcaption>
          </figure>
        </div>
      )
    }
    case 'video':
      return (
        <div className="w31-sec-voice">
          <blockquote>“{m.quote}”</blockquote>
          <figure>
            <Player src={m.src} poster={m.poster} length={m.length} label={m.name} labels={labels} shape="square" />
            <figcaption className="w31-sec-by">
              <strong><Name name={m.name} link={m.link} /></strong>
              {m.role && <span>{m.role}</span>}
            </figcaption>
          </figure>
        </div>
      )
    case 'case':
      return (
        <div className="w31-sec-case">
          <Player src={m.src} poster={m.poster} label={m.title} labels={labels} shape="wide" />
          <div>
            <p className="w31-sec-case-k">Case study</p>
            <h3>{m.title}</h3>
            <p>{m.line}</p>
          </div>
        </div>
      )
  }
}

const COUNT_MS = 1200

/**
 * Plays once when the stat scrolls into view: the number counts up from 0 while the meter fills step by step.
 * Skipped (final state shown) for reduced motion, and if the stat is already on screen when it mounts.
 * Drives the DOM directly (a class on the stat, the counting text), so the animation causes no re-renders.
 */
/** Bars (and their counting %) take this long to grow in; each starts BAR_STAGGER after the one above. */
const BAR_MS = 1100
const BAR_STAGGER = 160

function useStatReveal(big?: string) {
  const ref = useRef<HTMLDivElement>(null)
  const liveRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    const live = liveRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    const count = live && big ? parseCount(big) : null
    let raf = 0
    const timers: number[] = []
    // Per-item counters (e.g. each bar's %): [data-count] holds the target, [data-delay] its start in ms.
    const items = [...el.querySelectorAll<HTMLElement>('[data-count]')]
    el.classList.add('is-waiting')
    if (live && count) live.textContent = `0${count.suffix}`
    for (const it of items) it.textContent = '0%'
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        el.classList.replace('is-waiting', 'is-playing')
        for (const it of items) {
          const to = Number(it.dataset.count)
          timers.push(
            window.setTimeout(() => {
              const t0 = performance.now()
              const step = (now: number) => {
                const p = (now - t0) / BAR_MS
                it.textContent = `${countAt(to, p)}%`
                if (p < 1) requestAnimationFrame(step)
              }
              requestAnimationFrame(step)
            }, Number(it.dataset.delay ?? 0)),
          )
        }
        if (!count) return
        const start = performance.now()
        const tick = (now: number) => {
          const p = (now - start) / COUNT_MS
          live!.textContent = `${countAt(count.to, p)}${count.suffix}`
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      for (const it of items) it.textContent = `${it.dataset.count}%`
      el.classList.remove('is-waiting', 'is-playing')
      if (live && big) live.textContent = big
    }
  }, [big])
  return { ref, liveRef }
}

/** Stat break: the Judges' finding leads, then the meter or rows, then the survey question in quotes as a small source line. */
function QuoteFigure({ q }: { q: Quote }) {
  return (
    <figure>
      <blockquote>“{q.text}”</blockquote>
      {q.name && (
        <figcaption className={`w31-sec-by${q.photo ? ' has-photo' : ''}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
          {q.photo && <img className="w31-sec-photo" src={assetPath(q.photo)} alt="" loading="lazy" />}
          {q.photo ? (
            // With a headshot, the name and role stack beside it.
            <span className="w31-sec-who">
              <strong><Name name={q.name} link={q.link} /></strong>
              {q.role && <span>{q.role}</span>}
            </span>
          ) : (
            <span>
              <strong><Name name={q.name} link={q.link} /></strong>
              {q.role && <span> · {q.role}</span>}
            </span>
          )}
        </figcaption>
      )}
      {q.cta && (
        <a className="w31-sec-cta" href={q.cta.href} target="_blank" rel="noopener noreferrer">
          {q.cta.label}
        </a>
      )}
    </figure>
  )
}

/** Copy with **bold**, {{accent}} and [link](url) markers; links open in a new tab. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {splitBold(text).map((part, i) =>
        part.href ? (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a>
        ) : part.bold ? (
          <strong key={i}><Numbers text={part.text} /></strong>
        ) : part.accent ? (
          <span key={i} className="w31-sec-accent">{part.text}</span>
        ) : (
          <Numbers key={i} text={part.text} />
        ),
      )}
    </>
  )
}

/** Numbers in running copy (57%, 10 hours, 30 seconds) set in the Terminal display face, like the data modules (Nick: more emphasis). */
const NUM = /(\d+(?:\.\d+)?%|\d+ seconds|\d+ hours)/g
function Numbers({ text }: { text: string }) {
  const bits = text.split(NUM)
  if (bits.length === 1) return <>{text}</>
  return <>{bits.map((b, i) => (i % 2 ? <span key={i} className="w31-sec-num">{b}</span> : b))}</>
}

function Name({ name, link }: { name: string; link?: string }) {
  return link ? <a href={link} target="_blank" rel="noopener noreferrer">{name}</a> : <>{name}</>
}

function Stat({ m }: { m: StatModule }) {
  const { ref, liveRef } = useStatReveal(m.variant === 'split' || m.variant === 'bars' ? undefined : m.big)
  if (m.variant === 'bars') {
    return (
      <div className="w31-sec-col">
        <div ref={ref} className="w31-sec-stat is-bars">
          <p className="w31-sec-cap">{m.caption}</p>
          <ol className="w31-sec-bars">
            {m.bars.map((b, i) => (
              <li key={b.label} style={{ ['--v' as string]: `${b.value}%`, ['--d' as string]: `${i * BAR_STAGGER}ms`, ['--bar-ms' as string]: `${BAR_MS}ms` }}>
                <span className="w31-sec-bars-label">{b.label}</span>
                <span className="w31-sec-bars-track" aria-hidden="true"><i /></span>
                <b className="w31-sec-bars-val" data-count={b.value} data-delay={i * BAR_STAGGER}>{b.value}%</b>
              </li>
            ))}
          </ol>
          {m.question && <p className="w31-sec-q">“{m.question}”</p>}
        </div>
      </div>
    )
  }
  if (m.variant === 'split') {
    return (
      <div className="w31-sec-col">
        <div ref={ref} className="w31-sec-stat is-split" style={{ ['--count-ms' as string]: `${COUNT_MS}ms` }}>
          <p className="w31-sec-cap">{m.caption}</p>
          {/* The bar, then the labels in a row with the same proportions so each sits under its segment (a list on phones). */}
          <div className="w31-sec-split" aria-hidden="true">
            {m.parts.map((p, i) => (
              <span key={p.label} className="w31-sec-split-bar" style={{ ['--c' as string]: p.color, flexGrow: p.value, ['--d' as string]: `${i * 120}ms` }}>
                {p.value}%
              </span>
            ))}
          </div>
          <ol className="w31-sec-split-legend">
            {m.parts.map((p, i) => (
              <li key={p.label} style={{ ['--c' as string]: p.color, flexGrow: p.value }}>
                <span className="w31-sec-split-rank">{String(i + 1).padStart(2, '0')}</span>
                <span className="w31-sec-split-pct">{p.value}%</span>
                <span className="w31-sec-split-label">
                  {p.label}
                  {p.detail && <small>{p.detail}</small>}
                </span>
              </li>
            ))}
          </ol>
          {m.question && <p className="w31-sec-q">“{m.question}”</p>}
        </div>
      </div>
    )
  }
  return (
    <div className="w31-sec-col">
      <div ref={ref} className="w31-sec-stat" style={{ ['--count-ms' as string]: `${COUNT_MS}ms` }}>
        <div className="w31-sec-figure">
          <p className="w31-sec-big">
            {/* The final value holds the width so the counting digits don't shift the layout. */}
            <span className="w31-sec-big-hold" aria-hidden="true">{m.big}</span>
            <span ref={liveRef} className="w31-sec-big-live" aria-hidden="true">{m.big}</span>
            <span className="map-visually-hidden">{m.big}{m.unit && ` ${m.unit}`}</span>
          </p>
          {m.unit && <p className="w31-sec-unit" aria-hidden="true">{m.unit}</p>}
        </div>
        <div>
          <p className="w31-sec-cap">{m.caption}</p>
          {m.variant === 'meter' && (
            <>
              <div className="w31-sec-meter" role="img" aria-label={`${m.value} out of 100`}>
                {Array.from({ length: 20 }, (_, k) => {
                  const on = Math.round(m.value / 5)
                  return <i key={k} style={k < on ? { ['--d' as string]: `${Math.round(stepDelay(k, on) * COUNT_MS)}ms` } : undefined} className={k === on - 1 ? 'is-hi' : k < on ? 'is-on' : undefined} />
                })}
              </div>
              <div className="w31-sec-ends"><span>{m.minLabel}</span><span>{m.maxLabel}</span></div>
            </>
          )}
          {m.variant === 'rows' && (
            <ul className="w31-sec-rows">
              {m.rows.map((r) => (
                <li key={r.label} className={r.highlight ? 'is-hi' : undefined}>
                  <b>{r.value}</b>
                  <span>{r.label}{r.detail && <small>{r.detail}</small>}</span>
                </li>
              ))}
            </ul>
          )}
          {m.question && <p className="w31-sec-q">“{m.question}”</p>}
        </div>
      </div>
    </div>
  )
}

/** Poster with a play button; plays inline with controls once clicked. Without a src, a "coming soon" placeholder shows. */
function Player({ src, poster, length, label, labels, shape }: { src?: string; poster?: string; length?: string; label: string; labels: Labels; shape: 'square' | 'wide' }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <div className={`w31-sec-frame is-${shape}`}>
      {src ? (
        <video
          ref={ref}
          src={assetPath(src)}
          poster={poster ? assetPath(poster) : undefined}
          playsInline
          preload="none"
          controls={started}
          aria-label={label}
        />
      ) : (
        <span className="w31-sec-soon">{labels.videoSoon}</span>
      )}
      {!started && (
        <button
          type="button"
          className="w31-sec-play"
          aria-label={`${labels.playVideo}: ${label}`}
          aria-disabled={!src}
          onClick={() => {
            if (!src) return
            setStarted(true)
            ref.current?.play()
          }}
        >
          <span aria-hidden="true">▶</span>
        </button>
      )}
      {!started && length && <span className="w31-sec-len">{length}</span>}
    </div>
  )
}
