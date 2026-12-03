// One-time: copy W31's text from code into the report's "Interactive Map" tab, as a DRAFT.
// Run as yourself (after `npx sanity login`):
//   npx sanity exec scripts/map-copy-import.ts --with-user-token -- --dry   (prints, writes nothing)
//   npx sanity exec scripts/map-copy-import.ts --with-user-token            (writes the draft)
import { getCliClient } from 'sanity/cli'
import { buildContentCopy } from '../src/components/map/copy/buildContentCopy'
import { content, poleCopy } from '../src/components/map/reports/w31/content'
import { themes } from '../src/components/map/reports/w31/themes'
import { buildThemeCopy, buildPoleCopy } from '../src/components/map/reports/w31/themeCopy'
import { richKit } from '../src/components/map/copy/rich'

const SLUG = 'by-popular-demand'
const dry = process.argv.includes('--dry')
const client = getCliClient({ apiVersion: '2024-01-01' })

async function main() {
  const mapCopy = { ...buildContentCopy(content, richKit), poles: buildPoleCopy(poleCopy, richKit), themes: buildThemeCopy(themes, richKit) }
  const docs = await client.fetch(`*[_type == "report" && slug.current == $slug]{ _id }`, { slug: SLUG })
  const publishedId = docs.map((d: { _id: string }) => d._id.replace(/^drafts\./, ''))[0]
  if (!publishedId) throw new Error(`No report with slug ${SLUG}`)
  const draftId = `drafts.${publishedId}`
  console.log(`Report ${publishedId}: ${mapCopy.sections?.length} sections, ${mapCopy.themes.length} themes`)
  if (dry) { console.log(JSON.stringify(mapCopy, null, 2)); return }
  const draft = await client.getDocument(draftId)
  if (!draft) {
    const published = await client.getDocument(publishedId)
    if (!published) throw new Error('Report not found')
    await client.create({ ...published, _id: draftId })
  }
  await client.patch(draftId).set({ mapCopy }).commit()
  console.log(`Wrote mapCopy to ${draftId}. Review it in Studio → By Popular Demand → Interactive Map, then Publish.`)
}
main().catch((e) => { console.error(e.message); process.exit(1) })
