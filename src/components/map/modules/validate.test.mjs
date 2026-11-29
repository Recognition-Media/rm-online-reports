import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateSections, assertValidSections } from './validate.ts'

const bars = (values) => ({ type: 'bars', bars: values.map((value) => ({ label: 'x', value })) })
const trend = (id, module, headline = 'An insight.') => ({ kind: 'trend', id, eyebrow: '01', name: id, headline, color: 'red', copy: [], module })
const field = { kind: 'field', id: 'field', headline: 'h', meaning: { name: 'Meaning', definition: 'd' }, form: { name: 'Form', definition: 'd' }, caption: '', hint: '', insights: [] }
const takeaways = (items) => ({ kind: 'takeaways', id: 'takeaways', lead: '', module: { type: 'takeaways', title: 't', items } })

test('a valid report passes', () => {
  assert.deepEqual(validateSections([trend('a', bars([10, 20])), field, takeaways([{ headline: 'h', line: 'l' }])]), [])
})

test('catches duplicate section ids', () => {
  const errs = validateSections([trend('a'), trend('a'), field])
  assert.ok(errs.some((e) => e.includes('duplicate section id "a"')))
})

test('every trend needs an insight headline', () => {
  const errs = validateSections([trend('a', undefined, '  '), field])
  assert.ok(errs.some((e) => e.includes('section "a": needs an insight headline')))
})

test('catches percentages outside 0–100, bad splits and empty lists', () => {
  const errs = validateSections([
    trend('s', { type: 'slider', question: '', minLabel: '', maxLabel: '', value: 690, valueLabel: '', lines: [] }),
    trend('p', { type: 'split', headline: 57, headlineLabel: '', parts: [{ label: 'a', value: 34 }, { label: 'b', value: 23 }] }),
    trend('b', bars([])),
    field,
    takeaways([]),
  ])
  assert.ok(errs.some((e) => e.includes('section "s": slider value must be 0–100 (got 690)')))
  assert.ok(errs.some((e) => e.includes('section "p": split parts must add up to 100 (got 57)')))
  assert.ok(errs.some((e) => e.includes('section "b": bar list is empty')))
  assert.ok(errs.some((e) => e.includes('section "takeaways": no takeaways listed')))
})

test('needs exactly one field section', () => {
  assert.ok(validateSections([trend('a')]).some((e) => e.includes('exactly one field section (got 0)')))
  assert.ok(validateSections([field, { ...field, id: 'f2' }]).some((e) => e.includes('exactly one field section (got 2)')))
})

test('assertValidSections throws with every mistake listed', () => {
  assert.throws(() => assertValidSections([trend('a'), trend('a')]), /duplicate section id "a"[\s\S]*exactly one field section/)
})
