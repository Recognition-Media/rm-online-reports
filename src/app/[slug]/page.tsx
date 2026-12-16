import { notFound } from 'next/navigation'
import { client } from '@/sanity/client'
import { reportBySlugQuery, allReportSlugsQuery } from '@/sanity/queries'
import type { Report } from '@/sanity/types'
import { ReportView } from '@/components/ReportView'
import { urlFor } from '@/sanity/image'
import { buildModeFromEnv, shouldRender } from '@/lib/draftVisibility'

// Branch previews (preview.yml sets REPORTS_PREVIEW_DRAFTS) also build draft
// reports so the team can review them before launch; the older map-only switch
// still works for the W31 Vercel preview. Production builds set neither.
const MODE = buildModeFromEnv()

export async function generateStaticParams() {
  const slugs = await client.fetch<{ slug: string }[]>(
    MODE.previewDrafts
      ? `*[_type == "report" && defined(slug.current)] { "slug": slug.current }`
      : MODE.previewMapDrafts
        ? `*[_type == "report" && (status == "live" || template == "map")] { "slug": slug.current }`
        : allReportSlugsQuery,
  )
  return slugs.map((s) => ({ slug: s.slug }))
}

interface Props {
  params: Promise<{ slug: string }>
}

export default async function ReportPage({ params }: Props) {
  const { slug } = await params
  const report = await client.fetch<Report | null>(reportBySlugQuery, { slug })

  // Drafts render in dev and branch previews only; production 404s non-live docs.
  if (!report || !shouldRender(report, MODE)) {
    notFound()
  }

  return <ReportView report={report} />
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const report = await client.fetch<Report | null>(reportBySlugQuery, { slug })

  const title = report?.metaTitle || report?.title || 'Annual Report'
  const description = report?.metaDescription || ''
  const ogImage = report?.shareImage
    ? urlFor(report.shareImage).width(1200).height(630).fit('crop').url()
    : undefined

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  }
}
