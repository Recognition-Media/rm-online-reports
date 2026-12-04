import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import {
  resolveSplit,
  pickVariant,
  rpcBody,
  recordSplitEvent,
  formShownProps,
  FORM_SHOWN_EVENT,
  encodeAssignment,
  decodeAssignment,
  splitKey,
  SPLIT_DAYS,
} from './gateSplit.ts'

const SLUG = 'by-popular-demand'

/** A browser's cookie jar + localStorage, in memory. */
function memoryStore() {
  const cookies = new Map()
  const local = new Map()
  const cookieDays = new Map()
  return {
    cookies,
    local,
    cookieDays,
    readCookie: (k) => cookies.get(k) ?? null,
    writeCookie: (k, v, days) => {
      cookies.set(k, v)
      cookieDays.set(k, days)
    },
    readLocal: (k) => local.get(k) ?? null,
    writeLocal: (k, v) => local.set(k, v),
  }
}

function env(over = {}) {
  return {
    slug: SLUG,
    search: '',
    hasPriorAccess: false,
    isBot: false,
    allowOverride: false,
    store: memoryStore(),
    random: Math.random,
    uuid: randomUUID,
    ...over,
  }
}

test('assignment: roughly 50/50 over many new visitors', () => {
  const n = 20000
  let upfront = 0
  for (let i = 0; i < n; i++) {
    const r = resolveSplit(env())
    assert.equal(r.isNew, true)
    if (r.variant === 'upfront') upfront++
  }
  const share = upfront / n
  // 20,000 fair coin flips: the standard deviation is 0.35%, so 47–53% is a > 8-sigma band.
  assert.ok(share > 0.47 && share < 0.53, `upfront share ${share}`)
  assert.equal(pickVariant(() => 0), 'upfront')
  assert.equal(pickVariant(() => 0.4999), 'upfront')
  assert.equal(pickVariant(() => 0.5), 'teaser')
  assert.equal(pickVariant(() => 0.9999), 'teaser')
})

test('assignment: sticky across visits; stored in a cookie (90 days) and localStorage, keyed by slug, with a visitor id', () => {
  const store = memoryStore()
  const first = resolveSplit(env({ store, uuid: () => '0b0b5c1e-1111-4222-8333-444455556666', random: () => 0.9 }))
  assert.deepEqual(first, { variant: 'teaser', visitorId: '0b0b5c1e-1111-4222-8333-444455556666', isNew: true, record: true })
  assert.equal(store.cookies.get(splitKey(SLUG)), 'teaser.0b0b5c1e-1111-4222-8333-444455556666')
  assert.equal(store.local.get(splitKey(SLUG)), 'teaser.0b0b5c1e-1111-4222-8333-444455556666')
  assert.equal(store.cookieDays.get(splitKey(SLUG)), SPLIT_DAYS)
  assert.equal(SPLIT_DAYS, 90)

  // Ten return visits whose coin would land the other way all keep "teaser" and the same id.
  for (let i = 0; i < 10; i++) {
    const again = resolveSplit(env({ store, random: () => 0, uuid: () => assert.fail('no new id on a return visit') }))
    assert.deepEqual(again, { ...first, isNew: false })
  }

  // Another report is a separate test.
  const other = resolveSplit(env({ slug: 'another-report', store, random: () => 0 }))
  assert.equal(other.variant, 'upfront')
  assert.equal(store.cookies.get(splitKey(SLUG)), 'teaser.0b0b5c1e-1111-4222-8333-444455556666')
})

test('assignment: survives losing either store, and heals the one that was lost', () => {
  const a = { variant: 'upfront', visitorId: randomUUID() }
  const cookieOnly = memoryStore()
  cookieOnly.cookies.set(splitKey(SLUG), encodeAssignment(a))
  assert.deepEqual(resolveSplit(env({ store: cookieOnly, random: () => 0.9 })), { ...a, isNew: false, record: true })
  assert.equal(cookieOnly.local.get(splitKey(SLUG)), encodeAssignment(a))

  const localOnly = memoryStore()
  localOnly.local.set(splitKey(SLUG), encodeAssignment(a))
  assert.deepEqual(resolveSplit(env({ store: localOnly, random: () => 0.9 })), { ...a, isNew: false, record: true })
  assert.equal(localOnly.cookies.get(splitKey(SLUG)), encodeAssignment(a))
})

test('assignment: a garbled stored value is ignored and the visitor is assigned fresh', () => {
  for (const junk of [null, '', 'teaser', 'both.' + randomUUID(), 'teaser.not-a-uuid']) {
    assert.equal(decodeAssignment(junk), null, String(junk))
  }
  const store = memoryStore()
  store.cookies.set(splitKey(SLUG), 'teaser.not-a-uuid')
  const r = resolveSplit(env({ store }))
  assert.equal(r.isNew, true)
})

