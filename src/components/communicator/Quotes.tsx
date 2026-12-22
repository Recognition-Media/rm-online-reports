'use client'

// Juror quote cards and "top responses" lists used in the media drawers and
// the AI spotlight. Headshots live in public/communicator/jurors/ under the
// file names Kari sent (resized to 640px); HEADSHOTS maps each juror to theirs.
// A juror without a file shows their initials instead.

import { useState } from 'react'
import type { Quote, TopResponses } from './content'
import { isQuote } from './content'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const HEADSHOTS: Record<string, string> = {
  'Dana Wiker': 'Dana Wiker.jpg',
  'Rafael Barbosa': 'Rafael Barbosa.jpg',
  'Andrew Mendez-Spera': 'Andrew Mendez-Spera Juror Profile.png',
  'Anna Dityakina': 'Anna Dityakina.png',
  'Rongrong Chen': 'Rongrong Chen.jpg',
  'Paul J Toth': 'Paul Toth.jpg',
  'Dr. Nezar Al Rawi': 'Nezar Al Rawi.jpeg',
  'Jessica Stettler': 'Jessica Stettler.jpg',
  'LeNae Goolsby': 'LeNae Goolsby1.jpeg',
  'Maurice Cherry': 'Maurice Cherry.png',
  'Chris Davies': 'Chris Davies.png',
  'Plinio Okamoto': 'Plinio Okamato Juror Profile.png', // file name is misspelled; the site says Okamoto
  'Dima Drapikovsky': 'Dima Drapikovsky.png',
  'Manthra Shriman Narayan': 'Manthra Shriman Narayan.jpg', // low resolution; a sharper file would help
}

// Photos where the face is small in the frame: zoom in on the face (x/y in %).
const FOCUS: Record<string, { zoom: number; x: number; y: number }> = {
  'LeNae Goolsby': { zoom: 2.3, x: 48, y: 11 },
  'Rongrong Chen': { zoom: 1.9, x: 50, y: 34 },
}

// Tall photos where the face sits low in the circle: show a lower slice (y in %, 0 = top).
const SHIFT: Record<string, number> = {
  'Paul J Toth': 34,
  'Dr. Nezar Al Rawi': 30,
}

const SIZES = { lg: 'h-24 w-24 md:h-28 md:w-28 text-[24px]', sm: 'h-12 w-12 text-[14px]' }

export function Headshot({ name, size = 'lg' }: { name: string; size?: keyof typeof SIZES }) {
  const [failed, setFailed] = useState(false)
  const file = HEADSHOTS[name]
  const initials = name.replace(/^Dr\.?\s+/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('')
  if (!file || failed) {
    return (
      <span aria-hidden className={`comm-gradient comm-display flex shrink-0 items-center justify-center rounded-full text-black ${SIZES[size]}`}>
        {initials}
      </span>
    )
  }
  const focus = FOCUS[name]
  return (
    <span className={`block shrink-0 overflow-hidden rounded-full bg-white/10 ${SIZES[size]}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${base}/communicator/jurors/${encodeURIComponent(file)}`}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
        style={focus
          ? { transform: `scale(${focus.zoom})`, transformOrigin: `${focus.x}% ${focus.y}%` }
          : SHIFT[name] !== undefined ? { objectPosition: `50% ${SHIFT[name]}%` } : undefined}
      />
    </span>
  )
}

export function QuoteCard({ quote }: { quote: Quote }) {
  return (
    <figure className="m-0">
      <p className="mb-3 text-[12px] uppercase tracking-[0.14em] text-[#E2FF23]">{quote.question}</p>
      <blockquote className="m-0 border-l-2 border-[#FAA73E] pl-4 text-[17px] leading-relaxed text-white md:text-[18px]">
        “{quote.text}”
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-4">
        <Headshot name={quote.name} />
        <span className="text-[14px] leading-snug">
          <span className="block text-[16px] font-semibold text-white">{quote.name}</span>
          <span className="block text-white/65">{quote.org ? `${quote.title}, ${quote.org}` : quote.title}</span>
        </span>
      </figcaption>
    </figure>
  )
}

export function TopResponsesCard({ block }: { block: TopResponses }) {
  return (
    <div>
      <p className="mb-3 text-[12px] uppercase tracking-[0.14em] text-[#E2FF23]">{block.question}</p>
      <p className="mb-3 text-[14px] text-white/70">{block.intro}</p>
      <ol className="m-0 list-none space-y-3 p-0">
        {block.items.map((it, i) => (
          <li key={it.label} className="flex gap-3">
            <span className="comm-display w-6 shrink-0 text-[14px] text-[#FAA73E]">{i + 1}</span>
            <span className="text-[15px] leading-snug text-white">
              <span className="font-semibold">{it.label}:</span> <span className="text-white/75">{it.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Answer({ block }: { block: Quote | TopResponses }) {
  return isQuote(block) ? <QuoteCard quote={block} /> : <TopResponsesCard block={block} />
}
