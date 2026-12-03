'use client'

import { useEffect, useRef, type RefObject } from 'react'
import type { MapContent, MapStop } from './types'
import { StopModule } from './modules/StopModule'
import { VoiceBlock } from './modules/VoiceBlock'
import { FeatureVideo } from './FeatureVideo'

/**
 * Large pop-up for a stop. It sits between the top bar and the bottom
 * navigation (both stay usable), over a dim layer that covers only the field.
 * × and a click on the dim layer close it; Escape and ← / → are handled in MapStage.
 */
export function StopModal({
  stop,
  labels,
  onClose,
}: {
  stop: MapStop
  labels: MapContent['labels']
  onClose: () => void
}) {
  // Keyboard (Escape, ← / →) is handled once, in MapStage, for every kind of stop.

  // Move focus to the title whenever a new stop shows.
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    titleRef.current?.focus()
  }, [stop.id])

  const isTakeaways = stop.module?.type === 'takeaways'
  // A square video file plays at the top of the right panel with its quote; the data module moves left.
  const featureVideo = stop.voice?.kind === 'video' && stop.voice.video.src ? stop.voice.video : null

  return (
    <>
      <div className="map-stop-scrim" onClick={onClose} aria-hidden="true" />
      <div
        className={`map-stop${isTakeaways ? ' is-finale' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="map-stop-title"
        style={{ ['--stop-color' as string]: stop.color }}
      >
        <div className="map-stop-card">
          <div className="map-stop-controls">
            <button type="button" className="map-btn map-stop-close" onClick={onClose}>
              {labels.close} ×
            </button>
          </div>

          {isTakeaways ? (
            <div className="map-stop-full">
              <p className="map-stop-pill" id="map-stop-title" ref={titleRef as unknown as RefObject<HTMLParagraphElement>} tabIndex={-1}>
                {stop.number} · {stop.title}
              </p>
              {stop.module && <StopModule module={stop.module} />}
            </div>
          ) : (
            <div className="map-stop-panels">
              <div className="map-stop-left">
                <p className="map-stop-pill">
                  {stop.number} · {stop.title}
                </p>
                <h2 id="map-stop-title" ref={titleRef} tabIndex={-1}>
                  {stop.headline ?? stop.title}
                </h2>
                {stop.copy.map((p) => <p key={p}>{p}</p>)}
                {featureVideo ? (
                  // With a feature video: the data module sits on the left, under the copy.
                  stop.module && <StopModule module={stop.module} />
                ) : (
                  stop.voice && <VoiceBlock voice={stop.voice} labels={labels} />
                )}
              </div>
              <div className="map-stop-right">
                {featureVideo && <FeatureVideo video={featureVideo} labels={labels} />}
                {featureVideo
                  ? featureVideo.quote && (
                      // The speaker is already named under the video, so the quote has no credit line.
                      <VoiceBlock voice={{ kind: 'quote', quote: { text: featureVideo.quote, name: '' } }} labels={labels} />
                    )
                  : stop.module && <StopModule module={stop.module} />}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
