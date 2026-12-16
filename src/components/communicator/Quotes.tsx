'use client'

// Juror quote cards and "top responses" lists used in the media drawers and
// the AI spotlight. Headshots load from /communicator/jurors/<name-slug>.jpg
// (Kari sends them); until a file exists the card shows the juror's initials.

import { useState } from 'react'
import type { Quote, TopResponses } from './content'
import { isQuote } from './content'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const jurorSlug = (name: string) =>
  name.toLowerCase().replace(/^dr\.?\s+/, '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function Headshot({ name }: { name: string }) {
  const [failed, setFailed] = useState(false)
  const initials = name.replace(/^Dr\.?\s+/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('')
  if (failed) {
    return (
      <span aria-hidden className="comm-gradient comm-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[16px] text-black">
        {initials}
      </span>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${base}/communicator/jurors/${jurorSlug(name)}.jpg`}
      alt=""
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-full object-cover grayscale"
    />
  )
}

export function QuoteCard({ quote }: { quote: Quote }) {
  return (
    <figure className="m-0">
      <p className="mb-3 text-[12px] uppercase tracking-[0.14em] text-[#E2FF23]">{quote.question}</p>
      <blockquote className="m-0 border-l-2 border-[#FAA73E] pl-4 text-[17px] leading-relaxed text-white md:text-[18px]">
        “{quote.text}”
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <Headshot name={quote.name} />
        <span className="text-[13px] leading-snug">
          <span className="block font-semibold text-white">{quote.name}</span>
          <span className="block text-white/65">{quote.title}, {quote.org}</span>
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
