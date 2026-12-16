export interface BuildMode {
  /** `npm run dev` on someone's computer. */
  dev: boolean
  /** Branch preview builds (REPORTS_PREVIEW_DRAFTS=true, set only in preview.yml). */
  previewDrafts: boolean
  /** Older switch for the W31 Vercel preview: Interactive Map drafts only. */
  previewMapDrafts: boolean
}

export function buildModeFromEnv(): BuildMode {
  return {
    dev: process.env.NODE_ENV === 'development',
    previewDrafts: process.env.REPORTS_PREVIEW_DRAFTS === 'true',
    previewMapDrafts: process.env.REPORTS_PREVIEW_MAP_DRAFTS === 'true',
  }
}

/** Whether a report page is built/shown. The live site only ever shows Live reports. */
export function shouldRender(report: { status?: string; template?: string } | null, mode: BuildMode): boolean {
  if (!report) return false
  if (report.status === 'live') return true
  if (mode.dev || mode.previewDrafts) return true
  return mode.previewMapDrafts && report.template === 'map'
}
