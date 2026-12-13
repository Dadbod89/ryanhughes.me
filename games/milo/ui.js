import { ink } from './pix.js'
import { write, width } from './font.js'
const night = '#130f29',
  paper = '#fff3cf',
  honey = '#ffce55'
const icons = {
  play: ['##......', '####....', '######..', '########', '######..', '####....', '##......'],
  book: [
    '.#####...#####.',
    '##....###....##',
    '#......#......#',
    '#.###..#..###.#',
    '#......#......#',
    '#.###..#..###.#',
    '#......#......#',
    '#.###..#..###.#',
    '#......#......#',
    '######.#.######',
    '.....#####.....',
  ],
  heart: [
    '.###..###.',
    '##########',
    '##########',
    '##########',
    '.########.',
    '..######..',
    '...####...',
    '....##....',
  ],
  sound: [
    '.....#......',
    '....##...#..',
    '...###....#.',
    '######.#...#',
    '######..#..#',
    '######..#..#',
    '######.#...#',
    '...###....#.',
    '....##...#..',
    '.....#......',
  ],
  mute: [
    '.....#......',
    '....##......',
    '...###.#...#',
    '######..#.#.',
    '######...#..',
    '######..#.#.',
    '######.#...#',
    '...###......',
    '....##......',
    '.....#......',
  ],
  full: [
    '####...####',
    '####...####',
    '##.......##',
    '##.......##',
    '...........',
    '...........',
    '...........',
    '##.......##',
    '##.......##',
    '####...####',
    '####...####',
  ],
  small: [
    '..##...##..',
    '..##...##..',
    '####...####',
    '####...####',
    '...........',
    '...........',
    '...........',
    '####...####',
    '####...####',
    '..##...##..',
    '..##...##..',
  ],
  shirt: [
    '...##...##...',
    '..###...###..',
    '.###.###.###.',
    '####.....####',
    '####.....####',
    '..##.....##..',
    '..##.....##..',
    '..##.....##..',
    '..##.....##..',
    '..##.....##..',
    '..#########..',
  ],
  pause: [
    '###..###',
    '###..###',
    '###..###',
    '###..###',
    '###..###',
    '###..###',
    '###..###',
    '###..###',
    '###..###',
  ],
  back: [
    '....##....',
    '...##.....',
    '..##......',
    '.#########',
    '##########',
    '.#########',
    '..##......',
    '...##.....',
    '....##....',
  ],
  lock: [
    '..#####..',
    '.##...##.',
    '.##...##.',
    '.##...##.',
    '#########',
    '####.####',
    '###...###',
    '####.####',
    '####.####',
    '#########',
  ],
  check: [
    '.........##',
    '........###',
    '.......###.',
    '......###..',
    '##...###...',
    '###.###....',
    '.#####.....',
    '..###......',
  ],
  x: [
    '##......##',
    '###....###',
    '.###..###.',
    '..######..',
    '...####...',
    '...####...',
    '..######..',
    '.###..###.',
    '###....###',
    '##......##',
  ],
  speed: [
    '.........##',
    '.......###.',
    '.....####..',
    '...#####...',
    '.#########.',
    '....####...',
    '...###.....',
    '..##.......',
    '.##........',
  ],
  trophy: [
    '..#######..',
    '###########',
    '#.#######.#',
    '##.#####.##',
    '.#########.',
    '....###....',
    '.....#.....',
    '.....#.....',
    '...#####...',
    '..#######..',
  ],
  paw: [
    '...##.##...',
    '...##.##...',
    '.#.......#.',
    '##..###..##',
    '##.#####.##',
    '..#######..',
    '.#########.',
    '.#########.',
    '..##...##..',
  ],
  left: ['...##', '..###', '.###.', '###..', '.###.', '..###', '...##'],
  right: ['##...', '###..', '.###.', '..###', '.###.', '###..', '##...'],
}
export function icon(c, name, x, y, col = paper, scale = 1) {
  const { d } = ink(c),
    pic = icons[name]
  x = Math.round(x - (pic[0].length * scale) / 2)
  y = Math.round(y - (pic.length * scale) / 2)
  pic.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] === '#') d(x + i * scale, y + j * scale, col, scale)
  })
}
export function fish(c, x, y) {
  const { p, d, r, e } = ink(c)
  p(night, [
    x - 8,
    y - 5,
    x - 3,
    y - 2,
    x + 1,
    y - 5,
    x + 6,
    y - 4,
    x + 9,
    y,
    x + 6,
    y + 4,
    x + 1,
    y + 5,
    x - 3,
    y + 2,
    x - 8,
    y + 5,
  ])
  p('#ec8428', [
    x - 7,
    y - 3,
    x - 3,
    y - 1,
    x + 1,
    y - 4,
    x + 5,
    y - 3,
    x + 7,
    y,
    x + 5,
    y + 3,
    x + 1,
    y + 4,
    x - 3,
    y + 1,
    x - 7,
    y + 3,
  ])
  e(x + 2, y - 1, 4, 2, honey)
  r(x - 6, y - 1, 5, 2, honey)
  r(x, y - 3, 4, 1, '#fff2a6')
  d(x + 4, y - 1, night, 2)
}
export function label(c, txt, x, y, size = 1, col = paper, align = 'center', bold = 0, space = 1) {
  write(c, txt, x, y + Math.ceil(size), size, '#200e29', align, bold, space)
  write(c, txt, x, y, size, col, align, bold, space)
}
export function panel(c, x, y, w, h) {
  const { box, r, d } = ink(c)
  box(x, y + 2, w, h, 9, night)
  box(x, y, w, h, 9, night)
  box(x + 2, y + 2, w - 4, h - 6, 8, '#ac5b57')
  box(x + 2, y + 2, w - 4, h - 9, 8, '#ffcb6e')
  box(x + 4, y + 4, w - 8, h - 12, 7, '#65314c')
  box(x + 5, y + 6, w - 10, h - 14, 6, '#282042')
  r(x + 12, y + 2, w - 24, 1, paper)
  r(x + 12, y + h - 9, w - 24, 1, '#88526a')
  for (let i of [x + 9, x + w - 10]) for (let j of [y + 10, y + h - 14]) d(i, j, '#a87675', 2)
}
export function button(c, x, y, w, h, opt, hot, down) {
  const { box, r, d, line } = ink(c)
  const {
    primary = false,
    txt = '',
    glyph,
    scale = 1,
    bold = 0,
    size = 1,
    compact = false,
    on = false,
    locked = false,
  } = opt
  const color = primary ? '#411c30' : locked ? '#b5a6c0' : paper
  const depth = compact ? 2 : 4
  const cut = compact ? 4 : 7
  y -= hot && !down ? 1 : 0
  const inset = down ? depth - 1 : 0
  box(x, y + 2, w, h - 1, cut, '#120b22ae')
  box(x, y + inset, w, h - inset, cut, night)
  const edge = primary ? '#bc4d23' : compact ? '#362748' : '#2d2155'
  const face = primary
    ? hot
      ? '#ffe46a'
      : '#ffd04a'
    : hot
      ? '#5c5898'
      : on
        ? '#21696d'
        : compact
          ? '#342a51'
          : '#454277'
  const rim = hot || on ? '#fff8ce' : primary ? '#fff0a5' : compact ? '#a48bb2' : '#9484c0'
  box(x + 2, y + 2 + inset, w - 4, h - 4 - inset, cut - 1, edge)
  box(x + 2, y + 2 + inset, w - 4, h - 4 - depth, cut - 1, rim)
  box(x + 3, y + 3 + inset, w - 6, h - 6 - depth, cut - 2, primary ? '#f99a27' : compact ? '#241d3e' : '#65548e')
  box(x + 4, y + 4 + inset, w - 8, h - depth - (compact ? 8 : 10), cut - 3, face)
  if (!compact) {
    r(x + 7, y + 3 + inset, w - 14, 2, primary ? '#fff594' : '#aaa5d6')
    d(x + 5, y + 5 + inset, primary ? paper : '#c9c0de', 2)
    r(x + 7, y + h - depth - 5 + inset, w - 14, 1, primary ? '#fcaf26' : '#4d3c70')
  }
  let cx = Math.round(x + w / 2),
    cy = Math.round(y + (h - depth) / 2) + inset
  let a = glyph && txt ? icons[glyph][0].length * scale + Math.max(6, 4 * size) : 0
  if (glyph) {
    let gx = cx - (txt ? (width(txt, size, bold) + Math.max(6, 4 * size)) / 2 : 0)
    if (!compact) icon(c, glyph, gx, cy + 1, primary ? '#ffea7b' : '#241a39', scale)
    icon(c, glyph, gx, cy, color, scale)
  }
  if (txt) {
    write(
      c,
      txt,
      cx + a / 2,
      cy - size * 3.5 + (primary ? 1 : 2),
      size,
      primary ? '#ffef89' : '#291a41',
      'center',
      bold,
    )
    write(c, txt, cx + a / 2, cy - size * 3.5, size, color, 'center', bold)
  }
  if (hot && !compact) {
    icon(c, 'right', x - 7, cy, honey)
    icon(c, 'left', x + w + 7, cy, honey)
  }
}
