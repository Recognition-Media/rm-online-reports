import './brand.css'
import type { MapReportConfig } from '../../types'
import { content } from './content'
import { MemoryField } from './MemoryField'
import { FieldList } from './FieldList'
import { ThemePanel } from './ThemePanel'
import { summary } from './summary'
import { assertValidSections } from '../../modules/validate'

// Throws on survey-number typos in content.ts (e.g. 690 for 69) so they can't ship.
assertValidSections(content.sections)

export const w31: MapReportConfig = {
  className: 'map-w31',
  content,
  Center: MemoryField,
  CenterCompact: FieldList,
  Panel: ThemePanel,
  poleShares: { meaning: summary.poles.meaning.share, form: summary.poles.form.share },
}
