import assert from 'node:assert/strict'
import { test } from 'node:test'
import { doors } from '../game.js'
import { spots } from '../house.js'
import { free, move, route, walk } from '../movement.js'

const home = { x: 240, y: 135 }
const places = [home, ...doors, ...spots.map(([x, y]) => ({ x, y }))]

test('every entrance, gift and spawn connects in both directions', () => {
  for (const start of places)
    for (const end of places) {
      assert.ok(free(start.x, start.y))
      const actor = { ...start }
      const path = route(actor, end)
      if (start === end) {
        assert.deepEqual(path, [])
        continue
      }
      assert.deepEqual(path.at(-1), end)
      assert.notDeepEqual(path[0], start)
      for (const p of path) assert.ok(free(p.x, p.y))
      // Follow each route in small increments, including around every corner.
      let steps = 0
      while (path.length) {
        assert.equal(walk(actor, path, 0.5), path.length === 0)
        assert.ok(free(actor.x, actor.y))
        assert.ok(++steps < 1500)
      }
      assert.deepEqual(actor, end)
    }
})

test('walk uses leftover distance after a turn and stops at the destination', () => {
  const actor = { ...home }
  const path = [
    { x: 240, y: 130 },
    { x: 300, y: 130 },
  ]
  assert.equal(walk(actor, path, 8), false)
  assert.deepEqual(actor, { x: 243, y: 130 })
  assert.equal(path.length, 1)
  assert.equal(walk(actor, path, 100), true)
  assert.deepEqual(actor, { x: 300, y: 130 })
  assert.deepEqual(path, [])
  assert.deepEqual(route(actor, home), [home])
})

test('blocked clicks land on the nearest exposed surface, including rounded corners', () => {
  assert.deepEqual(route(home, { x: 122, y: 65 }).at(-1), { x: 122, y: 79 })
  assert.deepEqual(route(home, { x: -50, y: 134 }).at(-1), { x: 14, y: 134 })
  const point = route(home, { x: 87, y: 75 }).at(-1)
  assert.ok(Math.abs(point.x - (89 - 6 / Math.SQRT2)) < 1e-7)
  assert.ok(Math.abs(point.y - (73 + 6 / Math.SQRT2)) < 1e-7)
  assert.ok(free(point.x, point.y))
})

test('movement slides, rounds furniture and cannot tunnel through a wall', () => {
  const actor = { x: 142, y: 82 }
  move(actor, 5, -8)
  assert.deepEqual(actor, { x: 147, y: 79 })
  move(actor, 2, -200)
  assert.deepEqual(actor, { x: 149, y: 79 })
  const corner = { x: 81, y: 54 }
  move(corner, 8, 0)
  assert.ok(corner.x > 83 && corner.y < 54 && free(corner.x, corner.y))
  const dash = { ...home }
  move(dash, -500, 0)
  assert.deepEqual(dash, { x: 14, y: 135 })
})

test('random dashes, long wall slides and tap routes keep the feet on open floor', () => {
  let seed = 51
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const start of places) {
    const actor = { ...start }
    for (let i = 0; i < 150; i++) {
      const angle = random() * 2 * Math.PI
      const speed = 8 * random()
      for (let j = 0; j < 10; j++) {
        move(actor, speed * Math.cos(angle), speed * Math.sin(angle))
        assert.ok(free(actor.x, actor.y))
      }
      if (i % 6) continue
      const tap = { x: random() * 480, y: random() * 270 }
      const path = route(actor, tap)
      while (path.length) {
        walk(actor, path, 1.25)
        assert.ok(free(actor.x, actor.y))
      }
      if (free(tap.x, tap.y)) assert.deepEqual(actor, tap)
    }
  }
})
