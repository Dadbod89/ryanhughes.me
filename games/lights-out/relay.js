// Bellweather service panels. Puzzle state is derived from the night seed.
function openRelay(host, type, seed, level, onComplete, onCancel) {
  type = Math.max(0, Math.min(2, type | 0));
  level = Math.max(0, Math.min(4, level | 0));
  let state = 2166136261;
  for (const c of [seed, type, level].join('/')) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  const roll = n => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * n);
  };
  const range = n => Array.from({length:n}, (_, i) => i);
  const mix = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i; i--) {
      const j = roll(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const cue = name => globalThis.SFX?.play(name);
  const sprite = (body, view='0 0 100 100', cls='') => `<svg viewBox="${view}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}">${body}</svg>`;
  const bolt = '<path d="M49 15L78 14 56 43 73 42 24 87 39 55 26 56Z" fill="currentColor" stroke="#120e19" stroke-width="5"/>';
  const bulb = `<g stroke-width="6" stroke="currentColor"><path d="M36 66Q38 60 29 50C11 25 32 10 49 10C74 9 89 31 70 52Q64 59 64 66ZM37 76L62 75M43 86L56 85"/>
    <path stroke-width="4" d="M47 65L39 37L49 44L60 37L53 65"/></g>`;
  const arrow = '<path d="M25 49L74 50M57 32L76 50L58 69" stroke="currentColor" stroke-width="9"/>';
  const toolIcons = {
    exit:'M6 5L19 19M6 19L19 5',
    undo:'M9 4L2 10L9 16M3 10H13Q21 10 21 17V20',
    hint:'M7 17C-1 6 6 2 12 2C19 2 24 9 17 17ZM9 21H15',
    solve:'M4 5L11 12L4 19M13 5L20 12L13 19',
    reset:'M3 4V10L10 10M4 9A9 9 0 1 1 3 15'
  };
  const shortcuts = {exit:'Esc',undo:'Z',reset:'R',hint:'H',solve:'F'};
  const tool = (key,label) => `<button type="button" data-relay="${key}" aria-label="${label}" title="${label} (${shortcuts[key]})">
    ${sprite(`<path d="${toolIcons[key]}" stroke="currentColor" stroke-width="2.5"/>`,'0 0 24 24')}
    ${key==='exit'?'':'<span>'+label+'</span>'}
    ${key==='solve'?'<kbd>'+shortcuts[key]+'</kbd>':''}
  </button>`;
  const cell = (id,body) => `<button type="button" data-cell="${id}" aria-label="Switch ${id+1}" tabindex="-1">${body}</button>`;
  const rib = (x,y) => `<g transform="translate(${x} ${y})"><circle r="6.7" fill="#6e6588" stroke="#0b0712" stroke-width="3"/><path d="M-2 3L2 -3" stroke="#292436" stroke-width="2.8"/></g>`;
  const panel = sprite(`<path fill="#211e32" stroke="#0c0914" stroke-width="5" d="M8 0L384 2L400 20L398 391L387 400H13L0 384L2 9Z"/>
    <path fill="#3c3655" stroke="#71678a" stroke-width="3" d="M11 6H380L393 18L392 380L382 390L19 392L7 381L6 13Z"/>
    <path d="M17 25H380L381 373L20 376Z" stroke="#2c2840" stroke-width="5"/>
    <path d="M75 10L61 21M85 10L75 19M335 378L324 386M339 380L335 384" stroke="#71678a" stroke-width="2"/>
    ${rib(18,17)}${rib(380,18)}${rib(19,380)}${rib(380,377)}`,'0 0 400 400','relay-frame');
  const n = type===0 && level>=3 ? 4 : 3;
  const board = type===0 ? wires() : type===1 ? lights() : dials();
  const dialog = document.createElement('section');
  dialog.setAttribute('role','dialog');
  dialog.setAttribute('aria-modal','true');
  dialog.setAttribute('aria-label',board.title);
  dialog.className = 'relay-panel relay-' + type;
  dialog.style.setProperty('--size',n);
  dialog.innerHTML = `
    ${tool('exit','Leave relay')}
    <header><h2>${board.title}</h2><p>${board.rule}</p></header>
    <div class="relay-machine">${panel}${board.markup}</div>
    <div class="relay-control">
      <p role="status" aria-live="polite" class="relay-note"></p>
      <div class="relay-actions">${tool('undo','Undo')}${tool('reset','Reset')}${tool('hint','Hint')}</div>
      ${board.solve ? tool('solve','Auto-solve') : ''}
    </div>`;
  const priorFocus = document.activeElement;
  host.appendChild(dialog);
  const cells = Array.from(dialog.querySelectorAll('[data-cell]'));
  const find = action => dialog.querySelector('[data-relay="'+action+'"]');
  const note = dialog.querySelector('.relay-note');
  const history = [];
  let done = false, closed = false, timer, hint = false, guide = type===1, cursor = 0;
  function redraw() {
    const solved = board.draw(cells);
    const target = guide && !solved ? board.next() : -1;
    cells.forEach((el, i) => {
      el.classList.toggle('relay-target',i===target);
      if (type===1 && i===target) el.setAttribute('aria-label',el.getAttribute('aria-label')+', press next');
    });
    find('reset').disabled = find('undo').disabled = !history.length;
    if (solved) {
      done = true;
      dialog.classList.add('relay-done');
      note.textContent = 'Power restored!';
      cue('collect');
      timer = setTimeout(() => leave(true), 650);
      return;
    }
    if (guide) note.textContent = board.guidance();
    else if (hint) note.textContent = board.tip;
    else note.textContent = board.status();
    const helper = find('hint');
    const caption = type===1
      ? (guide ? 'Hide guide' : 'Show guide')
      : (!hint ? 'Hint' : guide ? 'Hide' : 'Guide');
    helper.querySelector('span').textContent = caption;
    helper.setAttribute('aria-label', caption);
    helper.title = caption+' (H)';
  }
  function focus(i) {
    cells[cursor].tabIndex = -1;
    cursor = i;
    cells[i].tabIndex = 0;
    cells[i].focus({preventScroll:true});
  }
  function move(id) {
    if (closed || done) return;
    if (id==='exit') { cue('click'); leave(false); return; }
    if (id==='solve') {
      board.solve();
    } else if (id==='hint') {
      if (type===1) guide=!guide;
      else if (!hint) hint=true;
      else if (!guide) guide=true;
      else hint=guide=false;
      cue('click');
    } else if (id==='undo'||id==='reset') {
      if (!history.length) return;
      do board.press(history.pop(),-1); while (id==='reset' && history.length);
      cue('switch');
    } else {
      board.press(id,1);
      history.push(id);
      cue('switch');
    }
    redraw();
    if (!done && guide) focus(board.next());
    else if (!done && typeof id==='number') focus(id);
    else if (!done && !history.length && (id==='undo'||id==='reset')) focus(cursor);
  }
  // Preview which other lamps or gears will change with the chosen switch.
  function preview(event) {
    if (!board.linked) return;
    const el = event.target.closest('[data-cell]');
    const ids = el ? board.linked[Number(el.dataset.cell)] : [];
    cells.forEach((button,i)=>button.classList.toggle('relay-linked',ids.includes(i) && button!==el));
  }
  function handleClick(e) {
    e.stopPropagation();
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    move(el.dataset.relay || Number(el.dataset.cell));
  }
  function handleKey(e) {
    if (closed || e.metaKey || e.ctrlKey || e.altKey) return;
    e.stopImmediatePropagation();
    const key = e.key;
    const shifts = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0],
      w:[0,-1],s:[0,1],d:[1,0],a:[-1,0]};
    if (done) {e.preventDefault();return}
    if (key==='Tab') {
      const items = Array.from(dialog.querySelectorAll('button:not(:disabled):not([tabindex="-1"])'));
      const i = items.indexOf(document.activeElement);
      items[(i + (e.shiftKey?-1:1) + items.length)%items.length].focus();
    } else if (key==='Escape') move('exit');
    else if (key===' ' || key==='Enter' || key==='e') {
      if (!e.repeat) {
        const focused = document.activeElement;
        if (dialog.contains(focused) && focused.tagName==='BUTTON') focused.click();
        else move(cursor);
      }
    } else if (shifts[key]) {
      const [dx,dy] = shifts[key], w = type===2 ? 2 : n;
      const pos = type===2 ? [0,1,3,2][cursor] : cursor;
      const dst = (Math.floor(pos/w)+dy+w)%w*w+(pos%w+dx+w)%w;
      focus(type===2 ? [0,1,3,2][dst] : dst);
    } else if (key==='f' && board.solve) move('solve');
    else if (key==='h') move('hint');
    else if (key==='z'||key==='Backspace') move('undo');
    else if (key==='r') move('reset');
    else return;
    e.preventDefault();
  }
  function cleanup() {
    if (closed) return;
    closed=true;
    clearTimeout(timer);
    window.removeEventListener('keydown',handleKey,true);
    dialog.removeEventListener('click',handleClick);
    dialog.remove();
    if (priorFocus?.isConnected) priorFocus.focus({preventScroll:true});
  }
  function leave(success) {
    if (closed) return;
    cleanup();
    (success?onComplete:onCancel)();
  }
  dialog.addEventListener('click',handleClick);
  if (board.linked) {
    dialog.addEventListener('focusin',preview);
    dialog.addEventListener('pointerover',preview);
    dialog.addEventListener('pointerleave',preview);
  }
  window.addEventListener('keydown',handleKey,true);
  redraw();
  focus(guide ? board.next() : board.first ?? 0);
  return cleanup;

  // Rotate two-ended tiles from the live terminal to the lamp. A self-avoiding
  // route is laid first, then spare parts are added outside that route.
  function wires() {
    const cells = range(n*n);
    const start = roll(n)*n;
    const dx=[0,1,0,-1],dy=[-1,0,1,0];
    const step = (id,d) => {
      const x = id%n + dx[d], y = Math.floor(id/n)+dy[d];
      return x>=0 && y>=0 && x<n && y<n ? x+y*n : -1;
    };
    const length = [4,5,6,7,9][level];
    const route = [start];
    function extend(i) {
      if (i%n===n-1 && route.length>=length) return true;
      if (route.length>=length+1) return false;
      for (const d of mix([0,1,2,3])) {
        const j=step(i,d);
        if (j<0||route.includes(j)) continue;
        route.push(j);
        if (extend(j)) return true;
        route.pop();
      }
      return false;
    }
    extend(start);
    const end = route[route.length-1];
    // Directions are quarter turns from north. Each pair is a bend or a straight.
    const shape = cells.map(()=>roll(2)?1:2), turn = cells.map(()=>roll(4));
    const target = [];
    route.forEach((i,k)=>{
      let a=k===0?3:range(4).find(d=>step(i,d)===route[k-1]);
      let b=i===end?1:range(4).find(d=>step(i,d)===route[k+1]);
      if ((a+1)%4===b||(a+2)%4===b) target[i]=a;
      else target[i]=b;
      shape[i]=Math.abs(a-b)===2?2:1;
      turn[i]=target[i];
    });
    const parts = mix(route.slice(1)).slice(0,level+2);
    for(const i of parts) turn[i]-=1+roll(shape[i]===1 && level>=1?3:1);
    // At least one turn remains on the trace, even if an alternate route exists.
    function flow() {
      let i=start, incoming=3;
      const live=new Set();
      while(i>=0&&!live.has(i)){
        const a=(turn[i]+4)%4, b=(a+shape[i])%4;
        if(incoming!==a && incoming!==b) break;
        live.add(i);
        const out = incoming===a?b:a;
        if(i===end && out===1) return {live,lit:true};
        i=step(i,out); incoming=(out+2)%4;
      }
      return {live,lit:false};
    }
    if(flow().lit) turn[start]++;
    const y=i=> (Math.floor(i/n)+.5)*100/n;
    const terminal=(cls,glyph,i)=>`<div class="relay-terminal ${cls}" style="top:${y(i)}%">${sprite(glyph)}</div>`;
    const tile = i=>{
      const p=shape[i]===2?'M50 -2V102':'M50 -2V28Q50 50 72 50H102';
      return cell(i,sprite(`<path class="relay-plate" d="M5 3L94 4L97 95L3 96Z"/>
        <path d="M12 83L17 77M17 86L22 80M79 14L89 14" stroke="#776e90" stroke-width="2"/>
        <g class="relay-wire">
          <path d="${p}" stroke="#0e0b18" stroke-width="27"/>
          <path d="${p}" stroke="currentColor" stroke-width="16"/>
          <path d="${p}" stroke="#fff" opacity=".33" stroke-width="4" transform="translate(-2 -2)"/>
          <g stroke="#110d19" stroke-width="3.5" fill="#585375"><path d="M37 4H63V15H37Z"/>
          ${shape[i]===2?'<path d="M37 85H63V96H37Z"/>':'<path d="M85 37H96V63H85Z"/>'}</g>
        </g>`));
    };
    return {
      title:'Live wire',first:start,rule:'Turn the tiles to run power from the bolt to the bulb.',
      guidance:()=> 'Turn the marked wire.',
      tip:'Trace yellow. Spare parts can stay dark.',
      status:()=> 'Each turn goes clockwise.',
      markup:`<div class="relay-tiles">${cells.map(tile).join('')}${terminal('relay-in',bolt,start)}${terminal('relay-out',bulb,end)}</div>`,
      press:(i,d)=>{turn[i]+=d},
      next:()=>route.find(i=>(turn[i]-target[i])%(shape[i]===2?2:4)!==0),
      draw:buttons=>{
        const {live,lit}=flow();
        buttons.forEach((el,i)=>{
          const dir=['up','right','down','left'], k=((turn[i]%4)+4)%4;
          el.setAttribute('aria-label',`Wire ${i+1}${i===start?', power source':''}${i===end?', bulb':''}, ${dir[k]} and ${dir[(k+shape[i])%4]}, ${live.has(i)?'live':'dark'}`);
          el.querySelector('.relay-wire').style.transform='rotate('+turn[i]*90+'deg)';
          el.classList.toggle('relay-live',live.has(i));
        });
        return lit;
      }
    }
  }

  // The toggles commute and each is its own inverse. Tracking their parity
  // supplies a valid route back to all-on, including after arbitrary moves.
  function lights() {
    const ids=range(9), on=ids.map(()=>true), parity=ids.map(()=>false);
    const near=ids.map(i=>ids.filter(j=>Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1));
    function press(i){
      parity[i]=!parity[i];
      for (const j of near[i]) on[j]=!on[j];
    }
    // Separate the two groups so each correct press only lights dark bulbs.
    if (level===0) press(roll(ids.length));
    else {
      const first=mix(ids).find(i=>i!==4);
      const separate=ids.filter(i=>near[i].every(j=>!near[first].includes(j)));
      press(first);
      press(separate[roll(separate.length)]);
    }
    const tile=i=>cell(i,sprite(`<path class="relay-plate" d="M4 4L93 3L97 93L3 96Z"/>
      <circle cx="50" cy="51" r="38" fill="#171528" stroke="#0d0b16" stroke-width="4"/>
      <circle class="relay-glass" cx="50" cy="49" r="34" fill="#312b45" stroke="#665f80" stroke-width="3"/>
      <g transform="translate(15 16)scale(.7)">${bulb}</g>
      <path d="M15 10L9 16M91 83L85 89" stroke="#928aaa" stroke-width="3"/>
      <path class="relay-rays" stroke="currentColor" stroke-width="4" d="M50 7V12M16 22L21 26M79 26L84 21M11 48L15 48M85 48H90"/>`));
    return {
      linked:near,
      title:'Light bank',rule:'Light all nine bulbs. Each press flips the bulb and its neighbors in a + shape.',
      guidance:()=>{
        const count=parity.filter(Boolean).length;
        return 'Press the circled bulb · '+count+(count===1?' move left':' moves left');
      },
      solve:()=>ids.filter(i=>parity[i]).forEach(press),
      status:()=>on.filter(Boolean).length+' of 9 glowing',
      markup:`<div class="relay-lamps">${ids.map(tile).join('')}</div>`,press,
      next:()=>parity.indexOf(true),
      draw:buttons=>{
        buttons.forEach((el,i)=>{
          el.setAttribute('aria-label','Bulb '+(i+1)+(on[i]?', lit':', off'));
          el.setAttribute('aria-pressed',String(on[i]));
          el.classList.toggle('relay-live',on[i]);
        });
        return on.every(Boolean);
      }
    }
  }

  // The gear train ends at the lower left. Solving in the direction of the
  // arrows leaves every previously aligned dial untouched.
  function dials() {
    const ids = range(4), ticks = [4,4,5,6,6][level];
    const target = ids.map(()=>roll(ticks)), needle=target.slice();
    const match = i=>(needle[i]-target[i])%ticks===0;
    function press(i,d){
      needle[i]+=d;
      if(i<3)needle[i+1]+=d;
    }
    for(const i of ids)press(i,-(1+roll(1+level)));
    const angle=360/ticks;
    const tile=i=>cell(i,sprite(`
      <circle cx="50" cy="50" r="47" fill="#1c192c" stroke="#0c0a13" stroke-width="4"/>
      <circle class="relay-bezel" cx="50" cy="50" r="43" stroke="#726988" stroke-width="2"/>
      <circle cx="50" cy="50" r="31" fill="#4c4563" stroke="#090713" stroke-width="3"/>
      <path d="M21 43Q28 17 56 21" fill="none" stroke="#77708a" stroke-width="4"/>
      ${range(ticks).map(j=>`<g transform="rotate(${j*angle} 50 50)">${j===target[i]?'<path d="M41 8L59 8L50 19Z" fill="#ffe333" stroke="#130f20" stroke-width="1.5"/>':'<path d="M50 10V14" stroke="#b8b1cc" stroke-width="2.5"/>'}</g>`).join('')}
      <g class="relay-needle"><path d="M49 18L58 54L50 63L42 54Z" fill="currentColor" stroke="#0f0b18" stroke-width="2.4"/>
      <circle cx="50" cy="50" r="6" fill="#231d34" stroke="#0f0b18" stroke-width="2"/></g>`));
    return {
      linked:[[1],[2],[3],[]],
      title:'Tune in',rule:'Point each needle at its yellow mark. Turning a dial also turns the next dial along the arrow.',
      guidance:()=> 'Turn the marked dial.',
      tip:'Work clockwise from the top left.',
      status:()=>ids.filter(match).length+' of 4 aligned',
      markup:`<div class="relay-dials">${ids.map(tile).join('')}${range(3).map(i=>sprite(arrow,'0 0 100 100','relay-link relay-link-'+i)).join('')}</div>`,
      press,next:()=>ids.find(i=>!match(i)),
      draw:buttons=>{
        buttons.forEach((el,i)=>{
          el.querySelector('.relay-needle').style.transform='rotate('+needle[i]*angle+'deg)';
          el.classList.toggle('relay-live',match(i));
          const remaining = ((target[i]-needle[i])%ticks+ticks)%ticks;
          el.setAttribute('aria-label',`Dial ${i+1}, ${match(i)?'aligned':remaining+' turns to yellow'}`);
        });
        return ids.every(match);
      }
    }
  }
}
