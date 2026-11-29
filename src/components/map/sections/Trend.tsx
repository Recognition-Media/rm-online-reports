import type { MapContent, TrendSection } from '../types'
import { StopModule } from '../modules/StopModule'
import { VoiceBlock } from '../modules/VoiceBlock'
import { FeatureVideo } from '../FeatureVideo'

/** One trend, top to bottom like the rest of the report: pill, headline, copy, chart, then the voice (video + quote, or a quote). */
export function Trend({ s, labels }: { s: TrendSection; labels: MapContent['labels'] }) {
  const featureVideo = s.voice?.kind === 'video' && s.voice.video.src ? s.voice.video : null
  return (
    <section id={s.id} className="map-section map-trend" style={{ ['--stop-color' as string]: s.color }} aria-labelledby={`${s.id}-h`}>
      <p className="map-pill map-pill-trend">{s.name}</p>
      <h2 id={`${s.id}-h`}>{s.headline}</h2>
      <div className="map-trend-copy">{s.copy.map((p) => <p key={p}>{p}</p>)}</div>
      {s.module && (
        <div className="map-trend-data">
          <StopModule module={s.module} />
        </div>
      )}
      {featureVideo ? (
        <div className="map-trend-media">
          <FeatureVideo video={featureVideo} labels={labels} />
          {featureVideo.quote && <VoiceBlock voice={{ kind: 'quote', quote: { text: featureVideo.quote, name: '' } }} labels={labels} />}
        </div>
      ) : (
        s.voice && <div className="map-trend-voice"><VoiceBlock voice={s.voice} labels={labels} /></div>
      )}
    </section>
  )
}
