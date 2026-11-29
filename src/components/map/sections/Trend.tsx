import type { MapContent, TrendSection } from '../types'
import { StopModule } from '../modules/StopModule'
import { VoiceBlock } from '../modules/VoiceBlock'
import { FeatureVideo } from '../FeatureVideo'

/** One Part 1 / turn section: copy + voice on the left, data on the right (video sections swap). */
export function Trend({ s, labels }: { s: TrendSection; labels: MapContent['labels'] }) {
  const featureVideo = s.voice?.kind === 'video' && s.voice.video.src ? s.voice.video : null
  return (
    <section id={s.id} className="map-section map-trend" style={{ ['--stop-color' as string]: s.color }} aria-labelledby={`${s.id}-h`}>
      <div className="map-trend-panels">
        <div className="map-trend-left">
          <p className="map-trend-eyebrow">
            <span className="map-trend-tag">{s.eyebrow}</span> {s.name}
          </p>
          <h2 id={`${s.id}-h`}>{s.headline}</h2>
          {s.copy.map((p) => <p key={p}>{p}</p>)}
          {featureVideo ? s.module && <StopModule module={s.module} /> : s.voice && <VoiceBlock voice={s.voice} labels={labels} />}
        </div>
        <div className="map-trend-right">
          {featureVideo && <FeatureVideo video={featureVideo} labels={labels} />}
          {featureVideo
            ? featureVideo.quote && <VoiceBlock voice={{ kind: 'quote', quote: { text: featureVideo.quote, name: '' } }} labels={labels} />
            : s.module && <StopModule module={s.module} />}
        </div>
      </div>
    </section>
  )
}
