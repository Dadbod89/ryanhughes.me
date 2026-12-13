import { walls } from './house.js'

const radius = 6
const epsilon = 1e-8
const blocks = walls.map(([x, y, w, h]) => ({ l: x, t: y, r: x + w, b: y + h }))
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi))
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)

export function free(x, y) {
  if (!(x >= radius && x <= 480 - radius && y >= radius && y <= 270 - radius)) return false
  for (const { l, t, r, b } of blocks) {
    const dx = Math.max(l - x, 0, x - r), dy = Math.max(t - y, 0, y - b)
    if (dx * dx + dy * dy < radius * radius - epsilon) return false
  }
  return true
}

// Sweep the feet against the four offset faces and four round corners of
// each obstacle. Path visibility and manual dashes share this exact test.
function sweep({ x, y }, dx, dy) {
  const length2 = dx * dx + dy * dy
  const left = Math.min(x, x + dx) - radius, right = Math.max(x, x + dx) + radius
  const top = Math.min(y, y + dy) - radius, bottom = Math.max(y, y + dy) + radius
  let time = 1, nx = 0, ny = 0
  for (const { l, t, r, b } of blocks) {
    if (left >= r || right <= l || top >= b || bottom <= t) continue
    if (dx) {
      const hit = ((dx > 0 ? l - radius : r + radius) - x) / dx
      const at = y + hit * dy
      if (hit >= -epsilon && hit < time && at >= t && at <= b) {
        time = Math.max(0, hit)
        nx = dx > 0 ? -1 : 1
        ny = 0
      }
    }
    if (dy) {
      const hit = ((dy > 0 ? t - radius : b + radius) - y) / dy
      const at = x + hit * dx
      if (hit >= -epsilon && hit < time && at >= l && at <= r) {
        time = Math.max(0, hit)
        nx = 0
        ny = dy > 0 ? -1 : 1
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = x - (i & 1 ? r : l), v = y - (i & 2 ? b : t)
      const approach = -(u * dx + v * dy)
      if (approach <= 0) continue
      const gap = u * u + v * v - radius * radius
      const discriminant = approach * approach - length2 * gap
      if (discriminant <= epsilon * length2) continue
      const hit = Math.max(0, gap / (approach + Math.sqrt(discriminant)))
      if (hit < time) {
        time = hit
        nx = (u + hit * dx) / radius
        ny = (v + hit * dy) / radius
      }
    }
  }
  return { time, nx, ny }
}

export function move(actor, dx, dy) {
  // Travel to contact, then spend the remaining motion along the tangent.
  for (let i = 0; i < 4 && (dx || dy); i++) {
    const { time, nx, ny } = sweep(actor, dx, dy)
    actor.x += dx * time
    actor.y += dy * time
    if (time === 1) return
    const normal = dx * nx + dy * ny
    dx = (dx - nx * normal) * (1 - time)
    dy = (dy - ny * normal) * (1 - time)
  }
}

function visible(a, b) {
  return sweep(a, b.x - a.x, b.y - a.y).time >= 1 - epsilon
}

// The house never moves. Build a visibility graph once, with two tangents
// per outside corner, so paths turn naturally and need no grid smoothing.
const nodes = []
const corners = []
const tangent = radius * (Math.SQRT2 - 1)
function addNode(x, y) {
  if (free(x, y)) nodes.push({ x, y, edges: [] })
}
for (const { l, t, r, b } of blocks) {
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = sx < 0 ? l : r, y = sy < 0 ? t : b
    corners.push({ x, y })
    addNode(x + sx * radius, y + sy * tangent)
    addNode(x + sx * tangent, y + sy * radius)
  }
}
for (let i = 0; i < nodes.length; i++) {
  for (let j = 0; j < i; j++) {
    if (!visible(nodes[i], nodes[j])) continue
    const length = dist(nodes[i], nodes[j])
    nodes[i].edges.push([j, length])
    nodes[j].edges.push([i, length])
  }
}

