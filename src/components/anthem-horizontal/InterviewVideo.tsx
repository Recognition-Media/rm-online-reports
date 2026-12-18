'use client'

import { useEffect, useRef, useState } from 'react'
import type { TrendVideo } from '@/sanity/types'
import { assetPath } from '@/lib/assetPath'

// Decoration (2026-12-17, from Jordana's mockup): the round label badge on the clip's top-left corner, and on its
// bottom-right the sticker for the person's cause area (CMS: Video Module → Cause Area; none if empty). The slide's
// trophy and edge stickers are in SlideFrame (videoDeco).

/**
 * Trend video module (2026-12-17), By Popular Demand style: the clip shows its still with a play button, and plays
 * with sound when clicked; beside it (or below, on phones and for 16:9) the person's name in Decoy, then title and
 * organization. No quote. Judge interviews are 9:16; a case study is 16:9. All from the CMS (Video Module):
 * label = the trend's Feature Label, name / title / description(organization) / poster on the video itself.
 */
export function InterviewVideo({ video, label, active = true, stacked = false }: {
  video: TrendVideo
  label?: string
  /** False when the slide or step isn't showing: the clip pauses. */
  active?: boolean
  /** Info under the video instead of beside it (phones). */
  stacked?: boolean
}) {
  const sticker = video.cause
  const badge = label ? (
    <div className="ah-vdeco ah-vdeco-badge" aria-hidden="true">
      <span>{label}</span>
    </div>
  ) : null
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const wide = video.aspectRatio === '16:9'
  const [playStyle, setPlayStyle] = useState<'corner' | 'outside'>('corner')
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('play') === 'outside') setPlayStyle('outside')
  }, [])
  const src = video.videoFile?.url

  useEffect(() => {
    if (!active) ref.current?.pause()
  }, [active])

  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) {
      if (el.ended) el.currentTime = 0
      el.play().catch(() => {
        el.muted = true
        setMuted(true)
        el.play().catch(() => {})
      })
      setStarted(true)
    } else el.pause()
  }

  return (
    <figure className={`ah-video${wide ? ' ah-video--wide' : ''}${stacked || wide ? ' ah-video--stacked' : ''}`}>
      <div className="ah-video-stage">
      <div className="ah-video-frame" style={{ aspectRatio: video.aspectRatio.replace(':', ' / ') }}>
        {src ? (
          <>
            <video
              ref={ref}
              src={src}
              poster={video.poster?.url}
              playsInline
              preload="metadata"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onTimeUpdate={(e) => {
                const v = e.currentTarget
                setProgress(v.duration ? v.currentTime / v.duration : 0)
              }}
              onClick={toggle}
            />
            {!playing && (
              // Play button mock-ups (2026-12-18, keeping faces clear): 'corner' = small button + PLAY in the bottom-left
              // corner (default); 'outside' = small icon in the corner and the main button under the name.
              <button type="button" className={`ah-video-play ah-video-play--${playStyle}`} onClick={toggle} aria-label={started ? 'Play' : `Play video: ${video.name}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
                {playStyle === 'corner' && <span>Play</span>}
              </button>
            )}
            {started && (
              <div className="ah-video-controls">
                <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
                  {playing ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
                  )}
                </button>
                <div className="ah-video-bar" aria-hidden="true"><span style={{ width: `${progress * 100}%` }} /></div>
                <button
                  type="button"
                  onClick={() => {
                    const el = ref.current
                    if (!el) return
                    el.muted = !el.muted
                    setMuted(el.muted)
                  }}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                >
                  {muted ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 0 4 6m0-6-4 6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          // No file uploaded yet (CMS: Video Module → Video File)
          <div className="ah-video-pending">Video coming soon</div>
        )}
      </div>
      {sticker && (
        // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
        <img className="ah-vdeco ah-vdeco-br" src={assetPath(`/anthem-horizontal/cause-${sticker}.svg`)} alt="" aria-hidden="true" />
      )}
      {badge}
      </div>
      <figcaption className="ah-video-info">
        {label && <p className="ah-video-label">{label}</p>}
        <p className="ah-video-name">{video.name}</p>
        {/* Showcased work (16:9 case study): "by" the entrant, prominently, under the title (team feedback
            2026-12-17). Judge interviews keep name, then role. */}
        {wide && video.title && <p className="ah-entrant">by {video.title}</p>}
        {!wide && video.title && <p className="ah-video-role">{video.title}</p>}
        {video.description && <p className="ah-video-org">{video.description}</p>}
        {playStyle === 'outside' && src && (
          <button type="button" className="ah-video-link ah-video-watch" onClick={toggle}>
            <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span> {playing ? 'Pause' : wide ? 'Watch the Case Study' : 'Watch the Interview'}
          </button>
        )}
        {video.linkUrl && (
          <a className="ah-video-link" href={video.linkUrl} target="_blank" rel="noopener noreferrer">
            {video.linkLabel || 'Watch the full video'} <span aria-hidden="true">↗</span>
          </a>
        )}
      </figcaption>
    </figure>
  )
}
