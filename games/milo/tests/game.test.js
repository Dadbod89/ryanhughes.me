import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Run, distance, perks } from '../game.js'
import { rng } from '../pix.js'

const dt = 1 / 60
const tap = (run, thief) => run.go({ x: thief.x, y: thief.y - 10 })
const perk = (id) => perks.find((p) => p.id === id)

function until(run, done, seconds = run.duration + 1) {
  for (let i = 0; i < seconds / dt && !done() && !run.finished; i++) run.step(dt)
  assert.ok(done(), `Condition unmet at ${run.time.toFixed(2)}s on night ${run.stats.night}`)
}

// Keep focused encounters independent of the next wave or a stray pickup.
function encounter(...upgrades) {
  const run = new Run(undefined, rng(14))
  for (const id of upgrades) run.next(perk(id))
  run.spawnIn = run.nextTreat = Infinity
  return run
}

test('theft is reversible until the carrier escapes, then losing the last gift ends the run', () => {
  const events = []
  const run = new Run((event) => events.push(event), rng(14))
  until(run, () => events.includes('stolen'))
  const gift = run.gifts.find((g) => g.carrier)
  assert.equal(gift.carrier.phase, 'flee')
  assert.equal(run.left, 3)
  until(run, () => run.left === 1)
  assert.equal(run.need, 'danger')
  until(run, () => run.finished)
  assert.equal(run.finished, 'lose')
  assert.equal(run.left, 0)
  assert.ok(run.gifts.every((g) => g.lost && !g.carrier))
  assert.equal(events.filter((e) => e === 'stolen').length, 3)
  const time = run.time
  run.step(dt)
  run.action('dash')
  assert.equal(run.time, time)
  assert.equal(events.at(-1), 'lose')
})

test('at dawn only carriers remain, and their escape costs the perfect-night reward', () => {
  const run = encounter()
  run.spawn()
  const [carrier] = run.thieves
  until(run, () => carrier.phase === 'flee')
  run.spawn()
  const newcomer = run.thieves.at(-1)
  tap(run, newcomer)
  assert.equal(run.player.track, newcomer)
  run.time = run.duration - dt / 2
  run.step(dt)
  run.step(dt)
  assert.equal(run.remaining, 0)
  assert.equal(run.finished, null)
  assert.ok(!run.player.track)
  assert.equal(run.player.path.length, 0)
  assert.equal(run.thieves.length, 1)
  assert.equal(run.thieves[0], carrier)
  until(run, () => run.finished)
  assert.equal(run.finished, 'win')
  assert.equal(run.left, 2)
  assert.equal(run.bonus, 400)
  assert.equal(run.stats.perfect, 0)
  assert.equal(run.stats.fish, 0)
})

test('a last-second rescue ends overtime immediately with all gifts safe', () => {
  const run = encounter()
  run.spawn()
  const [thief] = run.thieves
  until(run, () => thief.phase === 'flee')
  run.time = run.duration
  tap(run, thief)
  until(run, () => run.stats.rescued)
  assert.equal(run.finished, 'win')
  assert.equal(run.stats.points, 150 + 600)
  assert.equal(run.stats.perfect, 1)
})

test('one tap follows a moving carrier, rescues the gift and releases the target', () => {
  const run = encounter()
  run.spawn()
  const [thief] = run.thieves
  const origin = { ...thief.gift }
  until(run, () => thief.phase === 'flee' && distance(thief, origin) > 5)
  tap(run, thief)
  assert.equal(run.player.track, thief)
  until(run, () => run.stats.rescued === 1)
  assert.deepEqual(thief.gift, origin)
  assert.equal(run.stats.stops, 1)
  assert.equal(run.stats.points, 150)
  until(run, () => !run.thieves.length)
  assert.ok(!run.player.track)
  assert.equal(run.player.path.length, 0)
})

