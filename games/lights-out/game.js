'use strict';
const $ = id => document.getElementById(id);
const screenEl = $('screen'), layer = $('layer'), back = $('back');
const icons = {
 heart:'<path d="M12 21C8 18 1 12 2 7Q3 2 8 3Q11 4 12 7Q15 2 19 3Q26 6 20 13Z" fill="currentColor"/>',
 twist:'<path d="M11 6C7 0 1 4 2 9C3 14 8 18 12 21C17 18 23 12 22 7Q21 2 15 4L12 10L15 11L10 17L11 12L8 11Z" fill="currentColor" stroke-width="1.1"/>',
 swap:'<path d="M3 8H21L16 3M21 16H3L8 21"/>',
 jump:'<path d="M3 12L12 3L21 12M12 4V22" stroke-width="3.2"/>',
 socket:'<path d="M7 8V2M16 8V2M4 8H20Q20 18 12 18Q4 18 4 8ZM12 18V23"/>',
 drop:'<path d="M4 8L12 16L20 8"/>',
 gate:'<path d="M4 22V3H17V8M4 22H17V17M10 12H22M19 9L22 12L19 15"/>',

 play:'<path d="M6 3L22 12 6 21Z" fill="currentColor"/>',
 infinity:'<path d="M12 12C9 8 8 6 5 6S1 9 1 12s1 6 4 6C10 18 14 6 19 6s5 12 0 12c-3 0-5-3-7-6Z"/>',
 gear:'<path d="M9 2H14L15 5L17 6L20 5L22 9L20 11V14L22 16L20 20L17 19L15 20L14 22H9L8 19L6 18L3 19L1 15L4 13V11L2 9L4 5L7 6L9 5Z"/><circle cx="12" cy="12" r="3.5"/>',
 folder:'<path d="M2 20L1 5L9 4L11 7H21L20 11M2 20L5 10L23 10L21 20Z"/>',
 book:'<path d="M2 4Q8 3 12 6Q16 3 22 4V19Q17 18 12 21Q7 18 2 19ZM12 6V21"/>',
 full:'<path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',
 shrink:'<path d="M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21"/>',
 speaker:'<path d="M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
 mute:'<path d="M2 9H6L12 4V20L6 15H2ZM16 9L22 15M22 9L16 15"/>',
 headphones:'<path d="M3 16V11A9 9 0 0 1 21 11V16M3 13H7V21H5Q3 21 3 18ZM21 13H17V21H19Q21 21 21 18Z"/>',
 flash:'<path fill="currentColor" d="M12 2H20L13 10H19L5 23L10 13H4Z" stroke-width="1.7"/>',
 dark:'<path d="M20 16A10 10 0 0 1 8 3A9.5 9.5 0 1 0 20 16ZM17 4V10M14 7H20"/>',
 light:'<path d="M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4"/><circle cx="12" cy="12" r="5"/>',
 close:'<path d="M5 4L20 20M4 20L20 4"/>', back:'<path d="M11 4L3 12L11 20M3 12H22"/>',
 next:'<path d="M13 4L21 12L13 20M21 12H2"/>',pause:'<path stroke-width="4.5" d="M7 4V20M17 4V20"/>',
 lock:'<path d="M6 11V8Q6 2 12 2T18 8V11M4 11H20V21H4ZM12 15V17"/>',
 tape:'<path d="M2 5H22L23 19H1ZM5 19L7 16H17L19 19"/><circle cx="7" cy="11" r="2"/><circle cx="17" cy="11" r="2"/>',
 replay:'<path d="M3 4V10H9M4 9A9 9 0 1 1 3 15"/>',
 check:'<path d="M3 13L9 20L21 4"/>',alert:'<path d="M12 2L23 21H1ZM12 9V13M12 17H12.1"/>',
 time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6V12L16 14"/>',
 star:'<path d="M12 2L15 8L22 9L17 14L18 22L12 18L5 22L7 14L1 9L9 8Z"/>'
};
const icon = name=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${icons[name]||''}</svg>`;
const brush = `<svg class="brush" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 360 80" fill="currentColor"><path d="M28 12L17 9L130 5L101 3L235 5L328 0L316 5L354 3L339 10L348 12L330 15L359 17L352 23L345 23L333 32L355 31L338 39L348 41L328 50L343 51L326 58L346 60L329 63L339 65L294 70L308 73L208 72L184 76L176 74L19 79L32 75L6 74L21 70L0 69L25 61L10 60L22 54L7 51L26 43L12 41L17 38L4 35L16 31L8 28L32 19L5 18Z"/><path d="M0 29L4 26L7 28L2 31ZM15 5L67 3L33 7ZM310 78L340 73L327 78ZM350 45L356 42L354 48ZM0 64L6 61L8 63Z"/></svg>`;
const btn=(act,txt,ic='',cls='',attrs='')=>`<button class="${cls}" data-do="${act}" ${attrs}>${cls.includes('paint')?brush:''}${ic?icon(ic):''}<span>${txt}</span></button>`;
const tool=(cmd,i,lab)=>`<button data-do="${cmd}" title="${lab}" aria-label="${lab}" class="tool">${icon(i)}</button>`;
const rand=n=>Math.floor(Math.random()*n), pick=arr=>arr[rand(arr.length)];
const savedKey='lightsOut.emma.playtest.v01';
const save={volume:.67,muted:false,voice:true,soft:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  easy:false,nightmare:false,files:[],ends:[],seen:[],best:0,run:null,cleared:0};
try{
  const saved=localStorage.getItem(savedKey);
  if(saved)Object.assign(save,JSON.parse(saved));
  else{
    // Keep unlocked stories and settings from the earlier camera game.
    const prior=localStorage.getItem('lightsOut.dioda.v2'); const prev=JSON.parse(prior||localStorage.getItem('lightsOut.dioda.v1')||'{}'); if(prior)Object.assign(save,prev);
    for(const k of ['files','ends','cleared','volume','muted','voice','motion','soft','easy','nightmare']){
      if(k in prev)save[k]=prev[k];
    }
  }
}catch{}
let mode='menu', popup='', helpFromSettings=false, noticeHandle, clip, lastFocus, memOnly=false;
const persist=()=>{try{localStorage.setItem(savedKey,JSON.stringify(save))}catch{memOnly=true}};
function notify(txt,ms=2200){
  clearTimeout(noticeHandle); $('message').textContent=txt;
  noticeHandle=setTimeout(()=>$('message').textContent='',ms);
}
function silence(){if(clip){clip.pause();clip=null}}
function say(id){
  silence();
  if(save.voice && !save.muted && save.volume && recordings[id]){
    clip=new Audio(recordings[id]); clip.volume=save.volume; clip.play().catch(()=>{});
  }
}
function soundLevel(){
  SFX.volume(save.muted?0:save.volume);
  if(clip)clip.volume=(save.muted||!save.voice)?0:save.volume;
  $('game').classList.toggle('still',!save.motion);
}
function setMode(name,scene=name){
  screenEl.scrollTop=0;
  silence(); notify(''); mode=name; popup=''; layer.innerHTML=''; screenEl.inert=false;
  $('game').dataset.view=name;
  SFX.scene(scene);
  screenEl.className=name;
  screenEl.innerHTML='';
  back.className='';back.innerHTML='';
  controls();
}
function controls(){
  const full = document.fullscreenElement;
  $('tools').innerHTML=popup||mode==='scare'?'':tool('mute',save.muted||!save.volume?'mute':'speaker',save.muted||!save.volume?'Unmute sound':'Mute sound')+
    (document.fullscreenEnabled?tool('full',full?'shrink':'full',full?'Exit fullscreen':'Fullscreen'):'')+
    (mode==='play'?tool('pause','pause','Pause (Esc)'):'');
}
document.addEventListener('fullscreenchange',controls);
const character=(id,scary=false)=>id===7?dadArt():id===6?boulderArt():id===5?dessaArt(scary):id===4?shellyArt():id===0?dioda():castArt(id,scary);
function grain(){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  canvas.width=canvas.height=240;
  let data=c.getImageData(0,0,240,240);
  for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=rand(255);data.data[i+3]=255}
  c.putImageData(data,0,0);
  $('grain').style.backgroundImage='url('+canvas.toDataURL()+')';
}
let titleTwist=false;
function showForm(){
  const hero=screenEl.querySelector('.starman');
  hero.classList.toggle('emergency',titleTwist);
  const arcs=titleTwist?`<svg class="fray" viewBox="0 0 650 700" fill="none" stroke="#ff575d" stroke-linejoin="bevel" stroke-linecap="round" stroke-width="4"><g>
    <path d="M194 128L163 112L177 108L135 78L149 99L121 96M214 88L192 44M184 79L152 59M458 70L482 22L487 51L530 -10M503 65L538 48M93 164L66 134M596 161L633 121L622 156L663 141M630 179L650 178M27 318L-6 340L29 346L-18 374M282 618L241 640M277 635L269 654M556 523L607 495L592 520L643 506"/>
    </g><path d="M151 401L168 422L143 419L164 457M482 394L469 367L500 373L491 357M504 592L531 603M29 388L4 403" stroke="#ffaca5"/></svg>`:sparks();
  hero.innerHTML=`<div class="drift">${character(titleTwist?4:0)}${arcs}</div>`;
  $('viewForm').innerHTML=icon('swap')+(titleTwist?'View Dioda':'View Twisted Dioda');
}
function home(){
  setMode('menu');
  back.innerHTML=backdrop()+`<div class="dust">${Array.from({length:49},(_,i)=>`<i style="top:${rand(91)+3}%;left:${rand(99)}%;animation-delay:-${i*.67}s;--d:${2+rand(4)}px"></i>`).join('')}</div>`;
  const resume=!!save.run;
  screenEl.innerHTML=`<div class="stage">
    <div class="castShadow"></div>
    <div class="starman" aria-hidden="true"></div>
    ${lettering()}
    <nav class="mainmenu" aria-label="Main menu">
      ${btn('campaign',resume?'Continue':'New Game','play','paint')}
      ${resume?btn('restart','New Game','replay'):''}
      ${btn('endless','Endless','infinity')}
      ${btn('archives','Archives','folder')}
      ${btn('settings','Settings','gear')}
    </nav>
    </div><div class="phones">${icon('headphones')} Headphones recommended</div>
    <button class="version" id="viewForm" data-do="switchForm"></button>`;
  showForm();
}
function action(cmd,b){
  if(cmd==='mute'){
    if(!save.volume){save.volume=.67;save.muted=false}
    else save.muted=!save.muted;
    persist();soundLevel();controls();return
  }
  if(cmd==='full'){
    (document.fullscreenElement?document.exitFullscreen():$('game').requestFullscreen()).catch(()=>notify('Fullscreen is unavailable here.'));return
  }
  if(cmd==='home'){home();return}
  actions(cmd,b);
}
document.addEventListener('pointerdown',()=>SFX.init(),true);
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled)return;
  SFX.init(); const cmd=b.dataset.do;
  if(cmd&&cmd!=='mute')SFX.play('click');
  if(cmd)action(cmd,b);
  if(memOnly&&mode==='story'&&cmd==='campaign')notify('Storage unavailable. Progress lasts for this session.',3400);
});
document.addEventListener('pointerover',e=>{
  if(mode==='play'&&!popup)return;
  const b=e.target.closest('button');
  if(b&&!b.contains(e.relatedTarget)&&e.pointerType==='mouse') SFX.play('hover');
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
grain();soundLevel();home();

const two=n=>String(n).padStart(2,'0');
const thumb=rooms.map((_,i)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(roomArt(i)));
const roomImg=i=>`<img draggable="false" alt="" src="${thumb[i]}">`;
const headButton=(title,cmd='home')=>`<header class="pageHead">${btn(cmd,'Back','back','link')}<h1>${title}</h1></header>`;
const inList=(key,id)=>save[key].includes(id);
function remember(key,id){
  if(inList(key,id))return false;
  save[key].push(id);persist();return true;
}
const maskBack=i=>{back.innerHTML=roomImg(i);back.className='bleed'};
const tip=(type,txt)=>`<li>${icon(type)}<span>${txt}</span></li>`;
function directions(){
  if(matchMedia('(pointer: coarse)').matches)return `<ul class="tips">${tip('jump','Move with the <b>arrows</b>. Tap <b>Jump</b> to reach a platform.')}${tip('twist','Tap <em>Ability</em> to use your power. Punch to break webs.')}${tip('socket','Tap <b>Use</b> at each yellow relay. Repair them all to open the exit.')}</ul>`;
  return `<ul class="tips">${tip('jump','Move with <b>A / D</b> or arrows. Jump with <b>Space</b>.')}${tip('twist','Press <em>Q</em> for your primary ability, <b>F</b> to punch, and <b>R</b> for a special ability. Jump twice to reach high platforms.')}${tip('socket','Press <b>E</b> at each yellow relay. Repair them all to open the exit.')}</ul>`;
}
function begin(endless=false){
  if(!endless&&!save.run){save.run={night:0,choices:[],step:'intro',tally:0};persist()}
  if(!endless&&save.run.step==='choice')return crossroads();
  if(!endless&&save.run.step==='surge')return surge();
  const i=endless?0:save.run.night, n=nights[i], face=endless?0:i===4?5:n.face, actor=people[face];
  setMode('story'); maskBack(endless?0:i);
  const line=endless?'I only keep the parts I like.':n.call;
  const copy=endless?'The station is growing new floors. Get as far as you can on one life. Repair relays, collect sparks and choose an upgrade at each exit. The echoes get faster every floor.':n.intro;
  const last=i?nights[i-1].after[save.run.choices[i-1]]:'';
  screenEl.innerHTML=headButton(endless?'Endless':(save.nightmare?'Nightmare ':'Night ')+(i+1)+' / 5')+`
    <div class="spread">
      <section class="chapter">
      <h2>${endless?'Never morning':n.name}</h2>
      <button data-do="listen" data-v="${endless?'dioda2':'kit'+(i+1)}" class="quote" title="Replay message">${icon('speaker')}<span><b>${endless?'Dioda':'Kit'}</b> “${endless?'Don’t be scared. ':''}${line}”</span></button>
      <p>${last?last+' ':''}${copy}</p>
      ${i===0?directions():`<ul class="tips">${tip('socket','Repair '+[2,2,3,3,4][i]+' relays in '+rooms[i]+'. Reach the exit on the right.')}${tip('twist',[
        '', 'Dial charges when you get close. Jump just before the rush.',
        'Moth dives at your last position. Keep moving.',
        'Jump over the waves of static and stun or slow the Twisteds.',
        'Repair all relays to face Twisted Dessa. Watch her dash and claws. Kit is waiting.'
      ][i])}</ul>`}
      ${!endless&&save.nightmare?'<small class="hard">Nightmare · Two hearts and faster echoes.</small>':''}
      <div class="startRow">${btn('start',endless?'Start endless':'Start night','play','paint',`data-endless="${endless}"`)}
      ${i===0?`<small>${endless?'Best score · '+save.best:'Sudden scares & sounds'}<br>${btn('settings','Settings','gear','plain')}</small>`:btn('help','Controls','book','plain')}</div>
      </section>
      <aside class="castIntro"><div class="figure">${character(face)}</div><div class="caption" style="color:${actor.color}">${actor.name}</div></aside>
    </div>`;
  say(endless?'dioda2':'kit'+(i+1));
}
function surge(){
  setMode('surge','story'); maskBack(4);
  screenEl.innerHTML=headButton('Night 5 · Finale')+`
  <div class="spread"><section class="chapter">
    <h2>Eleven seconds</h2>
    <button data-do="listen" data-v="dioda1" class="quote">${icon('speaker')}<span><b>Dioda</b> “I saved eleven seconds for you.”</span></button>
    <p>You open your battery door. Kit is running up the stairs. The dark rushes in behind you, swallowing the station one light at a time.</p>
    <ul class="tips">${tip('alert','Reach Kit’s door on the right in <em>'+(save.easy?'18':'11')+' seconds</em>. Punch through the webs with F.')}${tip('time','Jump over the striped barricades. Collect sparks to stay charged. You can retry from here.')}</ul>
    <div class="startRow">${btn('start','Open the door','play','paint')}${btn('settings','Settings','gear','plain')}</div>
  </section><aside class="castIntro"><div class="figure">${character(0)}</div><div class="caption">Dioda</div></aside></div>`;
  say('dioda1');
}
function crossroads(){
  const i=save.run.night, n=nights[i], final=i===4;
  const unlocked=save.run.choices[2]===0&&save.run.choices[3]===0;
  setMode('choice','story');maskBack(i);
  screenEl.innerHTML=headButton('Night '+(i+1)+' complete')+`
  <div class="spread">
  <section class="chapter"><h2>${n.question}</h2><p>${n.shift}</p>
  <div class="answers">${(final?choicesFinal:n.choices).map(([title,desc],idx)=>idx===3&&!unlocked?
    `<div class="answer locked">${icon('lock')}<span>Return signal<small>Follow the reflection and record your whistle to unlock.</small></span></div>`:
    `<button class="answer" data-do="choose" data-i="${idx}">${icon('next')}<span>${title}<small>${desc}</small></span></button>`).join('')}</div>
  </section>
  <aside class="castIntro"><div class="figure">${character(n.face)}</div><div class="caption">${save.run.tally} sparks gathered</div></aside></div>`;
  if(final)say('dioda3');
}
function choose(idx){
  const r=save.run;
  if(!r||r.step!=='choice')return;
  r.choices.push(idx);
  if(r.night===4){
    save.cleared++;save.run=null;remember('ends',idx);persist();win(idx);
  }else{
    r.night++;r.step='intro';persist();begin();
  }
}
function win(i){
  setMode('ending'); const [name,txt,room]=endings[i];maskBack(room);
  screenEl.innerHTML=`<section class="endingBox"><div class="kicker">${icon('star')} Ending ${i+1} of 4</div>
    <h2>${name}</h2><p>${txt}</p>
    <div class="dots">${endings.map((_,j)=>icon(inList('ends',j)?'star':'lock')).join('')}</div>
    ${save.cleared===1?'<small>Nightmare difficulty unlocked in Settings.</small>':''}
    <div class="startRow">${btn('home','Main menu','back','paint')}${btn('archives','Archives','folder','plain')}</div></section>`;
  SFX.play('win');
}
function archives(tab='cast',idx=0){
  if(mode!=='archive'){setMode('archive','story');maskBack(1)}
  silence();
  const pages=[['cast','Cast',people.length],['tapes','Tapes',save.files.length+' / '+tapes.length],['ends','Endings',save.ends.length+' / 4']];
  let rows,detail;
  if(tab==='cast'){
    const actor=people[idx];
    rows=people.map(p=>[p.name,true]);
    detail=`<div class="portrait">${character(idx)}</div><div class="bio"><h2 style="color:${actor.color}">${actor.name}</h2><h3>${actor.sign}</h3>
    <p>${actor.text}</p>
    ${btn('listen','“'+actor.line+'”','speaker','speech',`data-v="${actor.voice}"`)}
    <strong>${icon('alert')} ${actor.reply}</strong></div>`;
  }else{
    const paper=tab==='tapes', pieces=paper?tapes:endings, data=pieces[idx];
    rows=pieces.map((d,j)=>[d[0],inList(paper?'files':'ends',j)]);
    const unlocked=rows[idx][1];
    detail=`<div class="reading"><div class="folio">${icon(!unlocked?'lock':paper?'tape':'star')}</div>
      <h2>${unlocked?data[0]:paper?'Missing tape':'Unknown ending'}</h2>
      <h3>${paper?'Night '+(Math.floor(idx/3)+1)+' · Tape '+two(idx+1):'Ending '+(idx+1)}</h3>
      <p>${unlocked?data[paper?2:1]:paper?'Look for a purple cassette in this part of the station. Check the high catwalks and the spaces beneath the relays.':'Finish five nights and make a different choice at the little switch.'}</p>
      ${paper&&unlocked?`<b>— ${data[1]}</b>`:''}
      ${paper&&save.files.length===tapes.length?btn('secret','Play hidden track','speaker','speech'):''}</div>`;
  }
  const existing=screenEl.querySelector('.indexList');
  const pos=existing?.scrollTop||0, left=existing?.scrollLeft||0;
  screenEl.innerHTML=headButton('Archives')+`<section class="archiveBox">
  <nav class="tabs">${pages.map(([t,name,n])=>btn('tab',name+' <small>'+n+'</small>','',t===tab?'active':'',`data-tab="${t}"`)).join('')}</nav>
  <div class="book">
    <nav class="indexList" data-tab="${tab}">${rows.map(([label,found],j)=>btn('entry',tab==='cast'?label:two(j+1)+'　'+(found?label:'???'),found?(tab==='cast'?'next':tab==='tapes'?'tape':'star'):'lock',j===idx?'active':'',`data-tab="${tab}" data-i="${j}"`)).join('')}</nav>
    <div class="details ${tab}">${detail}</div>
  </div></section>`;
  if(existing&&existing.dataset.tab===tab){const list=screenEl.querySelector('.indexList');list.scrollTop=pos;list.scrollLeft=left}
}
function dialog(id){
  helpFromSettings=id==='help'&&popup==='settings';
  if(!popup)lastFocus=document.activeElement;
  popup=id;controls();screenEl.inert=true;
  const toggle=(label,key,on='On',off='Off')=>`<button data-do="set" data-k="${key}" aria-pressed="${save[key]}"><span>${label}</span><b>${save[key]?on:off}</b></button>`;
  let title,content;
  if(id==='restart'){
    title='Start over?';content=`<p>Your current night and choices will be replaced. Your tapes, endings and best score stay in the archives.</p><div class="startRow">${btn('reset','New game','replay','paint')}${btn('close','Cancel','','plain')}</div>`;
  }else if(id==='settings'){
    title='Settings'; content=`<div class="options">
      <label>Volume <input aria-label="Volume" type="range" min="0" max="100" step="1" value="${save.muted?0:Math.round(save.volume*100)}"><b id="vol">${save.muted?0:Math.round(save.volume*100)}%</b></label>
      ${toggle('Voice acting','voice')}${toggle('Jump scares','soft','Gentle','Full')}${toggle('Motion','motion')}
      <button data-do="set" data-k="difficulty"><span>Story difficulty</span><b>${save.nightmare?'Nightmare':save.easy?'Relaxed':'Normal'}</b></button>
    </div><small>Gentle skips the close-ups and loud stingers. ${save.nightmare?'Nightmare speeds up the echoes and cuts your health.':'Relaxed adds hearts and slows the echoes.'} Difficulty changes on start or retry.</small>
    <div class="startRow">${btn('close','Done','check','paint')}${btn('help','How to play','book','plain')}</div>`;
  }else if(id==='pause'){
    title='Paused';content=`<div class="pauseMenu">${btn('close','Resume','play','paint')}${btn('help','How to play','book')}${btn('settings','Settings','gear')}${btn('home','Main menu','back')}</div><small>${play.endless?'Leaving ends this run.':'Repaired relays and tapes stay saved.'}</small>`;
  }else{
    title='How to play';content=directions()+`<p class="helpText">S or Down drops through a platform. Q or Shift uses your primary power. F punches. R uses your special power. Esc or P pauses.</p>
      <small>On touchscreens, use the buttons below the stage. Tap Jump in midair for a second leap. Run into purple tapes to save them.</small>
      <div class="startRow">${btn('close','Back','back','paint')}</div>`;
  }
  layer.innerHTML=`<section class="panel" role="dialog" aria-modal="true" aria-label="${title}">${tool('close','close','Close')}<h2>${title}</h2>${content}</section>`;
  layer.querySelector('.panel').tabIndex=-1;
  layer.querySelector('.panel').focus({preventScroll:true});
}
function closeDialog(){
  if(helpFromSettings)return dialog('settings');
  if(mode==='play'&&popup!=='pause')return dialog('pause');
  popup='';layer.innerHTML='';screenEl.inert=false;controls();
  if(mode==='play')SFX.scene('play');
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
}
layer.addEventListener('input',e=>{
  if(e.target.type!=='range')return;
  save.volume=e.target.value/100;save.muted=!save.volume;$('vol').textContent=e.target.value+'%';soundLevel();persist()
});
layer.addEventListener('click',e=>{if(e.target===layer&&popup!=='relay')closeDialog()});
function actions(cmd,b){
  const i=+b.dataset.i;
  switch(cmd){
    case 'campaign':begin();break;
    case 'endless':begin(true);break;
    case 'reset':save.run=null;persist();begin();break;
    case 'settings':case 'help':case 'restart':dialog(cmd);break;
    case 'set':{
      const k=b.dataset.k;
      if(k==='difficulty'){
        const easy=save.easy;
        save.easy=!easy&&!save.nightmare;save.nightmare=easy&&save.cleared>0;
      }else save[k]=!save[k];
      soundLevel();persist();
      dialog('settings');layer.querySelector('[data-k="'+k+'"]').focus({preventScroll:true});break}
    case 'close':closeDialog();break;
    case 'archives':archives();break;
    case 'tab':archives(b.dataset.tab);break;
    case 'entry':archives(b.dataset.tab,i);break;
    case 'listen':say(b.dataset.v);break;
    case 'secret':say('secret');notify('Kit · “You found me, little bird. Now turn around.”',3400);break;
    case 'choose':choose(i);break;
    case 'start':start(b.dataset.endless==='true');break;
    case 'retry':start(play.endless);break;
    case 'pause':pause();break;
    case 'switchForm':titleTwist=!titleTwist;showForm();SFX.play('switch');break;
    case 'upgrade':nextFloor(i);break;
  }
}
