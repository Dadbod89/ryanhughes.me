import { ink } from './pix.js'
import { stats, save } from './state.js'
import { Run, prices } from './game.js'
import { audio } from './audio.js'
import { button } from './ui.js'
import { stage, backdrop, hud } from './stage.js'
import { logo } from './title.js'
import { cover, dialog } from './menu.js'
import { scarves } from './milo.js'

const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d', { alpha: false })
const buttons = document.getElementById('buttons'),
  live = document.getElementById('live')
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const full = document.fullscreenEnabled || document.webkitFullscreenEnabled
let w,
  h,
  portrait,
  dx = 0,
  dy = 0,
  mode = 'title',
  g,
  petUntil = -1,
  active = '',
  pressed = '',
  fromPause = false,
  notice = '',
  preview = 0
let boardTouch = null,
  keyboard = false
let controls = new Map(),
  touched = new Set(),
  keys = new Set()
let tick = 0
const gameModes = ['playing', 'pause', 'quit', 'result', 'win', 'lose']
const onBoard = () => gameModes.includes(mode) || (mode === 'how' && fromPause)
audio.mute(stats.muted)
function resize() {
  const innerWidth = canvas.clientWidth || window.innerWidth,
    innerHeight = canvas.clientHeight || window.innerHeight
  const ratio = innerWidth / innerHeight
  const board = mode === 'playing'
  portrait = board ? ratio < 0.96 : ratio < 0.9
  let minW = board ? 480 : portrait ? 284 : 480
  let minH = board ? (portrait ? 606 : 309) : portrait ? 488 : 268
  let zoom = Math.min(innerWidth / minW, innerHeight / minH)
  w = Math.round(innerWidth / zoom)
  h = Math.round(innerHeight / zoom)
  canvas.width = w
  canvas.height = h
  c.imageSmoothingEnabled = false
  dx = Math.round(w / 2 - 240)
  dy = portrait ? Math.max(120, Math.round(h * 0.47 - 135)) : Math.round((h - 309) / 2 + 39)
  if (board && portrait) dy = Math.min(h - 480, dy)
}
resize()
function clearInput() {
  keys.clear()
  boardTouch = null
  active = ''
  pressed = ''
}
function record() {
  if (!g) return
  stats.best = Math.max(stats.best, g.stats.points)
  stats.night = Math.max(stats.night, g.stats.night)
  save()
}
function show(next) {
  mode = next
  clearInput()
  controls.clear()
  buttons.replaceChildren()
  resize()
  const prompts = {
    title: 'Milo on Guard! Play or learn how to guard the presents.',
    playing: 'Night ' + g?.stats.night + '. ' + g?.hint,
    win: 'Gifts saved! Choose a perk.',
    lose: 'Out of gifts.',
    pause: 'Game paused.',
    result: 'Run complete.',
    how: 'How to play.',
    closet: 'Milo’s scarves.',
    quit: 'End this run?',
  }
  live.textContent = prompts[next]
  if (next === 'playing') audio.scene(g.need)
  else if (next === 'title' || next === 'closet' || (next === 'how' && !fromPause)) audio.scene('title')
  else if (['pause', 'quit', 'how'].includes(next)) audio.scene('pause')
  else audio.scene('stop')
}
function event(name, n) {
  if (name === 'fish') {
    let count = stats.fish
    stats.fish += n
    save()
    prices.forEach((p, i) => {
      if (p > count && p <= stats.fish) {
        notice = scarves[i].name + ' scarf unlocked!'
        audio.sfx('unlock')
      }
    })
    return
  }
  if (name === 'win' || name === 'lose') {
    record()
    show(name)
  }
  audio.sfx(name)
}
function act(id) {
  audio.unlock()
  const basic = !['sound', 'dash', 'yarn', 'play', 'pet'].includes(id)
  if (basic) audio.sfx(id === 'back' || id === 'menu' ? 'back' : 'select')
  switch (id) {
    case 'full': {
      const root = document.documentElement
      const fn =
        document.fullscreenElement || document.webkitFullscreenElement
          ? () => (document.exitFullscreen || document.webkitExitFullscreen).call(document)
          : () => (root.requestFullscreen || root.webkitRequestFullscreen).call(root)
      Promise.resolve(fn()).catch(() => {})
      break
    }
    case 'sound':
      stats.muted = !stats.muted
      audio.mute(stats.muted)
      save()
      if (!stats.muted) audio.sfx('select')
      break
    case 'pet':
      petUntil = tick + 0.55
      audio.sfx('meow')
      break
    case 'play':
      notice = ''
      g = new Run(event)
      fromPause = false
      audio.sfx('start')
      show('playing')
      break
    case 'how':
      fromPause = mode === 'pause'
      show('how')
      break
    case 'backHelp':
    case 'back':
      show(fromPause ? 'pause' : 'title')
      break
    case 'closet':
      preview = stats.scarf
      fromPause = false
      show('closet')
      break
    case 'equip':
      if (stats.fish >= prices[preview]) {
        stats.scarf = preview
        save()
        audio.sfx('unlock')
        show('title')
      }
      break
    case 'dash':
    case 'yarn':
      if (mode === 'playing') g.action(id, input())
      break
    case 'pause':
      show('pause')
      break
    case 'resume':
      show('playing')
      break
    case 'home':
      show('quit')
      break
    case 'end':
      record()
      show('result')
      break
    case 'menu':
      fromPause = false
      show('title')
      break
    default:
      if (id.startsWith('scarf')) preview = +id.at(-1)
      if (id.startsWith('perk') && mode === 'win') {
        const perk = g.choices[+id.at(-1)]
        if (!perk) return
        notice = ''
        g.next(perk)
        record()
        audio.sfx('start')
        show('playing')
      }
  }
}
function control(id, x, y, bw, bh, opt) {
  touched.add(id)
  let el = controls.get(id)
  if (!el) {
    el = document.createElement('button')
    el.type = 'button'
    el.dataset.action = id
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return
      if (id !== active && !opt.clear && mode !== 'playing') audio.sfx('move')
      active = id
      keyboard = false
    })
    el.addEventListener('pointerleave', () => {
      if (active === id) active = ''
      if (pressed === id) pressed = ''
    })
    el.addEventListener('pointerdown', (e) => {
      keyboard = false
      audio.unlock()
      pressed = id
      if (id === 'dash' || id === 'yarn') {
        e.preventDefault()
        act(id)
      }
    })
    el.addEventListener('click', (e) => {
      if (!e.detail || !(id === 'dash' || id === 'yarn')) act(id)
      if (!keyboard) el.blur()
    })
    el.addEventListener('focus', () => {
      if (keyboard) active = id
    })
    el.addEventListener('blur', () => {
      if (active === id) active = ''
    })
    controls.set(id, el)
    buttons.append(el)
  }
  const aria = opt.aria || opt.txt || id
  if (el.getAttribute('aria-label') !== aria) el.setAttribute('aria-label', aria)
  const m = c.getTransform()
  const style =
    'left:' +
    (100 * (m.e + x * m.a)) / w +
    '%;top:' +
    (100 * (m.f + y * m.d)) / h +
    '%;width:' +
    (100 * bw * m.a) / w +
    '%;height:' +
    (100 * bh * m.d) / h +
    '%'
  if (el.bounds !== style) {
    el.style.cssText = style
    el.bounds = style
  }
  const hot = active === id || (keyboard && document.activeElement === el)
  if (!opt.clear) button(c, x, y, bw, bh, opt, hot, pressed === id)
  if (opt.clear && hot && keyboard) {
    const { star } = ink(c)
    star(x + bw / 2, y - 8, '#ffe073', 4)
  }
}
function input() {
  return {
    x: Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft')),
    y: Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp')),
  }
}
let last = performance.now(),
  carry = 0
