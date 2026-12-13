import { ink } from './pix.js'
import { label, icon, fish, panel } from './ui.js'
import { drawMilo, drawBandit, drawGift } from './sprites.js'
import { room, logo, yarn, headerArt } from './title.js'
import { scarves } from './milo.js'
import { stats, scarfColor } from './state.js'
import { scoreText, prices } from './game.js'
const gold = '#ffd663',
  paper = '#fff4d0',
  muted = '#daaec3',
  dark = '#160f29'
export function cover(c, w, h, t, portrait, control, pet, fs) {
  const { r, glow, ramp } = ink(c)
  const middle = Math.floor(w / 2),
    midY = Math.floor(h / 2)
  let x = middle - 240,
    y = midY - 135
  c.save()
  if (portrait) {
    x = middle - 340
    y = midY - 113
    c.translate(x, y)
    room(c, t, stats.scarf, pet)
    c.restore()
    c.save()
    const top = midY - 131
    headerArt(c, w, top + 13)
    ramp(0, top - 47, w, 60, ['#1d112e00', '#1d112edf', '#1d112efb'])
    ramp(0, top + 13, w, 20, ['#1d112efb', '#1d112e00'])
    logo(c, middle - 126, midY - 205, t)
    ramp(0, midY + 142, w, 107, ['#25133100', '#211631'])
    r(0, midY + 249, w, Math.max(0, h - midY - 249), '#211631')
  } else {
    if (y > 90) r(0, 0, w, y - 85, '#0f172b')
    c.translate(x, y)
    room(c, t, stats.scarf, pet)
    c.save()
    c.translate(11, 34)
    c.scale(0.9, 0.93)
    logo(c, 0, 0, t)
    c.restore()
  }
  c.restore()
  let cx = portrait ? middle : x + 126,
    py = portrait ? midY + 141 : y + 154
  control('play', cx - 74, py, 148, 43, { primary: true, glyph: 'play', scale: 2, txt: 'Play', size: 3, bold: 2 })
  control('how', cx - 74, py + 48, 148, 33, { glyph: 'book', txt: 'How to play', size: 1.5, bold: 1 })
  const credit = portrait ? Math.min(h - 15, py + 99) : y + 251
  icon(c, 'heart', cx - 66, credit + 4, '#24132f')
  icon(c, 'heart', cx - 66, credit + 3, '#ff6161')
  label(c, 'Game design by', cx - 55, credit, 1, paper, 'left')
  label(c, 'Emma', cx + 31, credit, 1, gold, 'left', 1)
  const bx = w - (fs === null ? 6 : 40),
    by = 10
  control('closet', bx - 68, by, 29, 28, { compact: true, glyph: 'shirt', aria: 'Milo’s scarves and records' })
  control('sound', bx - 34, by, 29, 28, {
    compact: true,
    glyph: stats.muted ? 'mute' : 'sound',
    aria: stats.muted ? 'Unmute' : 'Mute',
  })
  if (fs !== null)
    control('full', bx, by, 29, 28, {
      compact: true,
      glyph: fs ? 'small' : 'full',
      aria: fs ? 'Exit fullscreen' : 'Fullscreen',
    })
  control('pet', x + 277, y + 97, 119, 103, { clear: true, aria: 'Pet Milo' })
  if (pet) {
    let head = y + 48 - 12 * Math.sin(t * 9)
    icon(c, 'heart', x + 353, head, dark, 2)
    icon(c, 'heart', x + 353, head - 2, '#ff5c65', 2)
  }
}
export function dialog(c, mode, t, g, control, preview, notice, fromPause) {
  const { r, e, d, line, box, star } = ink(c)
  // The same compact space fits the upright layout.
  const heading = (text, y = 18) => label(c, text, 0, y, 2, gold, 'center', 1)
  function close() {
    control('back', 105, 10, 23, 23, { glyph: 'x', compact: true, aria: 'Close' })
  }
  if (mode === 'how') {
    panel(c, -139, 0, 278, 250)
    heading('How to play')
    close()
    label(c, 'Save at least one gift until dawn!', 0, 42, 1, paper)
    r(-115, 57, 230, 1, '#684565')
    let rows = [
      ['Move Milo', 'WASD, arrows or tap the floor.'],
      ['Bump the bandits', 'Tap to chase. Bump to save gifts!'],
      ['Dash', 'Press Space or tap the bolt.'],
      ['Trail a yarn trap', 'Press E or tap the paw, then run!'],
      ['Collect goldfish', 'Earn new scarves for Milo.'],
    ]
    rows.forEach(([a, b], i) => {
      const y = 68 + i * 29
      label(c, a, -82, y, 1, gold, 'left', 1)
      label(c, b, -82, y + 11, 1, paper, 'left')
      if (i === 0) drawMilo(c, -105, y + 20, 'right', t, true, scarfColor())
      if (i === 1) drawBandit(c, -105, y + 20, 'left', t, true, 0)
      if (i === 2) icon(c, 'speed', -105, y + 9, gold, 2)
      if (i === 3) {
        c.save()
        c.translate(-105, y + 9)
        c.scale(0.75, 0.75)
        yarn(c, 0, 0)
        c.restore()
      }
      if (i === 4) fish(c, -105, y + 9)
    })
    control(fromPause ? 'backHelp' : 'play', -63, 213, 126, 27, {
      txt: fromPause ? 'Got it' : 'Play',
      glyph: fromPause ? 'check' : 'play',
      size: 2,
      primary: true,
      bold: 1,
    })
  }
  if (mode === 'closet') {
    panel(c, -139, 0, 278, 250)
    heading("Milo's scarves")
    close()
    c.save()
    c.translate(0, 108)
    c.scale(2, 2)
    e(0, 0, 13, 3, dark)
    drawMilo(c, 0, 0, 'down', t, false, scarves[preview].colors[2])
    c.restore()
    fish(c, -107, 68)
    label(c, stats.fish, -90, 65, 1, gold, 'left', 1)
    label(c, 'Goldfish', -114, 80, 1, paper, 'left')
    icon(c, 'trophy', 72, 68, gold)
    label(c, 'Best', 87, 65, 1, gold, 'left')
    label(c, scoreText(stats.best), 92, 80, 1, paper, 'center', 1)
    if (stats.night) label(c, 'Night ' + stats.night, 92, 94, 1, paper)
    label(c, scarves[preview].name, 0, 117, 1, gold, 'center', 1)
    for (let i = 0; i < 6; i++) {
      let x = -110 + 38 * i,
        y = 134
      control('scarf' + i, x, y, 31, 31, {
        compact: true,
        on: preview === i,
        aria: scarves[i].name + ' scarf, ' + prices[i] + ' goldfish',
      })
      box(x + 7, y + 6, 17, 17, 3, dark)
      box(x + 8, y + 7, 15, 15, 2, scarves[i].colors[2])
      if (stats.fish < prices[i]) icon(c, 'lock', x + 16, y + 14, paper)
      else if (i === stats.scarf) icon(c, 'check', x + 16, y + 14, paper)
    }
    const need = prices[preview] - stats.fish
    const equipped = preview === stats.scarf
    label(
      c,
      need > 0
        ? need + ' more goldfish to unlock!'
        : equipped
          ? 'Milo is wearing this scarf.'
          : 'This scarf is unlocked!',
      0,
      176,
      1,
      paper,
    )
    label(c, 'Save all 3 gifts for 2 bonus fish.', 0, 192, 1, muted)
    control(need > 0 ? 'play' : equipped ? 'menu' : 'equip', -67, 211, 134, 29, {
      txt: need > 0 ? 'Play' : equipped ? 'Done' : 'Wear it',
      size: 2,
      bold: 1,
      primary: true,
    })
  }
  if (mode === 'pause') {
    panel(c, -114, 18, 228, 210)
    heading('Paused', 37)
    label(c, 'Night ' + g.stats.night + '   /   ' + g.left + ' gifts left', 0, 65, 1, paper)
    control('resume', -74, 86, 148, 38, { primary: true, glyph: 'play', txt: 'Resume', size: 2, bold: 1 })
    control('how', -74, 131, 148, 33, { glyph: 'book', txt: 'How to play', size: 1.5, bold: 1 })
    control('home', -74, 171, 148, 33, { glyph: 'back', txt: 'End run', size: 1.5, bold: 1 })
  }
  if (mode === 'quit') {
    panel(c, -120, 35, 240, 180)
    heading('End this run?', 58)
    label(c, 'Your fish and records will stay.', 0, 91, 1, paper)
    control('resume', -79, 113, 158, 34, { primary: true, txt: 'Keep playing', size: 1.5, bold: 1 })
    control('end', -79, 155, 158, 32, { glyph: 'back', txt: 'End run', size: 1.5, bold: 1 })
  }
  if (mode === 'win') {
    const n = g.stats.night
    panel(c, -139, 0, 278, 250)
    heading(n === 5 ? 'House saved!' : 'Night ' + n + ' clear!')
    label(c, g.left === 3 ? 'Perfect! +2 goldfish' : g.left + ' of 3 gifts saved', 0, 42, 1, paper, 'center', 1)
    label(c, '+' + g.bonus + ' bonus   /   ' + scoreText(g.stats.points) + ' pts', 0, 57, 1, gold)
    label(c, 'Pick a perk for night ' + (n + 1), 0, 77, 1, '#84ecce', 'center', 1)
    if (notice) label(c, notice, 0, -11, 1, paper, 'center', 1)
    g.choices.forEach(({ title, desc }, i) => {
      let y = 94 + i * 37
      control('perk' + i, -117, y, 234, 34, { compact: true, aria: title + ' — ' + desc + '. Start next night.' })
      box(-108, y + 7, 18, 18, 3, '#1d1635')
      label(c, i + 1, -99, y + 12, 1, gold, 'center', 1)
      label(c, title, -81, y + 6, 1, gold, 'left', 1)
      label(c, desc, -81, y + 18, 1, paper, 'left')
      icon(c, 'right', 102, y + 15, gold)
    })
    control('end', -67, 210, 134, 28, { txt: 'Finish run', glyph: 'trophy', size: 1, bold: 1 })
  }
  if (mode === 'lose' || mode === 'result') {
    panel(c, -134, 0, 268, 250)
    const n = g.stats.night
    heading(mode === 'lose' ? 'Out of gifts!' : 'Good work, Milo!')
    label(c, 'Night ' + n + '   /   ' + scoreText(g.stats.points) + ' points', 0, 43, 1, paper, 'center', 1)
    if (mode === 'lose') {
      for (let i = -1; i < 2; i++) {
        drawBandit(c, i * 37, 100, 'down', t + i, true, i + 1)
        drawGift(c, i * 37, 77, i + 1)
      }
    } else {
      drawMilo(c, 0, 100, 'down', t, false, scarfColor())
      icon(c, 'trophy', 0, 63, gold)
      star(-27, 81, gold, 2)
      star(27, 81, gold, 2)
    }
    label(
      c,
      g.stats.stops + ' caught   ' + g.stats.rescued + ' rescued   ' + g.stats.fish + ' fish',
      0,
      111,
      1,
      paper,
    )
    label(c, notice || 'Best score ' + scoreText(stats.best), 0, 129, 1, gold, 'center', 1)
    control('play', -83, 154, 166, 36, { primary: true, glyph: 'play', txt: 'Play again', size: 2, bold: 1 })
    control('menu', -83, 197, 166, 31, { txt: 'Main menu', glyph: 'back', size: 1.5, bold: 1 })
  }
}
