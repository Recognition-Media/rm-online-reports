import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mapCopyField } from '../../../sanity/schemas/mapCopy.ts'
import { content, poleCopy } from '../reports/w31/content.ts'
import { themes } from '../reports/w31/themes.ts'
import { buildContentCopy } from './buildContentCopy.ts'
import { richKit } from './rich.ts'
import { buildThemeCopy, buildPoleCopy } from '../reports/w31/themeCopy.ts'

function check(value, def, path) {
  if (Array.isArray(value) && def.of?.[0]?.type === 'block') {
    // Rich text box: every style, list, decorator and annotation the import writes must be one the editor offers.
    const blk = def.of[0]
    const styles = (blk.styles ?? []).map((x) => x.value)
    const lists = (blk.lists ?? []).map((x) => x.value)
    const decorators = (blk.marks?.decorators ?? []).map((x) => x.value)
    const annotations = (blk.marks?.annotations ?? []).map((x) => x.name)
    for (const b of value) {
      assert.equal(b._type, 'block', `${path}: block`)
      assert.ok(styles.includes(b.style ?? 'normal'), `${path}: style ${b.style} not offered`)
      if (b.listItem) assert.ok(lists.includes(b.listItem), `${path}: list ${b.listItem} not offered`)
      const defs = new Map((b.markDefs ?? []).map((d) => [d._key, d._type]))
      for (const d of defs.values()) assert.ok(annotations.includes(d), `${path}: annotation ${d} not offered`)
      for (const c of b.children) for (const m of c.marks ?? []) assert.ok(defs.has(m) || decorators.includes(m), `${path}: mark ${m} not offered`)
    }
    return
  }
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
  const payload = { ...buildContentCopy(content, richKit), poles: buildPoleCopy(poleCopy, richKit), themes: buildThemeCopy(themes, richKit) }
  check(payload, mapCopyField, 'mapCopy')
  assert.equal(mapCopyField.group, 'interactiveMap')
  assert.equal(mapCopyField.hidden({ document: { template: 'map' } }), false)
  assert.equal(mapCopyField.hidden({ document: { template: 'vertical' } }), true)
})

test('report schema: map reports get a Sign-up style choice (before the report / after a free preview / 50-50 split test), with the direct-access URL in its help', async () => {
  const { gateStyleField } = await import('../../../sanity/schemas/mapCopy.ts')
  assert.equal(gateStyleField.name, 'signupGateStyle')
  assert.equal(gateStyleField.group, 'signup')
  assert.deepEqual(gateStyleField.options.list.map((o) => o.value), ['upfront', 'teaser', 'split'])
  assert.match(gateStyleField.description, /\?access=direct/)
  assert.equal(gateStyleField.hidden({ document: { template: 'map', signupGateEnabled: true } }), false)
  assert.equal(gateStyleField.hidden({ document: { template: 'map', signupGateEnabled: false } }), true)
  assert.equal(gateStyleField.hidden({ document: { template: 'vertical' } }), true)
})
