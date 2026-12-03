import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mapCopyField } from '../../../sanity/schemas/mapCopy.ts'
import { content, poleCopy } from '../reports/w31/content.ts'
import { themes } from '../reports/w31/themes.ts'
import { buildContentCopy } from './buildContentCopy.ts'
import { buildThemeCopy, buildPoleCopy } from '../reports/w31/themeCopy.ts'

function check(value, def, path) {
  if (Array.isArray(value)) {
    assert.equal(def.type, 'array', `${path} should be an array field`)
    value.forEach((v, i) => check(v, typeof v === 'string' ? def.of[0] : def.of.find((o) => o.type === 'object') ?? def.of[0], `${path}[${i}]`))
    return
  }
  if (value && typeof value === 'object') {
    const fields = def.fields
    assert.ok(fields, `${path} should be an object field`)
    for (const [key, v] of Object.entries(value)) {
      if (key === '_key' || key === '_type') continue
      const f = fields.find((x) => x.name === key)
      assert.ok(f, `missing schema field ${path}.${key}`)
      check(v, f, `${path}.${key}`)
    }
    return
  }
  assert.ok(['string', 'text', 'url'].includes(def.type), `${path} should be a text field (is ${def.type})`)
}

test('every field the import writes has a matching field in the "Interactive Map" tab', () => {
  const payload = { ...buildContentCopy(content), poles: buildPoleCopy(poleCopy), themes: buildThemeCopy(themes) }
  check(payload, mapCopyField, 'mapCopy')
  assert.equal(mapCopyField.group, 'interactiveMap')
  assert.equal(mapCopyField.hidden({ document: { template: 'map' } }), false)
  assert.equal(mapCopyField.hidden({ document: { template: 'vertical' } }), true)
})