function frame(now) {
  let dt = Math.min(0.09, (now - last) * 0.001)
  last = now
  tick += dt
  if (mode === 'playing') {
    carry += dt
    const dir = input()
    while (carry >= 1 / 90 && mode === 'playing') {
      g.step(1 / 90, dir)
      carry -= 1 / 90
    }
    if (mode === 'playing') audio.scene(g.need)
  } else carry = 0
  touched.clear()
  let anim = reduce ? 1.5 : tick + 1
  const { r, box } = ink(c)
  r(0, 0, w, h, '#211631')
  if (mode === 'playing') {
    backdrop(c, w, h)
    c.save()
    c.translate(dx, dy)
    if (portrait) {
      if (dy >= 254) logo(c, 115, -Math.round(dy / 2) - 117, anim)
      box(-4, -4, 488, 278, 4, '#140f25')
      box(-2, -2, 484, 274, 3, '#c88061')
    } else {
      box(-4, -42, 488, 316, 4, '#140f25')
      box(-2, -41, 484, 313, 3, '#865057')
    }
    stage(c, g, g.time)
    hud(c, g, control, portrait, stats.muted)
    c.restore()
  } else if (mode === 'title') {
    cover(
      c,
      w,
      h,
      anim,
      portrait,
      control,
      tick < petUntil,
      full ? !!(document.fullscreenElement || document.webkitFullscreenElement) : null,
    )
  } else {
    if (onBoard()) {
      backdrop(c, w, h)
      c.save()
      let scale = Math.max(1, Math.min(w / 300, h / 250))
      c.translate(Math.round(w / 2 - 240 * scale), Math.round(h / 2 - 135 * scale))
      c.scale(scale, scale)
      stage(c, g, g.time)
      c.restore()
    } else cover(c, w, h, anim, portrait, () => {}, false, null)
    r(0, 0, w, h, '#0e0920b8')
    c.save()
    c.translate(Math.floor(w / 2), Math.floor(h / 2) - 125)
    dialog(c, mode, anim, g, control, preview, notice, fromPause)
    c.restore()
  }
  for (let [id, el] of controls)
    if (!touched.has(id)) {
      el.remove()
      controls.delete(id)
    }
  requestAnimationFrame(frame)
}
function cycle(direction) {
  const opts = [...controls.keys()].filter((v) => v !== 'pet')
  if (!opts.length) return
  const index = opts.indexOf(active)
  const next = index < 0 ? 0 : (index + direction + opts.length) % opts.length
  controls.get(opts[next]).focus({ preventScroll: true })
  audio.sfx('move')
}
const directions = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD']
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const k = e.code
  keyboard = true
  if (k === 'Tab') return
  if (
    ![
      ...directions,
      'Space',
      'KeyE',
      'ShiftLeft',
      'ShiftRight',
      'KeyM',
      'KeyP',
      'Escape',
      'Enter',
      'Digit1',
      'Digit2',
      'Digit3',
    ].includes(k)
  )
    return
  e.preventDefault()
  if (!e.repeat) audio.unlock()
  if (mode === 'playing' && directions.includes(k)) {
    keys.add(k)
    return
  }
  if (e.repeat) return
  if (k === 'KeyM') {
    act('sound')
    return
  }
  if (mode === 'playing') {
    if (k === 'Space' || k.startsWith('Shift')) act('dash')
    if (k === 'KeyE') act('yarn')
    if (k === 'Escape' || k === 'KeyP') act('pause')
    return
  }
  if (k === 'Escape' || k === 'KeyP') {
    if (mode === 'pause') act('resume')
    else if (mode === 'quit') show('pause')
    else if (mode === 'how' || mode === 'closet') act('back')
    else if (mode === 'result' || mode === 'lose') act('menu')
    return
  }
  if (mode === 'win' && k.startsWith('Digit')) {
    act('perk' + (+k.at(-1) - 1))
    return
  }
  if (directions.includes(k)) {
    cycle(['ArrowUp', 'ArrowLeft', 'KeyA', 'KeyW'].includes(k) ? -1 : 1)
    return
  }
  if (k === 'Enter' || (k === 'Space' && mode !== 'win')) {
    const defaults = {
      title: 'play',
      pause: 'resume',
      how: fromPause ? 'backHelp' : 'play',
      lose: 'play',
      result: 'play',
      closet: 'back',
      win: 'perk0',
      quit: 'resume',
    }
    act(controls.has(active) ? active : defaults[mode])
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('pointerup', (e) => {
  pressed = ''
  if (boardTouch === e.pointerId) boardTouch = null
})
window.addEventListener('pointercancel', () => {
  pressed = ''
  boardTouch = null
})
function tap(e) {
  const bounds = canvas.getBoundingClientRect()
  let x = ((e.clientX - bounds.left) * w) / bounds.width - dx,
    y = ((e.clientY - bounds.top) * h) / bounds.height - dy
  // Leave the pixel art small, but give finger taps a target at least 44 CSS pixels wide.
  const reach = e.pointerType === 'touch' ? Math.max(14, (22 * w) / bounds.width) : 14
  if (x >= 0 && x <= 480 && y >= 0 && y <= 270) g.go({ x, y }, reach)
}
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'playing' || e.button !== 0) return
  e.preventDefault()
  audio.unlock()
  boardTouch = e.pointerId
  canvas.setPointerCapture(e.pointerId)
  tap(e)
})
canvas.addEventListener('pointermove', (e) => {
  if (boardTouch === e.pointerId && mode === 'playing') tap(e)
})
function blur() {
  clearInput()
  if (mode === 'playing') show('pause')
}
window.addEventListener('blur', blur)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blur()
})
window.addEventListener('resize', resize)
window.addEventListener('contextmenu', (e) => e.preventDefault())
requestAnimationFrame(frame)
