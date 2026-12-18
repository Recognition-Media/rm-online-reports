'use client'

import type { Report } from '@/sanity/types'
import { assetPath } from '@/lib/assetPath'

// Anthem footer (6th Annual Anthem report), mirroring the mobile footer on anthemawards.com (2026-12-18):
// "Presented by" + Webby Awards logo, Information links, Connect with icons, then the Anthem triangle.
// Logos are the site's own footer art (public/anthem-horizontal/footer-*.svg).
const INFO_LINKS: { label: string; href: string }[] = [
  { label: 'Partners', href: 'https://www.anthemawards.com/partners/' },
  { label: 'Eligibility, Deadlines, & Fees', href: 'https://www.anthemawards.com/eligibility/' },
  { label: 'Requirements', href: 'https://www.anthemawards.com/entry-requirements/' },
  { label: 'Judging', href: 'https://www.anthemawards.com/judging/' },
  { label: 'FAQ', href: 'https://www.anthemawards.com/faq/' },
  { label: 'Privacy', href: 'https://www.anthemawards.com/privacy/' },
  { label: 'Store', href: 'https://store.anthemawards.com/Store#/login' },
  { label: 'Contact Us', href: 'https://www.anthemawards.com/contact-us/' },
]

const ICONS: Record<string, React.ReactNode> = {
  Instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z" /></svg>
  ),
  X: (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.4l4.4 5.9L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" /></svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 8.5h3V21H3zM9 8.5h2.9v1.7c.4-.8 1.5-1.9 3.4-1.9 3.6 0 4.2 2.4 4.2 5.4V21h-3v-6.6c0-1.6 0-3.6-2.2-3.6s-2.5 1.7-2.5 3.5V21H9z" /></svg>
  ),
}

const SOCIAL: { label: string; href: string }[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/anthemawards/' },
  { label: 'Facebook', href: 'https://www.facebook.com/anthemawards' },
  { label: 'X', href: 'https://x.com/anthemawards' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/anthem-awards' },
]

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- same props as the other layouts' footers
export function ReportFooter({ report }: { report: Report }) {
  return (
    <footer className="anthem-footer anthem-footer--site">
      <div className="anthem-footer-inner">
        <p className="anthem-footer-head">Presented by:</p>
        <a href="https://www.webbyawards.com/" target="_blank" rel="noopener noreferrer" aria-label="The Webby Awards">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img src={assetPath('/anthem-horizontal/footer-webby-presented.svg')} alt="The Webby Awards" className="anthem-footer-presenter" />
        </a>

        <p className="anthem-footer-head">Information</p>
        <ul className="anthem-footer-list">
          {INFO_LINKS.map((l) => (
            <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className="anthem-footer-link">{l.label}</a></li>
          ))}
        </ul>

        <p className="anthem-footer-head">Connect</p>
        <ul className="anthem-footer-list">
          {SOCIAL.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="anthem-footer-link anthem-footer-social">
                <span className="anthem-footer-icon" aria-hidden="true">{ICONS[l.label]}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a href="https://www.anthemawards.com/" target="_blank" rel="noopener noreferrer" className="anthem-footer-triangle" aria-label="The Anthem Awards">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img src={assetPath('/anthem-horizontal/footer-anthem-triangle.svg')} alt="The Anthem Awards" />
        </a>
      </div>
    </footer>
  )
}
