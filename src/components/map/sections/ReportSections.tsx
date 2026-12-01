'use client'

import { useRef, useState } from 'react'
import { assetPath } from '@/lib/assetPath'
import type { MapContent, ReportSection, SectionModule, StatModule } from '../types'

type Labels = MapContent['labels']

/** Vertical report sections (Story layout): one reading column per section; stat breaks and video interviews run wider. */
export function ReportSections({ sections, labels }: { sections: ReportSection[]; labels: Labels }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.id} id={`section-${s.id}`} className="w31-sec" style={{ ['--sec' as string]: s.color }} aria-labelledby={`section-${s.id}-h`}>
          <div className="w31-sec-col w31-sec-head">
            <p className="w31-sec-pill">{s.pill}</p>
            <h2 id={`section-${s.id}-h`}>{s.headline}</h2>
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
          {m.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
      )
    case 'stat':
      return <Stat m={m} />
    case 'quote':
      return (
        <div className={`w31-sec-quotes${m.quotes.length > 1 ? ' is-pair' : ' w31-sec-col'}`}>
          {m.quotes.map((q) => (
            <figure key={q.text}>
              <blockquote>“{q.text}”</blockquote>
              {q.name && <figcaption className="w31-sec-by"><strong>{q.name}</strong>{q.role && <span> · {q.role}</span>}</figcaption>}
            </figure>
          ))}
        </div>
      )
    case 'video':
      return (
        <div className="w31-sec-voice">
          <blockquote>“{m.quote}”</blockquote>
          <figure>
            <Player src={m.src} poster={m.poster} length={m.length} label={m.name} labels={labels} shape="square" />
            <figcaption className="w31-sec-by"><strong>{m.name}</strong>{m.role && <span>{m.role}</span>}</figcaption>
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

function Stat({ m }: { m: StatModule }) {
  return (
    <div className="w31-sec-col">
      <div className="w31-sec-stat">
        <p className="w31-sec-big">{m.big}</p>
        <div>
          <p className="w31-sec-q">{m.question}</p>
          {m.variant === 'meter' && (
            <>
              <div className="w31-sec-meter" role="img" aria-label={`${m.value} out of 100`}>
                {Array.from({ length: 20 }, (_, k) => {
                  const on = Math.round(m.value / 5)
                  return <i key={k} className={k === on - 1 ? 'is-hi' : k < on ? 'is-on' : undefined} />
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
          <p className="w31-sec-cap">{m.caption}</p>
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
