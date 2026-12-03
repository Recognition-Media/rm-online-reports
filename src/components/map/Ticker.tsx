import type { TickerItem } from './types'

// Scrolling strip of things people remembered. Rendered twice so the -50% scroll loops seamlessly
// (the second copy is hidden from screen readers and the keyboard). With `onPick`, items that have a
// `theme` are buttons that open that theme's drawer on the map; the strip pauses on hover/focus.
export function Ticker({ label, items, className, onPick }: { label: string; items: TickerItem[]; className?: string; onPick?: (theme: string) => void }) {
  const group = (copy: 0 | 1) =>
    items.map((item, i) => {
      const dot = <span className="map-ticker-dot" style={{ background: item.color }} />
      return item.theme && onPick ? (
        <button key={`${copy}-${i}`} type="button" className="map-ticker-item is-link" tabIndex={copy ? -1 : undefined} aria-hidden={copy ? true : undefined} onClick={() => onPick(item.theme!)}>
          {item.text}
          {dot}
        </button>
      ) : (
        <span key={`${copy}-${i}`} className="map-ticker-item" aria-hidden={copy ? true : undefined}>
          {item.text}
          {dot}
        </span>
      )
    })
  return (
    <div className={`map-ticker${onPick ? ' is-clickable' : ''}${className ? ` ${className}` : ''}`}>
      <p className="map-ticker-label">{label}</p>
      <div className="map-ticker-window" aria-hidden={onPick ? undefined : true}>
        <div className="map-ticker-track">
          {group(0)}
          {group(1)}
        </div>
      </div>
    </div>
  )
}
