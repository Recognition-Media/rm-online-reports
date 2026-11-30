'use client'

import { useEffect, useRef } from 'react'
import type { QuestionSection } from '../types'
import { splitBold } from './inline'

/** Share of the screen width the widest line fills (all lines share one size). */
const WIDTH_SHARE = 0.82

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
 * The report's opening: the question unfurls one line at a time as you scroll
 * (all lines one size, centered), then the copy follows underneath.
 */
export function Question({ s }: { s: QuestionSection }) {
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const rows = [...scene.querySelectorAll<HTMLElement>('.map-q-line')]
    const inner = rows.map((r) => r.firstElementChild as HTMLElement)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // One size for every line: the widest fills WIDTH_SHARE of the screen; smaller if the lines would overflow the screen height.
    const fit = () => {
      rows.forEach((r) => (r.style.fontSize = '100px'))
      // GT is italic: the last letter leans past its measured width, so allow ~3% extra.
      const widest = Math.max(...inner.map((el) => el.getBoundingClientRect().width / 0.97))
      let size = (100 * window.innerWidth * WIDTH_SHARE) / widest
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
      const step = 0.8 / inner.length
      inner.forEach((el, i) => {
        // The first line is already up when the reader arrives.
        const t = i === 0 ? 1 : ease((p - (0.04 + (i - 1) * step)) / (step * 0.8))
        el.style.transform = `translateY(${(1 - t) * 105}%)`
        el.style.opacity = String(t)
      })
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
        </div>
      </div>
      {(s.subhead || s.copy?.length) && (
        <div className="map-question-body">
          {s.subhead && <p className="map-question-subhead">{s.subhead}</p>}
          {s.copy?.map((p) => (
            <p key={p}>{splitBold(p).map((part, i) => (part.bold ? <strong key={i}>{part.text}</strong> : part.text))}</p>
          ))}
        </div>
      )}
    </section>
  )
}
