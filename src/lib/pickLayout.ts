export type Layout = 'horizontal' | 'vertical' | 'map' | 'communicator'

/**
 * Which layout renders a report. The editor's explicit vertical/map choice
 * always wins. Otherwise Communicator reports get their own copy of the
 * horizontal layout (src/components/communicator/) so its redesign never
 * touches Webby's. Legacy docs with no template: Anthem → vertical,
 * everything else → horizontal.
 */
export function pickLayout(report: { template?: string; property?: string }): Layout {
  if (report.template === 'map') return 'map'
  if (report.template === 'vertical') return 'vertical'
  if (report.property === 'communicator') return 'communicator'
  if (report.template === 'horizontal') return 'horizontal'
  return report.property === 'anthem' ? 'vertical' : 'horizontal'
}
