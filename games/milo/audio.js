// Milo's music box. Each bar has a chord and eight swung eighth-note slots.
// The little A–D–C#–A figure returns in a minor key when the bandits arrive.
const chords = {
  D:  [38, 54, 57, 61], Bm: [35, 54, 57, 62], Em: [40, 55, 59, 62],
  A:  [33, 52, 55, 61], G:  [31, 54, 59, 62], F:  [41, 52, 57, 60],
  Dm: [38, 53, 57, 60], Gm: [31, 53, 58, 62], Bb: [34, 53, 57, 62],
  B7: [35, 51, 57, 63], E7: [40, 56, 59, 62], E0: [40, 55, 58, 62],
}
const snow = [
  ['D',  69, 0, 74, 0, 73,69,66, 0],
  ['Bm', 71, 0,  0,69,66, 0,62, 0],
  ['Em', 64,67, 71, 0,74, 0,76, 0],
  ['A',  73, 0,  0,69, 0, 0,67, 0],
  ['D',  66,69, 74, 0,73,69,66, 0],
  ['B7', 75, 0, 78, 0,75, 0,71, 0],
  ['Em', 67, 0,  0,66,64, 0,67, 0],
  ['A',  69, 0, 73, 0, 0, 0, 0, 0],
  ['G',  71, 0, 74, 0,78, 0, 0,76],
  ['Gm', 77, 0,  0,74,70, 0,67, 0],
  ['D',  69, 0, 74, 0,73,69,66, 0],
  ['Bm', 62, 0,  0,66,71, 0, 0,69],
  ['Em', 67, 0, 71,74,76, 0,74, 0],
  ['A',  73,69,  0,67,64, 0,61, 0],
  ['D',  62, 0,  0, 0,66,69,74, 0],
  ['D',   0, 0,  0, 0, 0, 0, 0, 0],
]
const sneak = [
  ['Dm',  0,69, 74, 0,72,69,65, 0],
  ['Dm',  0, 0, 62, 0,65, 0, 0,64],
  ['Gm',  0,67, 70, 0,74, 0, 0,70],
  ['A',  69, 0,  0,64,61, 0, 0, 0],
  ['Dm',  0,69, 74, 0,72,69,65, 0],
  ['F',  64,65, 69, 0, 0,72, 0,69],
  ['E0',  0, 0, 67, 0, 0,70,64, 0],
  ['A',  61, 0,  0, 0, 0, 0,64,65],
  ['Bb',  0,65, 70, 0,69,65, 0, 0],
  ['Gm',  0,67, 70, 0,74, 0, 0, 0],
  ['Dm',  0, 0, 69, 0, 0,67,65, 0],
  ['Dm', 64,65, 62, 0, 0, 0, 0, 0],
  ['E7',  0,68, 71, 0,74, 0, 0,71],
  ['A',  73, 0,  0,69, 0,67,64, 0],
  ['Dm', 62, 0,  0, 0,69, 0,74, 0],
  ['A',   0, 0,  0, 0, 0, 0,61, 0],
]
const hurry = [
  ['Dm', 74,69,65,69, 0,69,72,69],
  ['Gm', 70,67, 0,67,74, 0, 0,70],
  ['E0',  0,70,67,64, 0,67,70, 0],
  ['A',  69, 0, 0, 0,61,64,67,69],
  ['Dm', 77,74, 0,69,72, 0,69, 0],
  ['Bb', 70, 0,74, 0,77, 0, 0, 0],
  ['E0', 76,74,70, 0,76,74,70, 0],
  ['A',  73, 0, 0,69, 0, 0, 0, 0],
]
const songs = {
  title: { bars: snow,  tempo: 98,  swing: .11 },
  play:  { bars: sneak, tempo: 128, swing: .20 },
  danger:{ bars: hurry, tempo: 164, swing: .08 },
}

let ctx, master, stage, effects, noise, waves, music, timer
let scene = 'title', song = scene, muted = false, step = 0, nextTime = 0
const hz = n => 440 * 2 ** ((n - 69) / 12)

function gain(out, volume) {
  const node = ctx.createGain()
  node.gain.value = volume
  node.connect(out)
  return node
}

// Two soft reflections give the pizzicato notes a room without a feedback loop.
function room(out) {
  const dry = gain(out, 1)
  if (!ctx.createStereoPanner) return dry
  const walls = ctx.createBiquadFilter()
  walls.type = 'lowpass'
  walls.frequency.value = 3200
  dry.connect(walls)
  for (const [time, side] of [[.061, -.72], [.094, .72]]) {
    const delay = ctx.createDelay(.1)
    const pan = ctx.createStereoPanner()
    delay.delayTime.value = time
    pan.pan.value = side
    walls.connect(delay)
    delay.connect(pan)
    pan.connect(gain(out, .118))
  }
  return dry
}

