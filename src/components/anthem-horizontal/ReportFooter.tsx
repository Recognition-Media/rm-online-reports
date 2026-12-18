'use client'

import Image from 'next/image'
import type { Report } from '@/sanity/types'
import { urlFor } from '@/sanity/image'

// Anthem footer (6th Annual Anthem report). Links are Anthem's own; social accounts confirmed 2026-12-18.
const ORG_LINKS: { label: string; href: string }[] = [
  { label: 'The Anthem Awards', href: 'https://www.anthemawards.com/' },
  { label: 'IADAS', href: 'https://www.iadas.net' },
  { label: 'Privacy Policy', href: 'https://www.anthemawards.com/privacy-policy/' },
]
const SOCIAL: { label: string; href: string }[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/anthemawards/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/anthem-awards' },
  { label: 'X', href: 'https://x.com/anthemawards' },
  { label: 'Facebook', href: 'https://www.facebook.com/anthemawards' },
]

const linkClass = 'anthem-footer-link text-sm transition-colors'

export function ReportFooter({ report }: { report: Report }) {
  return (
    <footer className="anthem-footer">
      <div className="anthem-footer-rule" />

      <div className="px-8 md:px-16 py-12">
        <div className="flex flex-col md:flex-row gap-12 md:gap-20">
          {/* Logo */}
          <div className="flex-shrink-0 w-[80px]">
            {report.headerImage && (
              <Image src={urlFor(report.headerImage).width(240).url()} alt="The Anthem Awards" width={80} height={40} />
            )}
          </div>

          <div>
            <h4 className="anthem-footer-head text-sm font-bold mb-6">Organization</h4>
            <ul className="list-none p-0 m-0 space-y-3">
              {ORG_LINKS.map((l) => (
                <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{l.label}</a></li>
              ))}
            </ul>
          </div>

          {SOCIAL.length > 0 && (
            <div>
              <h4 className="anthem-footer-head text-sm font-bold mb-6">Connect</h4>
              <ul className="list-none p-0 m-0 space-y-3">
                {SOCIAL.map((l) => (
                  <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{l.label}</a></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mx-8 md:mx-16 anthem-footer-rule" />

      {/* Campaign line, aligned with the Organization column */}
      <div className="px-8 md:px-16 py-16 md:pl-[calc(64px+80px+80px)]">
        <h2 className="anthem-footer-tagline">
          Set The<br />
          New Standard
        </h2>
      </div>

      <div className="anthem-footer-bar px-8 md:px-16 py-4">
        <p className="text-sm">Copyright © {new Date().getFullYear()} The Anthem Awards</p>
      </div>
    </footer>
  )
}
