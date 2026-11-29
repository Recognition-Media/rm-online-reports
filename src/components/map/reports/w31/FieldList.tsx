'use client'

import type { CenterProps } from '../../types'
import { families } from './summary'

/** The field on phones: each family with its themes as buttons (same drawers as the wide field). */
export function FieldList({ selectedId, onSelect }: CenterProps) {
  return (
    <div className="w31-field-list">
      {families.map((f) => (
        <section key={f.name} className="w31-fl-family" style={{ ['--fam' as string]: f.color }}>
          <h3>
            <span>{f.name}</span>
            <span className="w31-fl-pct">{f.label}</span>
          </h3>
          <ul>
            {[...f.themes].sort((a, b) => b.mentionShare - a.mentionShare).map((t) => (
              <li key={t.id}>
                <button type="button" aria-pressed={selectedId === t.id} onClick={() => onSelect(t.id)}>
                  {t.name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