function init() {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!Audio) return
  ctx = new Audio()
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -13
  limiter.ratio.value = 5
  limiter.knee.value = 9
  limiter.connect(ctx.destination)
  master = gain(limiter, 0)
  stage = room(master)
  effects = gain(stage, .85)
  const wave = (...harmonics) =>
    ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics]))
  waves = {
    bass: wave(1, .55, .23, .08, .09),
    pluck: wave(1, .18, .34, .09, .14, .01, .05),
    bell: wave(1, .10, .01, .27, .08, 0, .03),
    reed: wave(1, .06, .24, 0, .06),
  }
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .45), ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  ctx.onstatechange = update
  document.addEventListener('visibilitychange', update)
}

// All voices, including drum noise, get a short attack and a click-free release.
// A frequency array traces a glissando through equally spaced control points.
function note(out, t, instrument, pitch, length, volume, attack = .004) {
  const env = gain(out, 0)
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(volume, t + attack)
  env.gain.exponentialRampToValueAtTime(volume * .32, t + attack + .24 * (length - attack))
  env.gain.exponentialRampToValueAtTime(.0001, t + length)
  let source, frequency
  if (instrument === 'noise') {
    source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = .85
    source.connect(filter)
    filter.connect(env)
    frequency = filter.frequency
  } else {
    source = ctx.createOscillator()
    if (waves[instrument]) source.setPeriodicWave(waves[instrument])
    else source.type = instrument
    source.connect(env)
    frequency = source.frequency
  }
  if (Array.isArray(pitch)) {
    const interval = length / (pitch.length - 1)
    frequency.setValueAtTime(pitch[0], t)
    for (let i = 1; i < pitch.length; i++)
      frequency.exponentialRampToValueAtTime(pitch[i], t + i * interval)
  } else frequency.setValueAtTime(pitch, t)
  source.start(t)
  source.stop(t + length + .005)
}

function score(t, i) {
  const { bars, tempo } = songs[song]
  const calm = song === 'title', fast = song === 'danger'
  const bar = Math.floor(i / 8) % bars.length
  const j = i % 8, repeat = Math.floor(i / (8 * bars.length)) % 2
  const [chord, ...melody] = bars[bar]
  const [root, ...keys] = chords[chord]
  const beat = 60 / tempo
  const lead = melody[j]
  if (lead) {
    const length = beat * (melody[j + 1] ? .76 : 1.55)
    const voice = calm ? 'bell' : (bar >= 8 || repeat ? 'reed' : 'pluck')
    note(music, t, voice, hz(lead), length, calm ? .077 : .087)
    if ((bar + repeat) % 4 === 0 && j % 2 === 0)
      note(music, t + .012, 'sine', hz(lead + 12), length * .6, .018)
  }

  if (calm) {
    if (j === 0 || j === 4) {
      note(music, t, 'bass', hz(root + (j ? 7 : 0)), beat * 2.8, .10, .013)
      for (const n of keys) note(music, t, 'sine', hz(n), beat * 3.6, .024, .2)
    }
    const arpeggio = [0, 1, 2, 1, 0, 2, 1, 2]
    note(music, t, 'triangle', hz(keys[arpeggio[j]]), beat, .044)
    if (j % 4 === 2) {
      note(music, t, 'noise', 6700, .15, .023, .014)
      note(music, t + .014, 'sine', 2881, .20, .006)
      note(music, t + .020, 'sine', 3523, .16, .005)
    }
    if (!lead && (bar % 4 === 3 || repeat) && j % 2)
      note(music, t, 'bell', hz(keys[arpeggio[j]] + 24), beat * 1.3, .019)
    return
  }

  // Pizzicato bass approaches the next chord by a semitone on the pickup.
  if (j === 0 || j === 4 || j === 7 || (fast && j % 2 === 0)) {
    const nextRoot = chords[bars[(bar + 1) % bars.length][0]][0]
    const n = j === 7 ? nextRoot - 1 : j === 4 ? root + 7 : root
    note(music, t, 'bass', hz(n), beat * (j === 7 ? .65 : 1.45), .14)
    note(music, t, 'pluck', hz(n + 12), beat * .49, .059)
  }
  if (j === 2 || j === 5 || (j === 7 && bar % 2))
    for (const n of keys) note(music, t, 'reed', hz(n), beat * .56, .039)
  if (j % 4 === 0 || (fast && j === 3))
    note(music, t, 'sine', [155, 57, 45, 44], .21, .125)
  if (j % 4 === 2) {
    note(music, t, 'noise', [2300, 920], .17, .07)
    note(music, t, 'triangle', [370, 181], .094, .043)
  }
  if (j % 2 || fast) note(music, t, 'noise', 7000, .079, j % 2 ? .025 : .013)
  if (j === 6 && (bar + repeat) % 2 === 1)
    note(music, t, 'bell', hz(keys[2] + 24), .42, .029)
}