// A tap on furniture lands on its closest exposed edge. Keep the junctions
// at which two obstacles meet as candidates when a projection is blocked.
const junctions = []
function junction(x, y) {
  if (free(x, y)) junctions.push({ x, y })
}
for (const a of blocks) for (const b of blocks) {
  if (a === b) continue
  for (const x of [a.l - radius, a.r + radius]) {
    const dx = Math.max(b.l - x, 0, x - b.r)
    if (dx > radius) continue
    const dy = Math.sqrt(radius * radius - dx * dx)
    for (const y of [b.t - dy, b.b + dy])
      if (y >= a.t && y <= a.b) junction(x, y)
  }
  for (const y of [a.t - radius, a.b + radius]) {
    const dy = Math.max(b.t - y, 0, y - b.b)
    if (dy > radius) continue
    const dx = Math.sqrt(radius * radius - dy * dy)
    for (const x of [b.l - dx, b.r + dx])
      if (x >= a.l && x <= a.r) junction(x, y)
  }
}
// Two rounded corners can meet without touching an offset face.
for (let i = 0; i < corners.length; i++) {
  const a = corners[i]
  for (let j = 0; j < i; j++) {
    const b = corners[j], d = dist(a, b)
    if (!d || d > 2 * radius) continue
    const scale = Math.sqrt(radius * radius - d * d / 4) / d
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2
    const dx = (a.y - b.y) * scale, dy = (b.x - a.x) * scale
    junction(x + dx, y + dy)
    junction(x - dx, y - dy)
  }
}

function destination({ x, y }) {
  if (free(x, y)) return { x, y }
  let best = Infinity, goal
  function consider(px, py) {
    const d = (x - px) ** 2 + (y - py) ** 2
    if (d < best && free(px, py)) {
      best = d
      goal = { x: px, y: py }
    }
  }
  for (const p of junctions) consider(p.x, p.y)
  for (const { l, t, r, b } of blocks) {
    const px = clamp(x, l, r), py = clamp(y, t, b)
    consider(l - radius, py)
    consider(r + radius, py)
    consider(px, t - radius)
    consider(px, b + radius)
    if (x !== px && y !== py) {
      const scale = radius / Math.hypot(x - px, y - py)
      consider(px + (x - px) * scale, py + (y - py) * scale)
    }
  }
  return goal
}

export function route(actor, target) {
  const goal = destination(target)
  if (!goal || dist(actor, goal) < epsilon) return []
  if (visible(actor, goal)) return [goal]

  // A* with a straight-line estimate. Only the start and end links vary.
  const cost = nodes.map(p => visible(actor, p) ? dist(actor, p) : Infinity)
  const remaining = nodes.map(p => dist(p, goal))
  const from = new Int16Array(nodes.length).fill(-1)
  const closed = new Uint8Array(nodes.length)
  while (true) {
    let index = -1, best = Infinity
    for (let i = 0; i < nodes.length; i++) {
      const score = cost[i] + remaining[i]
      if (!closed[i] && score < best) {
        index = i
        best = score
      }
    }
    if (index === -1) return []
    if (visible(nodes[index], goal)) {
      const path = [goal]
      for (let i = index; i !== -1; i = from[i]) {
        const { x, y } = nodes[i]
        if (cost[i] > epsilon && remaining[i] > epsilon) path.push({ x, y })
      }
      return path.reverse()
    }
    closed[index] = 1
    for (const [i, length] of nodes[index].edges) {
      const next = cost[index] + length
      if (next < cost[i] - epsilon) {
        cost[i] = next
        from[i] = index
      }
    }
  }
}

export function walk(actor, path, distance) {
  while (path.length && distance > 0) {
    const p = path[0]
    const length = dist(actor, p)
    if (length > distance) {
      actor.x += (p.x - actor.x) * distance / length
      actor.y += (p.y - actor.y) * distance / length
      return false
    }
    actor.x = p.x
    actor.y = p.y
    distance -= length
    path.shift()
  }
  return !path.length
}
