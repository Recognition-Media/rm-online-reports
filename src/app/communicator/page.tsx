import { client } from '@/sanity/client'
import { latestReportSlugByPropertyQuery } from '@/sanity/queries'
import { redirect } from 'next/navigation'

// Landing route for reports.communicatorawards.com — the root page maps that
// host to /communicator; this redirects to the latest live Communicator report
// once one is published. Until then it renders a "coming soon" placeholder.
export default async function CommunicatorHome() {
  const result = await client.fetch<{ slug: { current: string } } | null>(
    latestReportSlugByPropertyQuery,
    { property: 'communicator' }
  )

  if (result?.slug?.current) {
    redirect(`/${result.slug.current}`)
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#121212] px-6 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-[#fefefe]/50">The Communicator Awards</p>
      <h1 className="text-2xl font-medium text-[#fefefe]">Trend Report</h1>
      <p className="text-sm text-[#fefefe]/50">Coming soon.</p>
    </main>
  )
}
