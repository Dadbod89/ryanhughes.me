// LIGHTS OUT • The station's hum, score and effects are synthesized on demand.
(() => {
  'use strict';
  let ctx, output, mix, hiss, room, bed, timer, last;
  let level = .72, current = 'silent';
  const cooldown = { hover: .065, type: .044, scare: .75, alarm: .34, heartbeat: .31 };
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const note = n => 440 * 2 ** ((n - 69) / 12);
  const gain = (value, dest) => {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(dest);
    return g;
  };

  function volume(value) {
    if (Number.isFinite(value)) level = Math.min(1, Math.max(0, value));
    if (!output) return;
    const t = ctx.currentTime;
    const v = output.gain;
    v.cancelScheduledValues(t);
    v.setValueAtTime(v.value, t);
    v.linearRampToValueAtTime(document.hidden ? 0 : level, t + .024);
  }

  function init() {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    if (!ctx || ctx.state === 'closed') {
      try { ctx = new Engine(); } catch { return; }
      last = Object.create(null);
      output = gain(0, ctx.destination);
      volume(level);
      document.addEventListener('visibilitychange', volume);

      // Round off coincident transients before the user's volume control.
      const limit = ctx.createWaveShaper();
      limit.curve = Float32Array.from({ length: 2049 },
        (_, i) => .58 * Math.tanh((i / 1024 - 1) / .58));
      limit.connect(output);
      const top = ctx.createBiquadFilter();
      top.type = 'lowpass';
      top.frequency.value = 6700;
      top.Q.value = .5;
      top.connect(limit);
      mix = ctx.createBiquadFilter();
      mix.type = 'highpass';
      mix.frequency.value = 34;
      mix.Q.value = .66;
      mix.connect(top);

      // A single shared stereo impulse, like a bare concrete turbine hall.
      const rate = ctx.sampleRate;
      hiss = ctx.createBuffer(1, rate * 4, rate);
      const data = hiss.getChannelData(0);
      for (let i = 0; i < data.length; ++i) data[i] = random(-1, 1);
      const impulse = ctx.createBuffer(2, rate * 1.55, rate);
      for (let ch = 0; ch < 2; ++ch) {
        const ir = impulse.getChannelData(ch);
        let rustle = 0;
        for (let i = Math.floor(.029 * rate); i < ir.length; ++i) {
          rustle = .81 * rustle + .19 * random(-1, 1);
          ir[i] = rustle * (1 - i / ir.length) ** 3.5;
        }
      }
      const space = ctx.createConvolver();
      space.buffer = impulse;
      space.connect(mix);
      room = gain(.29, space);
      startBed();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  // Noise voices use their pitch envelope to sweep a bandpass filter.
  function voice(t, wave, from, to, duration, peak, o = {}) {
    const noisy = wave === 'noise';
    const src = noisy ? ctx.createBufferSource() : ctx.createOscillator();
    let tail = src, hz;
    if (noisy) {
      src.buffer = hiss;
      src.loop = true;
      tail = ctx.createBiquadFilter();
      tail.type = 'bandpass';
      tail.Q.value = o.q || 1;
      src.connect(tail);
      hz = tail.frequency;
    } else {
      src.type = wave;
      hz = src.frequency;
    }
    hz.setValueAtTime(from, t);
    hz.exponentialRampToValueAtTime(to, t + duration);
    if (o.wobble) {
      const mod = ctx.createOscillator();
      mod.frequency.value = o.wobble;
      mod.connect(gain(o.depth, hz));
      mod.start(t);
      mod.stop(t + duration);
    }
    if (o.pan && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = o.pan;
      tail.connect(pan);
      tail = pan;
    }
    const env = gain(0, o.dest || mix);
    if (o.wet) env.connect(room);
    tail.connect(env);
    const a = t + (o.attack || .003);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(peak, a);
    if (o.hold) env.gain.linearRampToValueAtTime(.76 * peak, a + o.hold);
    env.gain.exponentialRampToValueAtTime(.00001, t + duration);
    if (noisy) src.start(t, random(0, 3));
    else src.start(t);
    src.stop(t + duration + .01);
  }

  function bell(t, hz, strength, duration, dest, pan = 0) {
    const o = { wet: !dest, dest, pan, attack: .006 };
    voice(t, 'sine', hz * 1.006, hz * .991, duration, strength, o);
    voice(t, 'sine', hz * 2.87, hz * 2.9, duration * .42, strength * .36, o);
    voice(t, 'triangle', hz * .993, hz * 1.01, duration * .8, strength * .46, o);
  }

  // Phrases overlap and vary in length. The same four notes return at dawn.
  const themes = {
    menu: [[50, 57, 58, 52], [50, 65, 61], [57, 58, 52, 50], [46, 53, 57]],
    story: [[38, 45, 46], [41, 52], [45, 46, 40], [38, 50]],
    play: [[38, 45], [34, 40], [37, 38], [33, 40]],
    ending: [[50, 57, 59, 52], [55, 62, 64], [54, 57, 61], [50, 57, 62]]
  };
  function startBed() {
    clearInterval(timer);
    if (bed) {
      const old = bed;
      old.gain.setTargetAtTime(0, ctx.currentTime, .07);
      setTimeout(() => old.disconnect(), 650);
      bed = null;
    }
    const chords = themes[current];
    if (!chords) return;
    bed = gain(0, mix);
    bed.connect(room);
    bed.gain.setTargetAtTime(1, ctx.currentTime, .5);
    const playing = current === 'play', ending = current === 'ending';
    let next = ctx.currentTime + .04, index = 0;
    function phrase() {
      if (ctx.currentTime + .8 < next) return;
      const t = Math.max(next, ctx.currentTime + .02);
      const chord = chords[index++ % chords.length];
      const root = note(chord[0] - (playing || current === 'story' ? 0 : 12));
      const len = random(6.1, 8.5);
      const pad = { dest: bed, attack: 1.6, hold: len - 2.1 };
      voice(t, 'sine', root, root * .997, len + 3.4, .054, pad);
      voice(t, 'triangle', root * 2.003, root * 2.014, len + 2.4, .017, pad);
      voice(t, 'sine', 119.5, 120.4, len + 2.2, playing ? .023 : .013, pad);
      voice(t, 'noise', 340, 680, len + 2.8, playing ? .037 : .024, pad);
      if (playing) {
        voice(t + 2, 'noise', 1300, 300, 4, .016, {
          dest: bed, pan: random(-.72, .72), q: 4, attack: 2
        });
      } else {
        chord.forEach((n, i) => {
          if (i && !ending && Math.random() < .16) return;
          const at = t + .5 + [0, .78, 1.84, 3.6][i];
          const hz = note(n + (ending || current === 'menu' ? 12 : 0));
          bell(at, hz, random(.019, .033), 4, bed, random(-.4, .4));
          bell(at + .48, hz * .997, .007, 2, bed, .42);
        });
      }
      next = t + len;
    }
    phrase();
    timer = setInterval(phrase, 500);
  }

  function scene(name) {
    if (name === current) return;
    current = name;
    if (ctx && ctx.state !== 'closed') startBed();
  }

  function scare(t, id) {
    // A common impact, followed by a separate voice for each apparition.
    voice(t, 'sine', 219, 32, .69, .32, { wet: true, attack: .007 });
    voice(t, 'noise', 1950, 135, .77, .41, { wet: true, q: .66 });
    const cry = { wet: true, wobble: 23, depth: 26, attack: .017, hold: .39 };
    switch (id % 4) {
      case 1: // Dial, two mechanical bells and a receiver left off the hook
        for (const at of [t, t + .36]) {
          for (let i = 0; i < 4; i++) {
            const hz = i % 2 ? 830 : 1130;
            bell(at + i * .062, hz, .09, .55, null, i % 2 ? -.32 : .32);
          }
        }
        voice(t + .06, 'triangle', 470, 160, 1.02, .118, cry);
        voice(t + .06, 'triangle', 443, 119, 1.02, .103, cry);
        break;
      case 2: // Moth, glass and a frantic flutter between the channels
        voice(t, 'sawtooth', 480, 1540, .89, .056, cry);
        voice(t, 'triangle', 265, 690, 1.05, .116, cry);
        for (let i = 0; i < 17; i++) {
          const at = t + .03 + i * i * .0032;
          voice(at, 'noise', 2600, 360, .155, .22, { pan: i % 2 ? -.7 : .7 });
          if (i < 9) bell(at, random(1400, 2200), .023, .41, null, random(-.6, .6));
        }
        break;
      case 3: // Chorus, detuned voices drowning in white static
        [146, 185, 220, 294].forEach((hz, i) => {
          voice(t, 'triangle', hz * 1.34, hz * .66, 1.1, .082, {
            ...cry, hold: .6, wobble: 5 + i, depth: 6, pan: i * .4 - .6
          });
        });
        voice(t, 'noise', 780, 2960, 1.09, .28, { q: .42, attack: .17, hold: .44 });
        break;
    }
  }

  function play(name, variant = 0) {
    if (!ctx || !level || document.hidden || ctx.state === 'closed') return;
    const t = ctx.currentTime + .006;
    if (t - last[name] < (cooldown[name] || .023)) return;
    last[name] = t;
    const wet = { wet: true };
    switch (name) {
      case 'hover':
        voice(t, 'triangle', 680, 400, .074, .037);
        voice(t, 'noise', 2800, 1100, .057, .056);
        break;
      case 'click':
      case 'switch':
        voice(t, 'noise', 2590, 520, .09, .16);
        voice(t, 'triangle', 348, 90, .14, .096);
        voice(t + .055, 'noise', 1100, 246, .12, .13);
        if (name === 'switch') {
          voice(t, 'noise', 550, 3200, .29, .122, { q: .5, attack: .03 });
          voice(t + .07, 'square', 118, 59, .24, .027);
        }
        break;
      case 'jump':
        voice(t, 'triangle', variant?320:160, variant?970:570, .2, .08, {pan:.1});
        voice(t, 'noise', 180, 840, .14, .04);
        break;
      case 'morph':
        voice(t, 'sine', 95, 33, .76, .21, wet);
        voice(t, 'noise', 4700, 163, .47, .13, wet);
        for(let i=0;i<4;i++){
          voice(t+i*.055,'sawtooth',120+i*40,44+i*32,.32,.03,{wet:true,pan:i%2?.3:-.3});
          bell(t+i*.05,370+i*120,.025,.4);
        }
        break;
      case 'land':
        voice(t, 'triangle', 138, 52, .15, .071);
        voice(t, 'noise', 890, 219, .12, .085);
        break;
      case 'type':
        voice(t, 'noise', random(1060, 1600), 670, .055, .061);
        break;
      case 'tape':
        voice(t, 'noise', 1100, 250, .195, .23);
        voice(t + .1, 'noise', 2800, 410, .7, .123);
        voice(t + .11, 'triangle', 115, 776, .45, .043);
        break;
      case 'ambush':
        voice(t, 'noise', 1700, 100, .47, .28, wet);
        voice(t, 'sine', 159, 34, .5, .26, wet);
        voice(t + .02, 'sawtooth', 280 + variant * 120, 82, .38, .09, {wet:true,wobble:38,depth:38});
        break;
      case 'knock':
        for (const d of [0, .175, .51]) {
          const pan = { ...wet, pan: variant % 2 ? .48 : -.48 };
          voice(t + d, 'sine', 199, 98, .28, .18, pan);
          voice(t + d, 'noise', 895, 189, .27, .21, pan);
        }
        break;
      case 'collect':
        [62, 69, 74].forEach((n, i) => bell(t + .092 * i, note(n), .076, 1.15));
        break;
      case 'wrong':
        voice(t, 'sawtooth', 148, 67, .51, .078, wet);
        voice(t + .095, 'triangle', 157, 91, .62, .109);
        break;
      case 'alarm':
        for (const d of [0, .19]) {
          voice(t + d, 'triangle', 710, 536, .26, .095, { hold: .083 });
          voice(t + d, 'sine', 355, 268, .25, .069, { hold: .09 });
        }
        break;
      case 'heartbeat':
        voice(t, 'sine', 104, 47, .36, .193, { attack: .024 });
        voice(t + .17, 'sine', 94, 51, .31, .138, { attack: .017 });
        break;
      case 'flicker':
      case 'buzz':
        for (const d of name === 'buzz' ? [0] : [0, .068, .196]) {
          voice(t + d, 'noise', 2780, 340, .15, .115);
          voice(t + d, 'sawtooth', 123, 112, name === 'buzz' ? .66 : .166,
            .045, { hold: name === 'buzz' ? .18 : .014, wobble: 57, depth: 18 });
        }
        break;
      case 'repel':
        voice(t, 'noise', 267, 4200, .48, .31, { ...wet, attack: .069 });
        voice(t, 'triangle', 105, 1580, .44, .128, { ...wet, hold: .12 });
        voice(t + .16, 'sine', 336, 43, .55, .18);
        break;
      case 'scare':
        scare(t, variant);
        break;
      case 'win':
        [50, 57, 59, 64, 66, 74].forEach((n, i) => bell(t + .154 * i, note(n), .081, 2.8));
        break;
    }
  }
  window.SFX = { init, volume, scene, play };
})();
