import { surface, ink, snap } from './pix.js'
import { drawMilo, drawBandit, drawGift } from './sprites.js'
import { paintHouse } from './house.js'
import { scarfColor } from './state.js'
import { yarn } from './title.js'
import { label, fish, icon } from './ui.js'
import { width } from './font.js'
import { scoreText } from './game.js'

const gold = '#ffdb67',
  white = '#fff4d6',
  night = '#160f2a'
let house
function ring(c, x, y, rad, col, t) {
  const { d } = ink(c)
  for (let i = 0; i < 28; i++) {
    let a = (i * Math.PI) / 14 + t
    d(x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.73, col, i % 2 ? 1 : 2)
  }
}
export function stage(c, g, t) {
  if (!house) {
    house = surface(480, 270)
    paintHouse(house)
  }
  const { e, r, d, l, line, p, box, glow, star } = ink(c)
  c.drawImage(house.canvas, 0, 0)
  c.save()
  c.beginPath()
  c.rect(0, 0, 480, 270)
  c.clip()
  glow(70, 24, 28 + snap(Math.sin(t * 12) * 5), '#ff9c364e')
  for (let [x, y] of [
    [28, 10],
    [148, 51],
    [67, 161],
    [337, 205],
  ]) {
    glow(x, y, 20 + snap(Math.sin(t * 4 + x) * 6), '#ffcf5961')
  }
  for (let i = 0; i < 5; i++) d(65 + ((i * 37) % 11), 30 - ((i * 11 + t * 18) % 16), '#ffdb75')
  const a = g.player
  if (a.path.length) {
    let here = a,
      rest = 0
    for (let pt of a.path) {
      let x = pt.x - here.x,
        y = pt.y - here.y,
        len = Math.hypot(x, y)
      for (; rest < len; rest += 8) d(here.x + (x * rest) / len, here.y + (y * rest) / len, '#ffe493ba', 2)
      rest -= len
      here = pt
    }
    if (!a.track) ring(c, here.x, here.y, 7, '#fff1a0', t)
  }
  for (let b of g.traps) {
    if (b.thread.length > 1) {
      const twine = b.thread.flatMap((pt) => [snap(pt.x), snap(pt.y)])
      line('#6d193b', twine, 3)
      line('#ff4461', twine, 2)
      line('#ffb187', twine)
      let end = b.thread.at(-1)
      if (b.left > 0) star(end.x, end.y - 1, '#fff6a7', 2)
      else {
        e(end.x, end.y, 3, 2, '#791f42')
        e(end.x, end.y - 1, 2, 1, '#ff9564')
      }
    }
    ring(c, b.x, b.y, g.radius, '#ffc2d9', t * 0.6)
    e(b.x, b.y, 8, 3, '#20112f99')
    c.save()
    c.translate(snap(b.x), snap(b.y) - 6)
    c.scale(0.55, 0.55)
    yarn(c, 0, 0)
    c.restore()
    if (b.charges > 1) label(c, b.charges, b.x + 8, b.y - 12, 1, white)
  }
  for (let s of g.snacks) {
    e(s.x, s.y, 8, 2, '#1f102c84')
    let y = s.y - 8 + Math.sin(s.x + t * 4) * 2
    glow(s.x, y, 15, '#ffda3a88')
    fish(c, s.x, y)
    if (Math.sin(t * 3 + s.y) > 0.3) star(s.x + 8, y - 6, white, 1)
  }
  for (let b of g.gifts) {
    if (b.lost) continue
    if (!b.carrier) {
      e(b.x, b.y + 1, 10, 3, '#12071b66')
      glow(b.x, b.y - 9, 19, '#ffcc6655')
      drawGift(c, b.x, b.y, b.type)
      star(b.x + Math.cos(t * 3 + b.x) * 10, b.y - 12 + Math.sin(t * 3 + b.x) * 9, '#fff8a5', 1)
    } else ring(c, b.x, b.y, 10, '#ffd676', t)
  }
  for (let f of g.effects)
    if (f.kind === 'trail') {
      c.globalAlpha = 0.35 * (1 - f.age / f.life)
      drawMilo(c, f.x, f.y, f.text, t, true, scarfColor())
      c.globalAlpha = 1
    }
  const actors = [a, ...g.thieves].sort((a, b) => a.y - b.y)
  for (let b of actors) {
    let x = snap(b.x),
      y = snap(b.y)
    if (b === a) {
      e(x, y + 1, 11, 3, '#170c2b77')
      if (b.rush > 0) glow(x, y - 11, 24, '#ffe57799')
      drawMilo(c, x, y, g.asleep ? 'down' : b.dir, t, b.moving, scarfColor(), g.asleep)
      if (g.asleep) {
        const sx = x < 415 ? x + 17 : x - 24
        for (let i = 0; i < 2; i++)
          label(c, 'Z', sx + i * 6, Math.max(1, y - 24 - i * 9 + Math.sin(t * 3 + i) * 2), 1, white)
        const hintY = y < 53 ? y + 9 : y - 50
        hint(c, Math.min(418, Math.max(62, x)), hintY, 'Move to wake Milo!')
      }
      if (g.time < 4) {
        let by = y - 36 + snap(Math.sin(t * 6))
        p(night, [x - 5, by, x + 5, by, x, by + 6])
        p(gold, [x - 3, by + 1, x + 3, by + 1, x, by + 4])
      }
      continue
    }
    if (b.phase === 'enter') {
      glow(x, y - 12, 25, '#ff312080')
      e(x, y - 13, 9, 9, night)
      e(x, y - 13, 7, 7, '#e82b3e')
      label(c, '!', x, y - 20, 2, white, 'center', 1)
      continue
    }
    if (b.phase === 'out') c.globalAlpha = Math.min(1, b.wait * 4)
    e(x, y + 1, 11, 3, '#170c2b77')
    if (b.phase === 'flee') {
      glow(x, y - 10, 21, '#ff3b418f')
      ring(c, x, y, 12, '#ff6f50', t * 1.7)
    }
    if (a.track === b) ring(c, x, y, 16, '#ffe797', t)
    drawBandit(c, x, y, b.dir, t, b.wait <= 0, b.type, b.stun > 0)
    if (b.phase === 'flee') drawGift(c, x, Math.max(17, y - 25 + snap(Math.sin(t * 7))), b.gift.type)
    if (b.stun > 0) {
      star(x + Math.sin(t * 6) * 12, y - 27, gold, 2)
      star(x - Math.sin(t * 6) * 12, y - 30, white, 1)
    }
    c.globalAlpha = 1
  }
  for (let f of g.effects) {
    if (f.kind === 'trail') continue
    let q = f.age / f.life
    c.globalAlpha = Math.min(1, 3 * (1 - q))
    if (f.kind === 'ring') ring(c, f.x, f.y, 30 * q, f.color, t)
    for (let i = 0; i < 11; i++) {
      let ang = i * 2.4,
        rad = (4 + Math.sqrt(q) * 25) * (1 - 0.3 * (i % 3))
      let x = f.x + Math.sin(ang) * rad,
        y = f.y - 9 + Math.cos(ang) * rad + q * q * 15
      if (i % 4 === 0) star(x, y, white, q < 0.5 ? 2 : 1)
      else d(x, y, f.color, 2)
    }
    if (f.text) {
      const w = width(f.text) + 8,
        x = Math.max(w / 2 + 1, Math.min(479 - w / 2, f.x)),
        y = Math.max(1, f.y - 37 - q * 14)
      box(x - w / 2, y, w, 13, 3, '#1a1230ed')
      label(c, f.text, x, y + 3, 1, f.color)
    }
    c.globalAlpha = 1
  }
  c.restore()
}
export function backdrop(c, w, h) {
  const { r, ramp, d } = ink(c)
  ramp(0, 0, w, h, ['#16142d', '#392342', '#201632'])
  for (let j = 0; j < h; j += 16)
    for (let i = j % 32 ? 8 : 0; i < w; i += 16) {
      d(i, j, '#9359781a', 2)
      r(i - 2, j - 2, 6, 1, '#9359780e')
      r(i - 2, j + 3, 6, 1, '#9359780e')
    }
}
export function hint(c, x, y, message, scale = 1) {
  let { box } = ink(c),
    w = width(message, scale) + 20,
    h = 7 * scale + 12
  box(x - w / 2, y, w, h, 4, '#180e2af7')
  label(c, message, x, y + 5, scale, white)
}
export function hud(c, g, controls, portrait, muted) {
  const { r, box, e, p, glow } = ink(c)
  const { night: n, points, fish: snacks } = g.stats
  const seconds = Math.ceil(g.remaining)
  const time = !seconds ? 'OT' : '0:' + String(seconds).padStart(2, '0')
  let a = g.player
  function ability(id, txt, x, y, w, h, value, max, glyph, key) {
    const ready = value <= 0
    controls(id, x, y, w, h, {
      compact: true,
      primary: ready,
      glyph,
      scale: portrait ? 2 : 1,
      txt: portrait ? txt : '',
      size: portrait ? 3 : 1,
      bold: portrait ? 1 : 0,
      aria: txt + ' (' + key + ')',
    })
    if (!ready) {
      r(x + 5, y + h - 7, w - 10, 2, night)
      r(x + 5, y + h - 7, (w - 10) * (1 - value / max), 2, '#55dcc4')
    }
    if (!portrait) label(c, key, x + w / 2, y + h + 1, 1, ready ? gold : '#c6b4d1')
  }
  if (portrait) {
    label(c, 'NIGHT ' + n, 16, -105, 3, gold, 'left', 1)
    label(c, time, 240, -105, 3, seconds <= 8 ? '#ff8068' : white, 'center', 1)
    controls('pause', 415, -114, 53, 48, { glyph: 'pause', scale: 2, compact: true })
    controls('sound', 354, -114, 53, 48, {
      glyph: muted ? 'mute' : 'sound',
      scale: 2,
      compact: true,
      aria: muted ? 'Unmute' : 'Mute',
    })
    g.gifts.forEach((v, i) => {
      c.save()
      c.translate(32 + i * 38, -21)
      c.scale(2, 2)
      if (v.lost) c.globalAlpha = 0.22
      drawGift(c, 0, 0, i)
      c.restore()
      if (v.lost) icon(c, 'x', 32 + i * 38, -38, '#f57372', 2)
      if (v.carrier) label(c, '!', 32 + i * 38, -60, 2, '#ff894a', 'center', 1)
    })
    c.save()
    c.translate(174, -39)
    c.scale(2, 2)
    fish(c, 0, 0)
    c.restore()
    label(c, snacks, 198, -45, 2, gold, 'left', 1)
    label(c, scoreText(points) + ' PTS', 460, -45, 2, white, 'right', 1)
    ability('dash', 'Dash', 47, 334, 180, 64, a.dash, g.dashTime, 'speed', 'Space')
    ability('yarn', 'Yarn', 253, 334, 180, 64, a.yarn, g.yarnTime, 'paw', 'E')
    label(c, 'Tap to run or chase a thief', 240, 430, 2, white)
    label(c, 'Run to trail a yarn trap', 240, 458, 2, '#edbcbb')
    if (!seconds) hint(c, 240, 288, 'Last chase! Catch the thieves!', 2)
    else if (g.time < 5) hint(c, 240, 288, g.hint, 2)
    else label(c, 'Save at least one gift!', 240, 293, 2, gold)
    return
  }
  r(0, -39, 480, 39, '#211a37')
  r(0, -2, 480, 1, '#e49a61')
  r(0, -1, 480, 1, night)
  label(c, 'NIGHT', 10, -32, 1, gold, 'left')
  label(c, n, 24, -21, 2, white, 'center', 1)
  g.gifts.forEach((v, i) => {
    if (v.lost) c.globalAlpha = 0.22
    drawGift(c, 57 + i * 20, -10, i)
    c.globalAlpha = 1
    if (v.lost) icon(c, 'x', 57 + i * 20, -18, '#ed6868')
    if (v.carrier) label(c, '!', 57 + i * 20, -33, 1, '#ff9072', 'center', 1)
  })
  r(115, -33, 1, 25, '#604466')
  r(183, -33, 1, 25, '#604466')
  label(c, time, 149, -26, 2, seconds <= 8 ? '#ff8765' : white, 'center', 1)
  label(c, 'SCORE', 225, -32, 1, gold)
  label(c, scoreText(points), 225, -20, 1, white, 'center', 1)
  fish(c, 274, -19)
  label(c, snacks, 286, -22, 1, gold, 'left', 1)
  ability('dash', 'Dash', 313, -37, 47, 24, a.dash, g.dashTime, 'speed', 'SPACE')
  ability('yarn', 'Yarn', 366, -37, 32, 24, a.yarn, g.yarnTime, 'paw', 'E')
  controls('sound', 408, -32, 28, 25, {
    glyph: muted ? 'mute' : 'sound',
    compact: true,
    aria: muted ? 'Unmute' : 'Mute',
  })
  controls('pause', 442, -32, 28, 25, { glyph: 'pause', compact: true })
  if (g.time < 3.3) hint(c, 240, 173, g.hint)
  else if (g.stats.night === 1 && g.time > 6 && g.time < 9.5 && g.traps.length === 0 && !g.asleep)
    hint(c, 240, 173, 'Press E and run to lay a yarn trap!')
  if (!seconds) label(c, 'CHASE', 149, -11, 1, '#ffc57b')
}
