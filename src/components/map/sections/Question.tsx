'use client'

import { useEffect, useRef } from 'react'
import type { QuestionSection } from '../types'
import { RichParas } from './Rich'

/** Share of the screen width the widest line fills (all lines share one size). */
const WIDTH_SHARE = 0.82
/** Phones: the question fills more of the width. */
const PHONE_WIDTH_SHARE = 0.9

function Line({ text, accent }: QuestionSection['lines'][number]) {
  if (!accent) return <>{text}</>
  const i = text.indexOf(accent.word)
  return (
    <>
      {text.slice(0, i)}
      <span style={{ color: accent.color }}>{accent.word}</span>
      {text.slice(i + accent.word.length)}
    </>
  )
}

/**
 * The report's opening (3C): the question unfurls one line at a time as you scroll
 * (all lines one size, kept centered as they build, with a Scroll cue), then the copy follows underneath.
 */
export function Question({ s }: { s: QuestionSection }) {
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const rows = [...scene.querySelectorAll<HTMLElement>('.map-q-line')]
    const heading = scene.querySelector<HTMLElement>('h2')
    const cue = scene.querySelector<HTMLElement>('.map-q-cue')
    const inner = rows.map((r) => r.firstElementChild as HTMLElement)
    // Phones (and reduced motion): no pinned unfurl, every line shows at once (mobile review 2026-12-03: the pinned full screen left big empty bands).
    const phone = window.matchMedia('(max-width: 700px)').matches
    const reduce = phone || window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // One size for every line: the widest fills WIDTH_SHARE of the screen; smaller if the lines would overflow the screen height.
    const fit = () => {
      rows.forEach((r) => (r.style.fontSize = '100px'))
      // GT is italic: the last letter leans past its measured width, so allow ~3% extra.
      const widest = Math.max(...inner.map((el) => el.getBoundingClientRect().width / 0.97))
      let size = (100 * window.innerWidth * (phone ? PHONE_WIDTH_SHARE : WIDTH_SHARE)) / widest
      rows.forEach((r) => (r.style.fontSize = `${size}px`))
      const h = rows.reduce((t, r) => t + r.getBoundingClientRect().height, 0)
      const room = window.innerHeight - 140
      if (h > room) size *= room / h
      rows.forEach((r) => (r.style.fontSize = `${size}px`))
    }
    const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3))
    const render = () => {
      const r = scene.getBoundingClientRect()
      const p = reduce ? 1 : Math.min(1, Math.max(0, -r.top / Math.max(1, scene.offsetHeight - window.innerHeight)))
      // The first line is already up; the rest arrive over the first 75% of a short scroll.
      const step = 0.75 / Math.max(1, inner.length - 1)
      let hidden = 0
      inner.forEach((el, i) => {
        const t = i === 0 ? 1 : ease((p - (i - 1) * step) / (step * 0.9))
        el.style.transform = `translateY(${(1 - t) * 105}%)`
        el.style.opacity = String(t)
        hidden += (1 - t) * rows[i].getBoundingClientRect().height
      })
      // Keep the lines that are showing centered on screen, so there's no block of empty space below them.
      if (heading) heading.style.transform = `translateY(${hidden / 2}px)`
      if (cue) {
        // Fade the cue out as the last line arrives, and never let the copy scroll into it.
        const lastLine = 1 - Math.min(1, Math.max(0, (p - 0.5) / 0.2))
        const body = scene.parentElement?.querySelector('.map-question-body')
        const clear = body ? body.getBoundingClientRect().top - cue.getBoundingClientRect().bottom > 40 : true
        cue.style.opacity = clear ? String(lastLine) : '0'
      }
    }
    const onResize = () => {
      fit()
      render()
    }
    onResize()
    document.fonts?.ready.then(onResize)
    window.addEventListener('scroll', render, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', render)
      window.removeEventListener('resize', onResize)
    }
  }, [s.lines])

  return (
    <section id={s.id} className="map-question" aria-labelledby={`${s.id}-h`}>
      <div className="map-q-scene" ref={sceneRef}>
        <div className="map-q-stage">
          <h2 id={`${s.id}-h`} aria-label={s.lines.map((l) => l.text).join(' ')}>
            {s.lines.map((l) => (
              <span key={l.text} className="map-q-line" aria-hidden="true">
                <span><Line {...l} /></span>
              </span>
            ))}
          </h2>
          <p className="map-q-cue" aria-hidden="true">
            <span className="map-q-cue-text">Scroll</span>
            <span className="map-q-cue-arrow">↓</span>
          </p>
        </div>
      </div>
      {(s.subhead || s.copy?.length) && (
        <div className="map-question-body">
          {s.subhead && <p className="map-question-subhead">{s.subhead}</p>}
          <RichParas value={s.copy} mode="color" accentColor={s.copyAccent} />
        </div>
      )}
    </section>
  )
}
