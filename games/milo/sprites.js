// Each character is drawn in small, independently animated layers.
// The walk cycle and accessories share the same ink and pixel grid.
const colors = {
  '#': '#211731', K: '#463043', J: '#644447', b: '#91573f', c: '#b5794d',
  M: '#db995c', v: '#acadc7', w: '#e6dfdd', W: '#fff6d9', '*': '#ffffff',
  e: '#b64960', p: '#fa8683', P: '#ffc29f', g: '#79883a', G: '#d8e851',
  a: '#ffc736', A: '#fff299', j: '#ba5429', n: '#ffce84',
  f: '#30304a', u: '#4c4965', t: '#686882', h: '#8a8ea7', i: '#c5c8d2',
}

// Each layer gets rasterized just once per palette, then reused across frames.
function sprite(art) {
  const rows = art.trim().split(/\s+/)
  const width = Math.max(...rows.map(row => row.length))
  const cache = new Map()
  return (ctx, x, y, palette = colors) => {
    if (!cache.has(palette)) {
      const tile = ctx.canvas.ownerDocument?.createElement('canvas')
        ?? new ctx.canvas.constructor(width, rows.length)
      tile.width = width
      tile.height = rows.length
      const brush = tile.getContext('2d')
      rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === '.') continue
          brush.fillStyle = palette[row[rx]]
          brush.fillRect(rx, ry, 1, 1)
        }
      })
      cache.set(palette, tile)
    }
    ctx.drawImage(cache.get(palette), x, y)
  }
}

const catFace = sprite(`
..##.............##..
.#bc##.........##cb#.
.#MPbc##.....##cbPc#.
.#MeeMcb#####bcMeeb#.
.#MeeMcbJcJbJbcMeeb#.
.#MeepcbJcJbJbbpeeb#.
.#cpPcccbWwbbbcPpeJ#.
.#bcbJbMWwwwMbJbbcb#.
.#JMcMWWWWWWWwMcMbJ#.
.#bc####WWWWW####bb#.
.#MW#*##WWWWW#*##cM#.
#WWWg###WWWWWg###WWw#
.#WW#GG#WpppW#GG#Ww#.
#WPPW##WWWeWWW##WPPw#
.#wWwWWW#W#W#WWWwWw#.
KK#wWWWWW#W#WWWWWw#KK
..KK#wwWWWWWWWww#KK..
.....###########.....
`)

const catProfile = sprite(`
...............##..
..##..........#cb#.
.#bc##.......#cPb#.
.#cPc########bPpb#.
.#cPcbcbJbJbJbPpb#.
.#bepMcbJcJbMbJbc#.
.#beepcbJcMbWMcJb#.
.#bpPcbbbcMWWwMbJ#.
.#bcbJbcbMWWWWwMc#.
.#JbbbcM####WWW###.
.#cbJbcW#*##WWW#*#.
#JbcbMWWg###WWW###.
.#bcMWWW#GG#WWWWpp#
#MWWWWWWW##WWWWWWe#
.#wwWWWPPWWWW#WW#W#
..K#wWWWWWWWWW##w#.
...K##wwwWWWWww##..
......#########....
`)

const catBack = sprite(`
..##.............##..
.#bc##.........##cb#.
.#nMbc##.....##cbMn#.
.#McccMc#####cMccMb#.
.#MbbcnMMJMJMcncbbJ#.
.#cbbccbJcJcJbcbbbJ#.
.#cbJbbbJcJcJbbbbJc#.
.#MJcccbJcJbJcccbJn#.
.#cJJbbbcJbJbbbbJJc#.
.#nJJKJbbJbJbJKJJbM#.
.#MccbbbJbcJbbbbcMn#.
#nMcMccbbJbbbcMMcMWw#
.#WnMMcbbJbbcMMnWWw#.
#WWwJJJbbJbbJJJwWWww#
.#WWWWMMbbbMMWWWWwv#.
..#wWWWWMcMWWWWWwv#..
...##wwWWWWWWwwv##...
.....###########.....
`)

