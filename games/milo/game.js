import { spots } from './house.js'
import { move, route, walk } from './movement.js'

export const doors = [
  { x: 18, y: 134 },
  { x: 462, y: 134 },
  { x: 240, y: 34 },
  { x: 240, y: 252 },
]
export const prices = [0, 5, 12, 22, 36, 55]
export const perks = [
  { id: 'speed', title: 'Quick paws', desc: 'Run 15% faster', limit: 4 },
  { id: 'reach', title: 'Big stretch', desc: 'Bump from farther away', limit: 3 },
  { id: 'dash', title: 'Zoomies', desc: 'Dash recharges 30% faster', limit: 4 },
  { id: 'yarn', title: 'Yarn stash', desc: 'Drop yarn 30% more often', limit: 4 },
  { id: 'coil', title: 'Cat cradle', desc: 'Yarn catches one extra thief', limit: 2 },
  { id: 'luck', title: 'Lucky cat', desc: 'Earn 25% more points', limit: Infinity },
  { id: 'fish', title: 'Snack time', desc: 'Fish refill dash and yarn', limit: 1 },
  { id: 'wide', title: 'Mega yarn', desc: 'Wider yarn traps', limit: 3 },
]
export const scoreText = (n) => String(n).padStart(5, '0')
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const vector = (x, y) => {
  const d = Math.hypot(x, y) || 1
  return { x: x / d, y: y / d }
}
const facing = ({ x, y }) => (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up')
const toPoint = ([x, y]) => ({ x, y })
const rooms = [
  [0, 1, 8],
  [2, 3, 9],
  [4, 5, 10],
  [6, 7, 11],
]
export class Run {
  constructor(onEvent = () => {}, random = Math.random) {
    this.emit = onEvent
    this.random = random
    this.stats = { night: 0, points: 0, fish: 0, stops: 0, rescued: 0, perfect: 0 }
    this.skills = Object.fromEntries(perks.map((p) => [p.id, 0]))
    this.next()
  }
  pick(options) {
    return options[Math.floor(this.random() * options.length)]
  }
  shuffled(list) {
    const copy = [...list]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }
  next(perk) {
    if (perk) this.skills[perk.id]++
    const n = ++this.stats.night
    this.player = {
      x: 240,
      y: 135,
      dir: 'down',
      face: { x: 0, y: 1 },
      dash: 0,
      yarn: 0,
      rush: 0,
      rest: 0,
      moving: false,
      path: [],
    }
    this.time = 0
    this.duration = 28 + Math.min(12, n * 2)
    this.remaining = this.duration
    this.finished = null
    this.thieves = []
    this.traps = []
    this.snacks = []
    this.effects = []
    this.wave = 0
    this.spawnIn = 2.8
    this.nextTreat = 1.4
    this.combo = 0
    this.chain = 0
    this.lastDoor = -1
    this.gifts = this.shuffled(rooms)
      .slice(0, 3)
      .map((r, type) => ({ ...toPoint(spots[this.pick(r)]), type, carrier: null, lost: false }))
    this.hint =
      n === 1
        ? 'Bump the raccoons to guard the gifts!'
        : n === 2
          ? 'Teal hats run faster!'
          : n === 3
            ? 'Purple hats need two bumps or a dash.'
            : n % 3 === 0
              ? 'Double trouble! They arrive in pairs.'
              : 'Guard at least one gift until dawn!'
  }
  get asleep() {
    return this.player.rest > 6
  }
  get left() {
    return this.gifts.filter((g) => !g.lost).length
  }
  get dashTime() {
    return 2.7 * 0.7 ** this.skills.dash
  }
  get yarnTime() {
    return 6 * 0.7 ** this.skills.yarn
  }
  get radius() {
    return 21 + 6 * this.skills.wide
  }
  get speed() {
    return 94 * (1 + 0.15 * this.skills.speed)
  }
  get need() {
    return this.left === 1 || this.remaining <= 8 ? 'danger' : 'play'
  }
  effect(where, kind, color, text, life = 0.7) {
    this.effects.push({ x: where.x, y: where.y, age: 0, kind, life, color, text })
  }
  points(n) {
    const value = Math.round(n * (1 + 0.25 * this.skills.luck))
    this.stats.points += value
    return value
  }
  fish(n) {
    this.stats.fish += n
    this.emit('fish', n)
  }
  spawn() {
    const choices = this.gifts.filter((g) => !g.lost && !this.thieves.some((a) => a.gift === g))
    if (!choices.length) return false
    const n = this.stats.night
    let gift = this.pick(choices)
    // Occasionally take a long way in. Quick runs from the nearest entrance
    // make it worth leaving a trap on the doorstep before crossing the house.
    let order = doors.map((door, i) => i).sort((a, b) => distance(doors[a], gift) - distance(doors[b], gift))
    let entrance = this.pick(order.slice(0, this.wave === 0 && n === 1 ? 2 : 3).filter((i) => i !== this.lastDoor))
    this.lastDoor = entrance
    let type = 0
    if (n >= 2 && (this.wave === 0 || this.random() < 0.4)) type = 1
    if (n >= 3 && (this.wave === 0 || this.random() < 0.29)) type = 2
    let home = doors[entrance],
      speed = (23 + Math.min(31, (n - 1) * 3.7)) * (type === 1 ? 1.36 : type === 2 ? 0.92 : 1)
    this.thieves.push({
      ...home,
      dir: ['right', 'left', 'down', 'up'][entrance],
      home,
      gift,
      type,
      speed,
      path: route(home, gift),
      wait: 0.75,
      stun: 0,
      armor: type === 2,
      phase: 'enter',
    })
    this.wave++
    this.emit('tick')
    return true
  }
  go(point, reach = 14) {
    const a = this.player
    a.rest = 0
    const hit = (e) =>
      Math.hypot(e.x - point.x, Math.max(0, point.y - e.y, e.y - (e.phase === 'flee' ? 38 : 23) - point.y))
    const target = this.thieves
      .filter((e) => e.phase !== 'out' && hit(e) < reach)
      .sort((s, t) => hit(s) - hit(t))[0]
    a.track = target
    a.path = route(a, target || point)
    a.repath = 0.15
  }
  aim(input) {
    const a = this.player
    if (input.x || input.y) return vector(input.x, input.y)
    if (a.path.length) return vector(a.path[0].x - a.x, a.path[0].y - a.y)
    return a.face
  }
  action(name, input = { x: 0, y: 0 }) {
    const a = this.player
    if (this.finished) return
    if (name === 'dash' && a.dash <= 0) {
      a.rest = 0
      a.face = this.aim(input)
      a.rush = 0.17
      a.dash = this.dashTime
      this.effect(a, 'burst', '#ffefa2', null, 0.3)
      this.emit('dash')
    }
    if (name === 'yarn' && a.yarn <= 0) {
      a.rest = 0
      a.yarn = this.yarnTime
      if (this.traps.length >= 4) this.traps.shift()
      if (this.traps.length) this.traps.at(-1).left = 0
      this.traps.push({
        x: a.x,
        y: a.y,
        charges: 1 + this.skills.coil,
        age: 0,
        left: 86,
        thread: [{ x: a.x, y: a.y }],
      })
      this.effect(a, 'spark', '#ff77a6', null, 0.46)
      this.emit('trap')
    }
  }
  steer(input, dt) {
    const a = this.player
    a.dash = Math.max(0, a.dash - dt)
    a.yarn = Math.max(0, a.yarn - dt)
    const before = { x: a.x, y: a.y }
    if (input.x || input.y) {
      a.path = []
      a.track = null
    }
    if (a.track) {
      a.repath -= dt
      if (a.track.phase === 'out') {
        a.track = null
        a.path = []
      } else if (a.repath <= 0) {
        a.path = route(a, a.track)
        a.repath = 0.15
      }
    }
    const rushing = a.rush > 0
    if (rushing) {
      if (this.time - (a.trail || -1) > 0.026) {
        this.effect(a, 'trail', '#fff3ae', a.dir, 0.18)
        a.trail = this.time
      }
      if (a.path.length) walk(a, a.path, dt * 324)
      else move(a, a.face.x * dt * 324, a.face.y * dt * 324)
      a.rush = Math.max(0, a.rush - dt)
    } else if (a.path.length) {
      walk(a, a.path, this.speed * dt)
    } else if (input.x || input.y) {
      const v = vector(input.x, input.y)
      move(a, v.x * this.speed * dt, v.y * this.speed * dt)
      a.face = v
      a.dir = facing(v)
    }
    a.moving = distance(before, a) > 0.01
    a.rest = a.moving || a.track ? 0 : a.rest + dt
    if (a.moving) {
      let v = vector(a.x - before.x, a.y - before.y)
      if (!rushing) a.face = v
      a.dir = facing(v)
    }
  }
  unravel() {
    // Sample by distance so a dash lays the same strand as an ordinary walk.
    const ball = this.traps.at(-1)
    if (!ball?.left) return
    const a = this.player,
      last = ball.thread.at(-1)
    const d = distance(a, last)
    if (d < 4) return
    const length = Math.min(d, ball.left)
    ball.thread.push({ x: last.x + ((a.x - last.x) * length) / d, y: last.y + ((a.y - last.y) * length) / d })
    ball.left -= length
  }
  stop(e, trap) {
    const rescue = e.gift.carrier === e
    if (e.armor && !trap && this.player.rush <= 0) {
      e.armor = false
      e.stun = 0.5
      e.type = 0
      this.effect(e, 'spark', '#eac2ff', 'BOP!')
      this.emit('hit')
      return
    }
    e.gift.carrier = null
    if (rescue) {
      this.stats.rescued++
      this.effect(e.gift, 'spark', '#7cf7be', 'SAFE!')
    }
    let count = ++this.combo
    this.chain = 4.5
    const bonus = this.points((rescue ? 150 : 100) + (trap ? 60 : 0) + Math.min(5, count - 1) * 25)
    this.stats.stops++
    e.phase = 'out'
    e.wait = 0.45
    e.stun = 0.45
    this.effect(
      e,
      'burst',
      trap ? '#ffa4ce' : '#ffe569',
      (trap ? 'SNAG! ' : count > 1 ? 'X' + count + ' ' : '') + '+' + bonus,
    )
    this.emit(rescue ? 'save' : trap ? 'snare' : 'meow')
  }
  thief(e, dt) {
    if (e.phase === 'out') {
      e.wait -= dt
      return
    }
    if (e.stun > 0) {
      e.stun -= dt
      return
    }
    if (e.phase === 'enter' && e.wait > 0) {
      e.wait -= dt
      return
    }
    if (e.phase === 'enter') e.phase = 'in'
    let trap = this.traps.find(
      (ball) =>
        ball.charges &&
        (distance(ball, e) < this.radius || ball.thread.some((pt) => distance(pt, e) < 10 + 2 * this.skills.wide)),
    )
    if (trap) {
      trap.charges--
      this.effect(trap, 'ring', '#ff5878', null, 0.38)
      this.stop(e, true)
      return
    }
    if (!this.asleep && distance(this.player, e) < 17 + this.skills.reach * 3 + (this.player.rush > 0 ? 5 : 0)) {
      this.stop(e, false)
      return
    }
    if (e.wait > 0) {
      e.wait -= dt
      return
    }
    let back = e.phase === 'flee'
    const x = e.x,
      y = e.y
    const arrived = walk(e, e.path, e.speed * dt * (back ? 0.85 : 1))
    if (x !== e.x || y !== e.y) e.dir = facing({ x: e.x - x, y: e.y - y })
    if (!arrived) return
    if (!back) {
      e.phase = 'flee'
      e.path = route(e, e.home)
      e.gift.carrier = e
      e.wait = 0.65
      this.effect(e, 'spark', '#ff947c', 'STOP THIEF!', 1)
      this.emit('stolen')
    } else {
      e.phase = 'out'
      e.wait = -1
      e.gift.lost = true
      e.gift.carrier = null
      this.effect(e.home, 'burst', '#ff6254', 'GIFT LOST!', 1.3)
      this.chain = 0
      this.combo = 0
      this.emit('hit')
    }
  }
  finish(won) {
    this.finished = won ? 'win' : 'lose'
    if (won) {
      this.bonus = this.points(this.left * 200)
      if (this.left === 3) {
        this.stats.perfect++
        this.fish(2)
      }
      this.choices = this.shuffled(perks.filter((p) => this.skills[p.id] < p.limit)).slice(0, 3)
    }
    this.emit(this.finished)
  }
  step(dt, input = { x: 0, y: 0 }) {
    if (this.finished) return
    this.time += dt
    this.remaining = Math.max(0, this.duration - this.time)
    if ((this.chain -= dt) <= 0) this.combo = 0
    this.effects = this.effects.filter((f) => (f.age += dt) < f.life)
    this.steer(input, dt)
    this.unravel()
    const n = this.stats.night
    this.spawnIn -= dt
    if (this.spawnIn <= 0 && this.remaining > 2.8) {
      if (this.spawn()) {
        if (n % 3 === 0 && this.wave % 3 === 1) this.spawn()
        this.spawnIn = Math.max(1.32, 5.2 * Math.pow(0.846, n - 1)) * (0.86 + 0.25 * this.random())
      } else this.spawnIn = 0.5
    }
    // At dawn, only thieves already carrying a gift get a last dash to the door.
    if (!this.remaining) {
      this.thieves = this.thieves.filter((e) => e.phase === 'flee' || e.phase === 'out')
      if (this.player.track && !this.thieves.includes(this.player.track)) {
        this.player.track = null
        this.player.path = []
      }
    }
    for (let e of this.thieves) this.thief(e, dt)
    this.thieves = this.thieves.filter((e) => e.phase !== 'out' || e.wait > 0)
    this.traps = this.traps.filter((a) => a.charges > 0)
    this.traps.forEach((a) => (a.age += dt))
    this.nextTreat -= dt
    if (this.nextTreat <= 0 && this.snacks.length < 3) {
      const free = spots
        .map(toPoint)
        .filter((s) => [...this.gifts, ...this.snacks].every((o) => distance(s, o) > 24))
      this.snacks.push(this.pick(free))
      this.nextTreat = 6.3
    }
    this.snacks = this.snacks.filter((s) => {
      if (distance(s, this.player) > 16) return true
      this.fish(1)
      const bonus = this.points(50)
      if (this.skills.fish) {
        this.player.dash = 0
        this.player.yarn = 0
      }
      this.effect(s, 'spark', '#ffdb60', '+' + bonus)
      this.emit('pickup')
      return false
    })
    if (!this.left) this.finish(false)
    else if (this.remaining === 0 && !this.gifts.some((g) => g.carrier)) this.finish(true)
  }
}