test('a perfect night rewards fish and one of three distinct upgrades carries over', () => {
  const rewards = []
  const run = new Run((event, n) => {
    if (event === 'fish') rewards.push(n)
  }, rng(10))
  for (let i = 0; i < (run.duration + 1) / dt && !run.finished; i++) {
    if (i % 30 === 0 && !run.player.track) {
      const thief = run.thieves.find((t) => t.phase !== 'out')
      if (thief) tap(run, thief)
    }
    run.step(dt)
  }
  assert.equal(run.finished, 'win')
  assert.equal(run.remaining, 0)
  assert.equal(run.left, 3)
  assert.ok(run.stats.stops >= 3)
  assert.equal(run.stats.perfect, 1)
  assert.equal(run.bonus, 600)
  assert.equal(rewards.at(-1), 2)
  assert.equal(
    run.stats.fish,
    rewards.reduce((sum, n) => sum + n, 0),
  )
  assert.equal(new Set(run.choices.map((p) => p.id)).size, 3)

  const stats = { ...run.stats }
  const choice = run.choices[0]
  run.next(choice)
  assert.deepEqual(run.stats, { ...stats, night: 2 })
  assert.equal(run.skills[choice.id], 1)
  assert.equal(run.finished, null)
  assert.equal(run.left, 3)
  assert.equal(run.combo, 0)
  assert.equal(run.thieves.length + run.traps.length + run.snacks.length, 0)
})

test('night two introduces faster thieves, night three adds armor and simultaneous targets', () => {
  const run = new Run(undefined, rng(28))
  until(run, () => run.wave)
  const [first] = run.thieves
  assert.equal(first.type, 0)
  run.next()
  until(run, () => run.wave)
  const [quick] = run.thieves
  assert.equal(quick.type, 1)
  assert.ok(quick.speed > first.speed)
  run.next()
  until(run, () => run.wave)
  const [armored, partner] = run.thieves
  assert.ok(armored.armor)
  assert.notEqual(armored.gift, partner.gift)
  assert.notEqual(armored.home, partner.home)
  tap(run, armored)
  until(run, () => !armored.armor)
  assert.ok(armored.stun > 0)
  assert.equal(run.stats.stops, 0)
  until(run, () => armored.phase === 'out')
  assert.equal(run.stats.stops, 1)
  assert.equal(run.stats.points, 100)
})

test('manual input cancels pursuit, and a dash goes through armor in one hit', () => {
  const run = encounter('dash', 'speed')
  run.spawn()
  const [thief] = run.thieves
  tap(run, thief)
  const right = { x: 1, y: 0 }
  run.step(dt, right)
  assert.ok(!run.player.track)
  assert.equal(run.player.path.length, 0)
  assert.ok(run.player.x > 240 + 94 * dt)
  until(run, () => thief.phase === 'in')
  tap(run, thief)
  until(run, () => distance(run.player, thief) < 35)
  assert.ok(thief.armor)
  run.action('dash')
  assert.equal(run.player.dash, 2.7 * 0.7)
  until(run, () => thief.phase === 'out')
  assert.ok(run.player.rush > 0)
  until(run, () => !run.player.rush)
  run.action('dash')
  assert.equal(run.player.rush, 0)
  until(run, () => !run.player.dash)
  run.action('dash')
  assert.ok(run.player.rush > 0)
})

test('a double-charge trap catches two armored thieves and awards a short combo', () => {
  const run = encounter('coil', 'wide')
  run.action('yarn')
  run.action('yarn')
  assert.equal(run.traps.length, 1)
  assert.equal(run.traps[0].charges, 2)
  for (let i = 0; i < 2; i++) {
    run.spawn()
    const thief = run.thieves.at(-1)
    // Just outside a regular trap's radius. Both arrive on the same tick.
    Object.assign(thief, { x: 265, y: 135, armor: true, wait: 0 })
  }
  run.step(dt)
  assert.equal(run.stats.stops, 2)
  assert.equal(run.traps.length, 0)
  assert.equal(run.stats.points, 160 + 160 + 25)
  assert.equal(run.combo, 2)
  until(run, () => !run.combo)
  assert.ok(run.player.yarn > 0)
  until(run, () => !run.player.yarn)
  run.action('yarn')
  assert.equal(run.traps.length, 1)
})