function schedule() {
  const { tempo, swing } = songs[song]
  const now = ctx.currentTime
  if (nextTime < now) nextTime = now + .01
  while (nextTime < now + .185) {
    score(nextTime, step)
    nextTime += 30 / tempo * (step % 2 ? 1 - swing : 1 + swing)
    step++
  }
}

function update() {
  if (!ctx) return
  const audible = !muted && !document.hidden
  const play = audible && ctx.state === 'running' && songs[scene]
  const t = ctx.currentTime
  master.gain.setTargetAtTime(audible ? .88 : 0, t, .015)
  if (music && (!play || song !== scene)) {
    clearInterval(timer)
    music.gain.cancelScheduledValues(t)
    music.gain.setTargetAtTime(0, t, .025)
    music = null
  }
  if (play && !music) {
    if (song !== scene) step = 0
    song = scene
    music = gain(stage, 0)
    music.gain.setTargetAtTime(.70, t, .03)
    nextTime = t + .018
    schedule()
    timer = setInterval(schedule, 60)
  }
}

function sfx(name) {
  if (!ctx || muted || document.hidden) return
  const t = ctx.currentTime + .005
  const play = (voice, freq, dur, vol, offset = 0, attack) =>
    note(effects, t + offset, voice, freq, dur, vol, attack)
  const chime = (notes, spacing, volume = .13, voice = 'bell') =>
    notes.forEach((midi, i) => play(voice, hz(midi), i === notes.length - 1 ? .61 : .25, volume, spacing * i))
  switch (name) {
    case 'move': play('triangle', [622, 784], .095, .07); break
    case 'select': chime([74, 81], .066, .096); break
    case 'back': play('reed', [587, 392, 392], .17, .12); break
    case 'start': chime([62, 69, 74, 78, 81], .073, .128, 'pluck'); break
    case 'dash':
      play('noise', [700, 3100, 570], .28, .22, 0, .04)
      play('triangle', [160, 680, 780], .16, .085)
      break
    case 'meow': {
      const pitch = [420, 684, 721, 654, 575, 530, 400, 365]
      const mouth = ctx.createBiquadFilter()
      mouth.type = 'bandpass'
      mouth.frequency.setValueAtTime(1450, t)
      mouth.frequency.exponentialRampToValueAtTime(650, t + .34)
      mouth.Q.value = 2
      mouth.connect(effects)
      note(mouth, t, 'sawtooth', pitch, .53, .28, .103)
      play('sine', pitch, .53, .108, 0, .107)
      break
    }
    case 'trap':
      play('pluck', [612, 212, 270], .26, .13)
      play('sine', [225, 125], .16, .19, .10)
      break
    case 'snare':
      play('noise', [2350, 420], .17, .23)
      play('sine', [330, 83, 65], .29, .26)
      play('reed', [710, 440, 850, 320], .34, .12, .045)
      break
    case 'pickup': chime([81, 86], .052, .11); break
    case 'stolen':
      play('reed', [698, 554, 554], .24, .17)
      play('reed', [698, 494, 494], .35, .17, .165)
      break
    case 'save': chime([74, 78, 81, 86], .062); break
    case 'hit':
      play('noise', [2710, 530], .27, .24)
      play('pluck', [310, 156, 116, 85], .44, .20)
      break
    case 'win':
      chime([62, 66, 69, 74, 69, 74, 78, 81], .108, .14, 'pluck')
      chime([74, 78, 81, 86], .25, .093)
      break
    case 'lose':
      chime([69, 65, 64, 62], .205, .134, 'reed')
      play('bass', [147, 147, 98], .79, .136, .62)
      break
    case 'unlock': chime([74, 81, 83, 86, 90], .085, .118); break
    case 'tick': play('pluck', 990, .074, .081); break
  }
}

export const audio = {
  unlock() {
    if (!ctx) {
      try { init() } catch {
        ctx?.close()
        ctx = null
        return
      }
      update()
    }
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed')
      ctx.resume().catch(() => {})
  },
  mute(value) {
    muted = !!value
    update()
  },
  scene(name) {
    if (name === scene) return
    scene = name
    if (name === 'stop') step = 0
    update()
  },
  sfx,
}
