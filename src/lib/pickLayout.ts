export type Layout = 'horizontal' | 'vertical' | 'map' | 'communicator' | 'anthem-horizontal'

/**
 * Which layout renders a report. The editor's explicit vertical/map choice
 * always wins. Otherwise Communicator reports get their own copy of the
 * horizontal layout (src/components/communicator/) so its redesign never
 * touches Webby's; so do Anthem reports set to horizontal. Legacy docs with no template: Anthem → vertical,
 * everything else → horizontal.
 */
export function pickLayout(report: { template?: string; property?: string }): Layout {
  if (report.template === 'map') return 'map'
  if (report.template === 'vertical') return 'vertical'
  if (report.property === 'communicator') return 'communicator'
  // Anthem reports set to horizontal (6th Annual Anthem report, 2026-12) get their own copy of the
  // horizontal layout (src/components/anthem-horizontal/), so their look never touches Webby's.
  if (report.template === 'horizontal' && report.property === 'anthem') return 'anthem-horizontal'
  if (report.template === 'horizontal') return 'horizontal'
  return report.property === 'anthem' ? 'vertical' : 'horizontal'
}