test('exclusions: ?access=direct, an earlier sign-up and bots are never assigned and never recorded', () => {
  for (const [name, over] of [
    ['direct link', { search: '?access=direct' }],
    ['direct link among other params', { search: '?utm_source=x&access=direct' }],
    ['signed up before', { hasPriorAccess: true }],
    ['bot (navigator.webdriver)', { isBot: true }],
  ]) {
    const store = memoryStore()
    assert.equal(resolveSplit(env({ ...over, store })), null, name)
    assert.equal(store.cookies.size + store.local.size, 0, `${name}: nothing stored`)
  }
})

test('exclusions: an assigned visitor who later opens the direct link is not counted on that visit; one who signed up keeps their variant', () => {
  const store = memoryStore()
  const first = resolveSplit(env({ store }))
  assert.equal(resolveSplit(env({ store, search: '?access=direct' })), null)
  assert.deepEqual(resolveSplit(env({ store, hasPriorAccess: true })), { ...first, isNew: false })
})

test('dev override ?gate_variant=: forces the variant, stores and counts nothing; ignored when not allowed (production)', () => {
  for (const v of ['upfront', 'teaser']) {
    const store = memoryStore()
    const r = resolveSplit(env({ store, allowOverride: true, isBot: true, search: `?gate_variant=${v}` }))
    assert.deepEqual(r, { variant: v, visitorId: null, isNew: false, record: false })
    assert.equal(store.cookies.size + store.local.size, 0)
  }
  const store = memoryStore()
  const prod = resolveSplit(env({ store, allowOverride: false, search: '?gate_variant=upfront', random: () => 0.9 }))
  assert.equal(prod.variant, 'teaser', 'production ignores the override and assigns normally')
  assert.equal(prod.record, true)
  assert.equal(resolveSplit(env({ allowOverride: true, search: '?gate_variant=nonsense', isBot: true })), null)
})

test('RPC payload: record_web_ab_event(p_test, p_visitor, p_variant, p_event)', () => {
  const a = { variant: 'teaser', visitorId: '0b0b5c1e-1111-4222-8333-444455556666' }
  for (const e of ['visit', 'form_shown', 'signup']) {
    assert.deepEqual(rpcBody(SLUG, a, e), {
      p_test: 'by-popular-demand-gate',
      p_visitor: '0b0b5c1e-1111-4222-8333-444455556666',
      p_variant: 'teaser',
      p_event: e,
    })
  }
})

test('RPC call: posts to /rest/v1/rpc/record_web_ab_event with the anon key; skipped when unconfigured', async () => {
  const a = { variant: 'upfront', visitorId: randomUUID() }
  const calls = []
  const fakeFetch = async (url, init) => {
    calls.push({ url, init })
    return { ok: true }
  }
  await recordSplitEvent({ url: 'https://abc.supabase.co/', anonKey: 'public-anon' }, SLUG, a, 'visit', fakeFetch)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://abc.supabase.co/rest/v1/rpc/record_web_ab_event')
  assert.equal(calls[0].init.method, 'POST')
  assert.equal(calls[0].init.headers.apikey, 'public-anon')
  assert.equal(calls[0].init.headers.Authorization, 'Bearer public-anon')
  assert.deepEqual(JSON.parse(calls[0].init.body), rpcBody(SLUG, a, 'visit'))
  assert.ok(calls[0].init.signal, 'has a timeout signal')

  await recordSplitEvent({ url: '', anonKey: 'k' }, SLUG, a, 'visit', fakeFetch)
  await recordSplitEvent({ url: 'https://abc.supabase.co' }, SLUG, a, 'visit', fakeFetch)
  assert.equal(calls.length, 1, 'no URL or key = no call')
})

test('RPC call: never throws or hangs: network errors, sync throws and a stalled server all resolve', async () => {
  const a = { variant: 'upfront', visitorId: randomUUID() }
  const cfg = { url: 'https://abc.supabase.co', anonKey: 'k', timeoutMs: 20 }
  await recordSplitEvent(cfg, SLUG, a, 'signup', async () => {
    throw new TypeError('Failed to fetch')
  })
  await recordSplitEvent(cfg, SLUG, a, 'signup', () => {
    throw new Error('sync boom')
  })
  const started = Date.now()
  await recordSplitEvent(cfg, SLUG, a, 'signup', (_url, init) =>
    new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))),
  )
  assert.ok(Date.now() - started < 1000, 'cut off by the timeout')
})

test('Segment: "Signup Form Shown" carries gate_variant', () => {
  assert.equal(FORM_SHOWN_EVENT, 'Signup Form Shown')
  assert.deepEqual(formShownProps('upfront'), { gate_variant: 'upfront' })
})