const blink = sprite(`
WWWW
WWWW
W##W
#WW#
WWWW
`)
const catChest = sprite(`
..###########..
.#bJJbwvvwbKJ#.
.#bcWwwwwwwbJ#.
#bJWwWWWWWwwbK#
#bwWWWWWWWWwwJ#
#wwWWWWWWWWwvv#
.#wvwwwwwwwvv#.
.##vwwwwwwwvv#.
..##vv###vv##..
....##...##....
`)
const catRump = sprite(`
..###########..
.#wvvvwwwwvvv#.
.#WwwbcJcbbwJ#.
#WwwbcbbJbcbvJ#
#WwcbJbJJbJbvv#
#wwbJbbKJbbJvv#
.#wvwwwvvvvwv#.
.##vwwvvvvwvv#.
..##vv###vv##..
....##...##....
`)
const catSide = sprite(`
.....###########....
...##bJcbJcbbbJJ#...
..#cbbJJbJbJbJJwb##.
.#cbJbbbcJbbJbJwww#.
.#WbcbJcbJbbbJbwwW#.
#WWWbcbbbJbbJbwwWWw#
#WWWWWbJbbbJbwwWWWw#
#wwWWWWwbJbwWWWWWwv#
.#wwwwwwwwwwwwvvvv#.
..#wwWWwwwwwWWwvv#..
..##vvv#####vvvv##..
....###.....####....
`)
const paw = sprite(`
#WWv#
#WWw#
#Www#
.###.
`)
const farPaw = sprite(`
#wvv#
#wwv#
.###.
`)
const collar = sprite(`
.#############.
#lrrllrrrrrrrd#
#rrrdrrrrrldrr#
.#rdddrddddds#.
..###########..
`)
const bell = sprite(`
.##.
#Aa#
#aaj
.jj.
`)

const scarfEnds = [
  sprite(`
........####
###...##rrrd#
#rl###rlrrds#
#rrrlrrrdds#
.#drrdds###
#rrdss##
######
`),
  sprite(`
.#####...###
.#llrr###rrr#
#rrrrrrrlrdd#
.#ddddrrrds#
#rrs##sss##
####..###
`),
  sprite(`
.#####....##
#rrlrr##.#rr#
##rrrrrr#rrd#
#rdsddrrrds#
###.##ssds#
......####
`),
]
const catTail = sprite(`
.####....
#MbKK#...
#cK###...
#ncb#....
#McJ#....
#JKJ#....
#bcbb#...
.#bcJ#...
.#JKJJ#..
..#bbcb##
...#bbJJb
....###JJ
.......##
`)
const catTailCurl = sprite(`
..####....
.#MbKK#...
#McK##....
#ncJ#.....
#JKJ#.....
#ccbb#....
.#cbJ#....
.#JKJJ#...
..#bcb#...
...#Jbb###
....#KJbbb
.....####J
.........#
`)
const rearTail = sprite(`
.###.....
#McJ#....
#bKK#....
#ncb#....
#JKJJ#...
.#bcbb##.
..#bJJJb#
...#KKbb#
....###J#
.......#.
`)

const fabrics = new Map()
function fabric(hex) {
  if (!fabrics.has(hex)) {
    const rgb = parseInt(hex.slice(1), 16)
    const shade = (scale, to) => {
      const mix = shift => Math.round(((rgb >> shift) & 255) * scale + ((to >> shift) & 255) * (1 - scale))
      return `rgb(${mix(16)},${mix(8)},${mix(0)})`
    }
    fabrics.set(hex, { ...colors, r: hex, l: shade(.54, 0xfff7b5), d: shade(.65, 0x5d0e42), s: shade(.40, 0x250b38) })
  }
  return fabrics.get(hex)
}

