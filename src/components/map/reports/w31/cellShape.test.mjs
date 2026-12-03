import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { cellFrames } from './cellShape.ts'

const pts = (poly) => poly.replace(/^polygon\(|\)$/g, '').split(',').map((p) => p.trim().split(/\s+/).map(parseFloat))

test('cellular movement: each shape gets two wobbled outlines with the same points (so the browser can morph between them), staying in the box', () => {
  for (const t of themes) {
    const base = pts(t.shape)
    const frames = cellFrames(t.shape, t.id)
    assert.equal(frames.length, 2)
    for (const f of frames) {
      const p = pts(f)
      assert.equal(p.length, base.length, t.id)
      p.forEach(([x, y], i) => {
        assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${t.id} point ${i} out of box`)
        assert.ok(Math.hypot(x - base[i][0], y - base[i][1]) <= 9, `${t.id} point ${i} moved too far`)
      })
    }
    assert.notEqual(frames[0], t.shape)
    assert.notEqual(frames[0], frames[1])
  }
  assert.deepEqual(cellFrames(themes[0].shape, themes[0].id), cellFrames(themes[0].shape, themes[0].id), 'same every render')
})
