'use client'

import { useEffect, useState } from 'react'
import type { CarouselImage } from '@/sanity/types'
import { urlFor } from '@/sanity/image'

/** Anthem hero photos. Unlike the shared ImageCarousel, every photo is in the page from the start (so all
 *  of them download up front) and they crossfade on top of each other, so the panel never flashes empty
 *  between slides. Served as WebP at the panel's size. */
export function HeroCarousel({ images }: { images: CarouselImage[] }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (images.length < 2) return
    const interval = setInterval(() => setCurrent((prev) => (prev + 1) % images.length), 4000)
    return () => clearInterval(interval)
  }, [images.length])

  return (
    <div className="absolute inset-0">
      {images.map((img, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN already sizes and converts these
        <img
          key={i}
          // Up to 2000px wide so the photos stay sharp on high-resolution (retina) screens; phones get a smaller
          // copy (the photo is full-width there, the left ~60% on desktop)
          src={urlFor(img.image).width(2000).quality(82).auto('format').url()}
          srcSet={[800, 1200, 1600, 2000].map((w) => `${urlFor(img.image).width(w).quality(82).auto('format').url()} ${w}w`).join(', ')}
          sizes="(max-width: 767px) 100vw, 62vw"
          alt={img.caption || ''}
          fetchPriority={i === 0 ? 'high' : 'low'}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0 }}
        />
      ))}
    </div>
  )
}
