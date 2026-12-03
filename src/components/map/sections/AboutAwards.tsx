import { assetPath } from '@/lib/assetPath'
import type { MapContent } from '../types'
import { RichLine, RichParas } from './Rich'

/** Closing block after Takeaways (Anthem pattern): beige Webby logo, about copy, entry deadline, Enter button, footer line. */
/** `footer`: the © line closes the page here unless a Credits page follows (then Credits carries it). */
export function AboutAwards({ about, logo, footer = true }: { about: NonNullable<MapContent['about']>; logo: string; footer?: boolean }) {
  return (
    <section id="about" className="w31-about" aria-labelledby="about-h">
      <div className="w31-about-inner">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
        <img className="w31-about-logo" src={assetPath(logo)} alt="The Webby Awards" />
        <h2 id="about-h" className="w31-about-h">{about.heading}</h2>
        <RichParas value={about.paragraphs} mode="underline" pClass="w31-about-p" />
        {about.deadline && <p className="w31-about-deadline"><RichLine value={about.deadline} mode="underline" /></p>}
        <a className="w31-about-cta" href={about.cta.href} target="_blank" rel="noopener noreferrer">{about.cta.label}</a>
      </div>
      {footer && <p className="w31-about-foot">© {new Date().getFullYear()} The Webby Awards</p>}
    </section>
  )
}
