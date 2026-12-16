'use client'

import Image from 'next/image'
import type { Report } from '@/sanity/types'
import { urlFor } from '@/sanity/image'

export function ReportFooter({ report }: { report: Report }) {
  return (
    <footer className="bg-[#1a1a1a]">
      {/* Top border line */}
      <div className="border-t border-gray-700" />

      {/* Main footer content */}
      <div className="px-8 md:px-16 py-12">
        <div className="flex flex-col md:flex-row gap-12 md:gap-20">
          {/* Logo */}
          <div className="flex-shrink-0 w-[120px]">
            {report.headerImage ? (
              <Image
                src={urlFor(report.headerImage).width(240).url()}
                alt="The Communicator Awards"
                width={120}
                height={40}
                className="brightness-0 invert"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/communicator/communicator-logo-white.svg`} alt="The Communicator Awards" className="w-[120px] h-auto" />
            )}
          </div>

          {/* Organization links */}
          <div id="org-column">
            <h4 className="text-white text-sm font-bold mb-6">Organization</h4>
            <ul className="list-none p-0 m-0 space-y-3">
              <li><a href="https://www.aiva.org" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">AIVA</a></li>
              <li><a href="https://www.communicatorawards.com/about/categories/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">Categories</a></li>
              <li><a href="https://www.communicatorawards.com/winners/winners-gallery/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">Winners Gallery</a></li>
              <li><a href="https://www.communicatorawards.com/contact-us/faq/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">FAQ</a></li>
              <li><a href="https://www.communicatorawards.com/contact-us/privacy/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="https://www.communicatorawards.com/contact-us/terms/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">Terms of Use</a></li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-white text-sm font-bold mb-6">Connect</h4>
            <ul className="list-none p-0 m-0 space-y-3">
              <li><a href="https://www.linkedin.com/company/communicator-awards/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">LinkedIn</a></li>
              <li><a href="https://www.instagram.com/commawards/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">Instagram</a></li>
              <li><a href="https://www.facebook.com/communicatorawards/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">Facebook</a></li>
              <li><a href="https://twitter.com/commawards/" target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-white transition-colors">X (Twitter)</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-8 md:mx-16 border-t border-gray-700" />

      {/* Large tagline — aligned with Organization column */}
      <div className="px-8 md:px-16 py-16 md:pl-[calc(64px+80px+80px)]">
        <h2
          className="text-white font-normal"
          style={{
            fontFamily: 'Poppins, -apple-system, sans-serif',
            fontSize: 'clamp(60px, 10vw, 150px)',
            lineHeight: '1.05'
          }}
        >
          Honoring The Craft<br />
          And The People<br />
          Behind The Work
        </h2>
      </div>

      {/* Bottom copyright bar */}
      <div className="bg-black px-8 md:px-16 py-4">
        <p
          style={{
            fontFamily: 'Poppins, -apple-system, sans-serif',
            fontSize: '14px',
            lineHeight: '21px',
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: 400
          }}
        >
          Copyright © {new Date().getFullYear()} The Communicator Awards
        </p>
      </div>
    </footer>
  )
}
