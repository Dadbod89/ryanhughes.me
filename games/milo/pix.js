// Tiny integer-pixel drawing tools for the title illustration and arcade UI.
export function rng(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export const snap = Math.round
export function surface(w, h) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  let ctx = c.getContext('2d')
  ctx.imageSmoothingEnabled = false
  return ctx
}
export function ink(c) {
  function r(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(snap(x), snap(y), snap(w), snap(h))
  }
  function d(x, y, col, size = 1) {
    r(x, y, size, size, col)
  }
  function l(x, y, x2, y2, col, w = 1) {
    const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y)) || 1
    for (let i = 0; i <= n; i++) d(x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n, col, w)
  }
  function line(col, points, w = 1) {
    for (let i = 2; i < points.length; i += 2) l(points[i - 2], points[i - 1], points[i], points[i + 1], col, w)
  }
  function p(col, pts) {
    let y0 = Infinity,
      y1 = -Infinity
    for (let i = 1; i < pts.length; i += 2) {
      y0 = Math.min(y0, pts[i])
      y1 = Math.max(y1, pts[i])
    }
    for (let y = y0; y <= y1; y++) {
      let xs = []
      for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
        let a = pts[i + 1],
          b = pts[j + 1]
        if (a > y != b > y) xs.push(pts[i] + ((y - a) / (b - a)) * (pts[j] - pts[i]))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) r(snap(xs[i]), y, snap(xs[i + 1]) - snap(xs[i]) + 1, 1, col)
    }
    line(col, pts)
    l(pts.at(-2), pts.at(-1), pts[0], pts[1], col)
  }
  function e(x, y, rx, ry, col) {
    for (let dy = -ry; dy <= ry; dy++) {
      const dx = snap(rx * Math.sqrt(1 - (dy / (ry + 0.28)) ** 2))
      r(x - dx, y + dy, 2 * dx + 1, 1, col)
    }
  }
  function box(x, y, w, h, cut, col) {
    r(x, y + cut, w, h - cut * 2, col)
    for (let i = 1; i <= cut; i++) {
      r(x + i, y + cut - i, w - i * 2, 1, col)
      r(x + i, y + h - cut - 1 + i, w - i * 2, 1, col)
    }
  }
  function glow(x, y, rad, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    r(x - rad, y - rad, rad * 2, rad * 2, g)
  }
  function star(x, y, col, w = 3) {
    l(x - w, y, x + w, y, col)
    l(x, y - w - 1, x, y + w + 1, col)
    if (w >= 3) r(x - 1, y - 1, 3, 3, col)
  }
  function ramp(x, y, w, h, colors) {
    let g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    r(x, y, w, h, g)
  }
  return { r, d, l, line, p, e, box, glow, star, ramp }
}