export function drawMilo(ctx, x, y, dir, time = 0, moving = false, scarf = '#f5423d', asleep = false) {
  const dye = fabric(scarf)
  const side = dir === 'left' || dir === 'right'
  const rear = dir === 'up'
  const phase = time * (moving ? 17 : 3)
  const stride = moving ? Math.round(Math.sin(phase) * 2) : 0
  const bob = moving ? -Math.round(Math.abs(Math.sin(phase))) : Math.sin(time * 2.7) > .65 ? -1 : 0
  const flick = Math.round(Math.sin(phase * .65))
  const wave = Math.round(Math.sin(phase * .85)) + 1
  const eyesClosed = asleep || (time + .34) % 3.1 < .15
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (dir === 'left') ctx.scale(-1, 1)

  if (!rear) {
    const tail = flick === 1 ? catTailCurl : catTail
    tail(ctx, (side ? -16 : -14) - (flick === 1 ? 1 : 0), -16 + Math.max(0, -flick) + bob)
  }
  if (side) {
    farPaw(ctx, -7 - stride, -2 - (stride > 0 ? 1 : 0))
    farPaw(ctx,  1 + stride, -2 - (stride < 0 ? 1 : 0))
    catSide(ctx, -11, -12 + bob)
    paw(ctx, -10 + stride, -3 - (stride < 0 ? 1 : 0))
    paw(ctx,   4 - stride, -3 - (stride > 0 ? 1 : 0))
    catProfile(ctx, -6, -25 + bob)
    if (eyesClosed) {
      blink(ctx, 2, -16 + bob)
      ctx.fillStyle = colors.W
      ctx.fillRect(9, -16 + bob, 2, 3)
      ctx.fillStyle = colors['#']
      ctx.fillRect(9, -14 + bob, 2, 1)
    }
    scarfEnds[wave](ctx, -12, -10 + bob - Math.floor(wave / 2), dye)
    collar(ctx, -4, -9 + bob, dye)
    bell(ctx, 5, -6 + bob)
  } else {
    const backSteps = Math.sign(stride)
    farPaw(ctx, -7, -3 - backSteps)
    farPaw(ctx, 3, -3 + backSteps)
    const body = rear ? catRump : catChest
    body(ctx, -7, -10 + bob)
    paw(ctx, -6, -3 - Math.max(0, -stride))
    paw(ctx, 2, -3 - Math.max(0, stride))
    const head = rear ? catBack : catFace
    head(ctx, -10, -25 + bob)
    if (eyesClosed && !rear) {
      blink(ctx, -6, -16 + bob)
      blink(ctx, 2, -16 + bob)
    }
    ctx.save()
    ctx.scale(-1, 1)
    scarfEnds[wave](ctx, -14, -9 + bob - Math.floor(wave / 2), dye)
    ctx.restore()
    collar(ctx, -7, -9 + bob, dye)
    if (rear) rearTail(ctx, -8 + flick, -11 + bob)
    else bell(ctx, -2, -6 + bob)
  }
  ctx.restore()
}

// The burglars share a coat and striped shirt, but each has a signature hat.
const mask = sprite(`
..###...........###..
.#iwh###########hwi#.
#iKffthhtttttthtffKi#
#iKKKttuuuuuuuttKKKi#
#huhhhhttiitthhhhuth#
.#hwwwwhhwiwhhwwwwh#.
.#hf###fhwiwhf###fh#.
#uf#WW##fhihf##WW#fu#
#tf#W##W#tht#W##W#ft#
#ff#i##WfwwwfW##i#ff#
.#fff##fw###wf##fff#.
#htufffwWh##Wwfffuth#
.#ihuutwWW#WW#tuuhv#.
..#iwwwWWWW##Wwwwi#..
...###iwWWWWWWvi##...
......#########......
`)
const maskProfile = sprite(`
..###.........###..
.#iwh#########hwh#.
#iKKfthtttttttt#i#.
#iK#Ktttuuuuuutth#.
#huthhhhhttithhhhu#
.#iwwwhhhwwiwhwwwh#
.#hff####fwiwh###f#
#uhf###WW##ih#WW###
#thf##W##WfhufW##W#
#fuf##i##Wfwwvi##i#
.#thfff##fwWWW###f#
#ihhuffffwWWWh###W#
.#ihhuuwww#WWW#WW#.
..#iwwwWWWW###WW#..
...###iwWWWWWvi#...
......#########....
`)
const banditBack = sprite(`
..###...........###..
.#iwh###########hwi#.
#iwitthhtttttthttiwv#
#iihtttuuuuuuuttthiv#
#huthhhhttttthhhhtuh#
.#ihhhttthhhhttthhi#.
.#hhhttthhhhhtttthh#.
#uhhttthhhhhttthhhtu#
#thttthhtthhhtthhutt#
#fuhtthhthhhttthhtuf#
.#fuutthhhttttthuuf#.
#htufuutthtttuuuutth#
.#ihuuuuttuuttuuhhv#.
..#iuhhhuuuuuuhhhi#..
...###ihhuuuuhti##...
......#########......
`)
const hats = [
  sprite(`
.....######....
...##llrrrr##..
..#llrrlrrrdd#.
.#rlrrlrrrdrdd#
.##############
#llrlrrlrrdrdd#
#rrdrrdrrdrdds#
.#############.
`),
  sprite(`
...######......
..#llrlrr###...
.#llrrlrrrdd##.
#lrllrrrrrdrdd#
#r#############
#llrllWWWWllrd#
#rdrrdwwwwrdds#
.#############.
`),
  sprite(`
......#####....
.....#llrrd##..
...##llrrrdd#..
..#lrlllrrdrd#.
.##############
#llrlrAaArrldd#
#rrdrrdadrrdds#
.#############.
`),
]
const banditChest = sprite(`
...#########...
..#hhhhhhttu#..
.#t###ff###fu#.
#utiWWWWWWWiut#
#tuffffffffftu#
#fiWWWWWWWWiuf#
.#ufffffffffu#.
..#iWWWWWWWi#..
..##fffffff##..
...#########...
`)
const banditSide = sprite(`
....########...
...#hhhhttuu#..
..#ffffffffff#.
..#iWWhhhhWWwi#
.#fffuufffffff#
.#iWWhhhhiWWwi#
.#fuffffffffuf#
..#hwwwwwWWwi#.
..##ffffffff#..
....########...
`)
const glove = sprite(`
.##.
#tu#
#fu#
#uf#
.##.
`)
const boot = sprite(`
.###..
#fuu#.
#uuff#
.####.
`)
const banditTail = sprite(`
..####.......
.#uutf##.....
#hhtf##f#....
#ttu###ft#...
#tuff#fiih#..
#fufffiihhu#.
.#ffiihhtuf#.
..#hhhhtufff#
...#ttu####u#
....##fffuthu
......###uthu
.........####
`)
const banditTailDown = sprite(`
.####........
#utuf##......
#htufff##....
#tu###fih##..
#tufffhiihf#.
.#fffhiihuff#
..#hhttufffut
...#utfufffht
....##fffuthu
......#######
`)