test('Yarn Stash shortens the recharge and a fifth trap replaces the oldest', () => {
  const run = encounter('yarn')
  const placed = []
  for (let i = 0; i < 5; i++) {
    until(run, () => !run.player.yarn)
    run.action('yarn')
    assert.equal(run.player.yarn, 6 * 0.7)
    placed.push(run.traps.at(-1))
  }
  assert.deepEqual(run.traps, placed.slice(1))
})

test('snacks can recharge both abilities and Lucky Cat scales pickups and dawn rewards', () => {
  const run = encounter('fish', 'luck')
  run.nextTreat = 0
  run.step(dt)
  Object.assign(run.player, run.snacks[0])
  run.action('dash')
  run.action('yarn')
  run.step(dt)
  assert.equal(run.snacks.length, 0)
  assert.equal(run.stats.fish, 1)
  assert.equal(run.stats.points, 63)
  assert.ok(run.effects.some((effect) => effect.text === '+63'))
  assert.equal(run.player.dash, 0)
  assert.equal(run.player.yarn, 0)
  until(run, () => run.finished)
  assert.equal(run.bonus, 750)
  assert.equal(run.stats.points, 813)
})

test('long runs cap night length and always offer an upgrade even after capped skills', () => {
  const run = new Run(undefined, rng(18))
  for (const p of perks) {
    if (Number.isFinite(p.limit)) {
      for (let i = 0; i < p.limit; i++) run.next(p)
    }
  }
  assert.equal(run.duration, 40)
  run.time = run.duration - dt / 2
  run.step(dt)
  assert.deepEqual(
    run.choices.map((p) => p.id),
    ['luck'],
  )
})

test('a strand across the hall intercepts a thief far from both Milo and the yarn ball', () => {
  const run = encounter()
  run.action('yarn')
  run.action('dash', { x: 1, y: 0 })
  for (let i = 0; i < 48; i++) run.step(dt, { x: 1, y: 0 })
  const ball = run.traps[0]
  assert.equal(ball.left, 0)
  assert.equal(Math.round(ball.thread.at(-1).x), 326)
  run.spawn()
  const thief = run.thieves[0]
  Object.assign(thief, { x: 288, y: 135, wait: 0 })
  assert.ok(distance(thief, run.player) > 40)
  assert.ok(distance(thief, ball) > run.radius)
  run.step(dt)
  assert.equal(run.stats.stops, 1)
  assert.equal(run.stats.points, 160)
  assert.equal(run.traps.length, 0)
})

test('phone taps can select a moving thief a finger-width away or the present above it', () => {
  const run = encounter()
  run.spawn()
  const e = run.thieves[0]
  Object.assign(e, { x: 102, y: 135, phase: 'flee' })
  const tapAt = { x: 125, y: 121 }
  run.go(tapAt)
  assert.ok(!run.player.track)
  run.go(tapAt, (22 * 480) / 390)
  assert.equal(run.player.track, e)
  run.go({ x: 102, y: 99 })
  assert.equal(run.player.track, e)
})

test('a cat cannot guard the last present indefinitely while asleep', () => {
  const run = encounter()
  run.gifts[0].lost = run.gifts[1].lost = true
  const gift = run.gifts[2]
  run.go(gift)
  until(run, () => run.asleep)
  run.spawn()
  until(run, () => gift.carrier)
  assert.equal(run.stats.stops, 0)
  tap(run, gift.carrier)
  assert.equal(run.asleep, false)
  run.step(dt)
  assert.equal(run.stats.rescued, 1)
})
