'use client'

import { useEffect, useRef, useState } from 'react'
import { assetPath } from '@/lib/assetPath'
import type { MethodSection } from '../types'
import { splitBold } from './inline'

/** Dot colors for pop-up lists: the W31 brand colors, repeating (forest is left out — too dark on the black pop-up). */
const DOTS = ['var(--w31-orange)', 'var(--w31-pink)', 'var(--w31-yellow)', 'var(--w31-blue)', 'var(--w31-green)', 'var(--w31-watermelon)']

/** "This Report Was Made With Collective Memories": static headline (GT + circled Terminal Open), copy, numbers, copy. */
export function Method({ s }: { s: MethodSection }) {
  const { headline } = s
  // The memory images fade in once the headline reaches the middle of the screen.
  const headRef = useRef<HTMLHeadingElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = headRef.current
    if (!el || shown) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { rootMargin: '0px 0px -40% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [shown])
  // The edge glows slide in from both sides once the section starts to come into view (once; skipped for reduced motion
  // or if the section is already on screen). Driven by classes on the section so it costs no re-renders.
  const sectionRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sectionRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return
    el.classList.add('is-glow-waiting')
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        el.classList.replace('is-glow-waiting', 'is-glow-in')
      },
      { rootMargin: '0px 0px -20% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      el.classList.remove('is-glow-waiting', 'is-glow-in')
    }
  }, [])
  const memory = (place: 'headline' | 'copy') =>
    s.memories
      ?.filter((m) => m.place === place)
      .map((m) => (
        <figure key={m.src} className={`map-memory map-memory-${place}${shown ? ' is-shown' : ''}`} style={{ ['--dot' as string]: m.color }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
          <img src={assetPath(m.src)} alt={m.alt} loading="lazy" />
          <figcaption>{m.caption}</figcaption>
        </figure>
      ))
  return (
    <section id={s.id} ref={sectionRef} className="map-method" aria-labelledby={`${s.id}-h`}>
      {memory('headline')}
      {/* The multicolor brand shape down both edges (design team frame, 2026-12-01): its pink/lavender side shows on the
          left, its yellow/blue side on the right; the rest runs off-screen. */}
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className={`map-method-glow is-${side}`} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
          <img src={assetPath('/map/w31/glow-multi.webp')} alt="" loading="lazy" />
        </div>
      ))}
      <h2 id={`${s.id}-h`} className="map-method-head" ref={headRef}>
        {headline.lines.map((l) => (
          <span key={l} className="map-method-gt">{l}</span>
        ))}
        <span className="map-method-open">
          {headline.open}{' '}
          <span className="map-circled" style={{ ['--circle' as string]: `url(${assetPath('/map/w31/circle.png')})` }}>
            {headline.circled}
          </span>
        </span>
      </h2>
      <div className="map-method-copy">
        {memory('copy')}
        {s.intro.map((p) => (
          <p key={p}>{splitBold(p).map((part, i) => (part.bold ? <strong key={i}>{part.text}</strong> : part.text))}</p>
        ))}
      </div>
      <ul className="map-method-stats">
        {s.stats.map((st) => (
          <li
            key={st.label}
            style={{ ['--c' as string]: st.color }}
            className={st.list ? 'has-list' : undefined}
            // Focusable so the pop-up also opens on tap and keyboard.
            tabIndex={st.list ? 0 : undefined}
            aria-label={st.list ? `${st.value} ${st.label}: ${st.list.join(', ')}` : undefined}
          >
            <span className="map-method-num">{st.value}</span>
            <span className="map-method-lab">{st.label}</span>
            {st.detail && <span className="map-method-det">{st.detail}</span>}
            {st.list && (
              <ul className="map-method-pop" aria-hidden="true">
                {st.list.map((item, i) => (
                  <li key={item} style={{ ['--dot' as string]: DOTS[i % DOTS.length] }}>{item}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {s.outro.length > 0 && <div className="map-method-copy">{s.outro.map((p) => <p key={p}>{p}</p>)}</div>}
    </section>
  )
}