const banditHats = ['#ff455b', '#20cebf', '#a569f5'].map(fabric)
const dazedEye = sprite(`
fffff
fAfAf
ffAff
fAfAf
fffff
`)

export function drawBandit(ctx, x, y, dir, time = 0, moving = false, type = 0, stunned = false) {
  const hat = hats[type]
  const dye = banditHats[type]
  if (stunned) {
    dir = 'down'
    moving = false
  }
  const side = dir === 'left' || dir === 'right'
  const rear = dir === 'up'
  const phase = time * (moving ? 14 : 3)
  const step = moving ? Math.round(Math.sin(phase) * 2) : 0
  const bob = stunned ? 1 + Math.round(Math.sin(time * 11)) : moving ? -Math.round(Math.abs(Math.sin(phase))) : 0
  const tilting = Math.sin(phase * .7) > .2
  const tail = tilting ? banditTail : banditTailDown
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (dir === 'left') ctx.scale(-1, 1)
  if (!rear) tail(ctx, side ? -16 : -15, (tilting ? -15 : -13) + bob)
  if (side) {
    boot(ctx, -5 - step, -3 - Math.max(0, -step))
    boot(ctx,  0 + step, -3 - Math.max(0, step))
    banditSide(ctx, -8, -11 + bob)
    glove(ctx, -5 - step, -8 + bob)
    maskProfile(ctx, -8, -23 + bob)
    hat(ctx, -5, -26 + bob, dye)
  } else {
    boot(ctx, -6, -3 - Math.max(0, -step))
    boot(ctx,  1, -3 - Math.max(0,  step))
    banditChest(ctx, -7, -11 + bob)
    glove(ctx, -8, -7 + bob - Math.max(0, step))
    glove(ctx,  5, -7 + bob - Math.max(0, -step))
    const head = rear ? banditBack : mask
    head(ctx, -10, -23 + bob)
    hat(ctx, -7, -26 + bob, dye)
    if (rear) tail(ctx, -10, tilting ? -13 : -11)
    if (stunned) {
      dazedEye(ctx, -7, -17 + bob)
      dazedEye(ctx, 3, -17 + bob)
    }
  }
  ctx.restore()
}

const wrapping = sprite(`
...####...####...
..#AAaa###aAAa#..
..#a##aAAaj##a#..
..#jaajAAajajj#..
.#llaaAAaaajlld#.
#rrllaAaaajjlrrd#
#llllllAAallllld#
#rrrdrrAaarrddrd#
#dddrrrAaardddds#
.######aaj######.
.#rlrrrAaaarrdd#.
.#rrlrrAaalrrdd#.
.#rrrrrAaarrrdd#.
.#rlrrrAaarlrdd#.
.#rrrrrAaarrrdd#.
.#dddddajjdddds#.
..#############..
`)
const papers = ['#ff4246', '#23cfc2', '#a55eff'].map(fabric)

export function drawGift(ctx, x, y, type = 0) {
  wrapping(ctx, Math.round(x) - 8, Math.round(y) - 16, papers[type])
}
