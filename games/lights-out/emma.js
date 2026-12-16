// Emma's Game v0.1.3 — overrides retain the original campaign, puzzles, enemies and saves.
// A connected, deformable arm: three colored cables and a closed glove for Dioda;
// a continuous fossil-colored arm and fist for Shelly. All geometry is in the original SVG units.
function emmaArmArt(shelly){
  const colors=shelly?['#c78a5b','#e0a776','#a46a47']:['#ffcd30','#ff722b','#fc385d'];
  const glove=shelly?'#d79d71':'#232134', edge=shelly?'#e9bb8e':'#595471';
  return `<g class="emmaPunchArm" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path data-arm="outline" stroke="#100c18" stroke-width="49"/>
    <path data-arm="base" stroke="${colors[0]}" stroke-width="37"/>
    <path data-arm="stripe1" stroke="${colors[1]}" stroke-width="12"/>
    <path data-arm="stripe2" stroke="${colors[2]}" stroke-width="10"/>
    <g class="emmaFist" stroke="#100c18" stroke-width="6">
      <rect x="-13" y="-23" width="44" height="46" rx="10" fill="${edge}"/>
      <path d="M-20-30Q-35-44-49-33Q-62-38-68-25Q-80-25-82-8L-80 15Q-76 35-55 35H-28Q-9 34-7 16V-13Q-8-25-20-30Z" fill="${glove}"/>
      <path d="M-65-27L-65-8M-48-30L-48-9M-31-27L-31-7M-68 15Q-46 9-27 20" fill="none" stroke="${edge}" stroke-width="5"/>
      <path d="M-18 6Q-29-9-43-3Q-51 1-46 11L-32 25" fill="${glove}"/>
    </g></g>`;
}
function shellyArt(){return `<svg viewBox="0 0 560 600" xmlns="http://www.w3.org/2000/svg"><g stroke="#181322" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path fill="#a46a47" d="M220 378L197 495 119 512Q100 544 155 552H260L284 427M338 378L358 490 427 514Q450 550 390 552H300L280 427"/><path class="emmaIdleArm" fill="#c78a5b" d="M216 300Q172 305 121 372L99 407Q87 439 120 448L203 384"/><path fill="#c78a5b" d="M344 300Q390 305 440 372L462 407Q474 439 441 448L356 384"/>${emmaArmArt(true)}<path fill="#ac7952" d="M218 282H342L371 411Q280 461 189 411Z"/><path fill="#f0ce96" d="M279 44C425 44 470 172 424 273C385 356 202 368 137 282C69 190 128 44 279 44Z"/><path fill="none" stroke="#c49361" stroke-width="18" d="M179 116C232 65 352 87 371 164C392 238 308 275 258 235C221 205 236 160 269 156C309 151 326 187 298 204"/><ellipse cx="201" cy="242" rx="17" ry="25" fill="#211725" stroke="none"/><ellipse cx="350" cy="242" rx="17" ry="25" fill="#211725" stroke="none"/><path d="M260 282Q280 300 300 282" fill="none"/><path d="M231 358H330L280 407Z" fill="#dfc697"/></g></svg>`}
let emmaHero=['Dioda','Shelly','Boulder','Super Dad'].includes(save.emmaHero)?save.emmaHero:'Dioda', emmaPractice=false, emmaAudio;
const emmaHome=home,emmaActions=actions,emmaPlan=stationPlan,emmaDoor=repaintDoor,emmaStart=start,emmaPaint=paintFrame,emmaGuide=guide,emmaFinish=finish,emmaScore=updateScore;
function emmaChirp(text,high=true){if(!save.voice||save.muted||!save.volume)return;try{const C=window.AudioContext||window.webkitAudioContext;emmaAudio ||= new C();if(emmaAudio.state==='suspended')emmaAudio.resume().catch(()=>{});const now=emmaAudio.currentTime;for(let i=0;i<Math.min(18,Math.ceil(text.length/3));i++){const o=emmaAudio.createOscillator(),v=emmaAudio.createGain(),t=now+i*.057;o.type='square';o.frequency.value=(high?480:205)*[1,1.12,.89,1.33,.94][i%5];v.gain.setValueAtTime(.025*save.volume,t);v.gain.exponentialRampToValueAtTime(.001,t+.042);o.connect(v).connect(emmaAudio.destination);o.start(t);o.stop(t+.045)}}catch{}}
function emmaTalk(name,line,high=true,sec=4){if(mode!=='play'||!play)return;$('radio').textContent=name+' · '+line;play.voiceEnd=play.age+sec;emmaChirp(line,high)}
function emmaSelect(){setMode('story');maskBack(0);screenEl.innerHTML=headButton('Choose your character')+`<div class="emmaSelect"><button class="emmaChoice ${emmaHero==='Dioda'?'selected':''}" data-do="emmaHero" data-i="0">${dioda()}<b>Dioda</b><small>Zap · Punch · Boss Blackout</small></button><button class="emmaChoice ${emmaHero==='Shelly'?'selected':''}" data-do="emmaHero" data-i="1">${shellyArt()}<b>Shelly</b><small>Fossil Throw · Slowdown</small><small>Temporary playtest artwork</small></button></div><div class="emmaSelectFooter">${btn('home','Done','check','paint')}</div>`}
home=function(){emmaPractice=false;titleTwist=false;emmaHome();$('viewForm')?.remove();const nav=screenEl.querySelector('.mainmenu');nav.insertAdjacentHTML('beforeend',btn('emmaSelect','Hero: '+emmaHero,'star')+btn('emmaPractice','Boss practice','flash'));screenEl.insertAdjacentHTML('beforeend','<span class="emmaVersion">EMMA PLAYTEST 0.1.3 · Single player</span>');};
actions=function(cmd,b){if(cmd==='emmaSelect')return emmaSelect();if(cmd==='emmaHero'){emmaHero=+b.dataset.i===1?'Shelly':'Dioda';save.emmaHero=emmaHero;persist();return emmaSelect()}if(cmd==='emmaPractice'||(cmd==='retry'&&play?.practice)){emmaPractice=true;return start(true,{floor:5})}return emmaActions(cmd,b)};
stationPlan=function(g){g.hero=emmaHero;g.practice=emmaPractice;g.primaryUntil=0;g.secondaryUntil=0;g.punchUntil=0;g.punchAnimUntil=0;g.punchStart=-1;g.punchDir=1;g.punchHit=false;g.boostUntil=0;g.blackoutUntil=0;g.fossils=[];g.punchFx=[];g.bossActive=false;g.bossIntroDone=false;g.shieldUntil=0;g.dashUntil=0;g.dashDir=1;g.dashHit=[];if(g.hero==='Super Dad'&&!g.practice&&!g.endless){g.maxHp++;g.hp++;}if(g.practice){g.night=4;g.width=1820;g.exit=1650;g.hp=g.maxHp=g.hero==='Super Dad'?6:5;g.x=820;g.finale=false;}else emmaPlan(g);if(g.practice||(!g.endless&&!g.finale&&g.night===4)){const x=g.exit-280;g.boss={id:5,x,y:ground,x0:x,y0:ground,r:200,state:'idle',dir:-1,t:0,boss:true};g.enemies.push(g.boss)}for(const e of g.enemies){e.maxHp=e.boss?200:40;e.hp=e.maxHp;e.stunUntil=0;e.slowUntil=0}};
repaintDoor=function(g){emmaDoor(g);if(g.boss){g.bossActive=g.relays.every(r=>r.done)&&!g.boss.gone;g.unlocked=g.relays.every(r=>r.done)&&g.boss.gone;g.boss.el.hidden=!g.bossActive;$('gate').innerHTML=exitArt(g.unlocked,g.finale);$('gate').classList.toggle('open',g.unlocked)}};
start=function(...args){emmaStart(...args);const g=play;$('keeper').innerHTML=heroArt(g.hero);$('spider')?.remove();$('pad-twist').querySelector('span').textContent=HEROES[g.hero].q;$('pad-secondary').querySelector('span').textContent=HEROES[g.hero].r;$('hud').insertAdjacentHTML('afterend','<div id="emmaBoss" hidden></div><div id="emmaCooldown"></div>');if(g.practice)screenEl.querySelector('.place').textContent='Boss practice · '+g.hero;for(const e of g.enemies){e.el.classList.toggle('emmaBossEnemy',!!e.boss);if(e.boss)e.el.firstElementChild.innerHTML=dessaArt(true);e.el.insertAdjacentHTML('beforeend','<span class="emmaEnemyHP"><i></i></span>')}emmaTalk(g.hero,'Q: '+HEROES[g.hero].q+'. R: '+HEROES[g.hero].r+'. F punches. Jump twice to reach platforms.',g.hero!=='Super Dad');if(g.practice)emmaTalk('Dessa','I created the Twisteds. You will not stop me!',true,4);};
function emmaDamage(g,e,n){if(e.gone||(e.boss&&!g.bossActive))return;e.hp=Math.max(0,e.hp-n);burst(e.x,e.y-60,'#ffe7a6',8);SFX.play('knock');if(!e.hp){e.gone=true;e.el.hidden=true;g.score+=e.boss?200:35;SFX.play('repel');if(e.boss){repaintDoor(g);checkpoint();emmaTalk(g.hero,'Boss defeated! Head for the exit.')}updateScore()}}
function emmaTargets(g,range){return g.enemies.filter(e=>!e.gone&&(!e.boss||g.bossActive)&&Math.abs(e.x-g.x)<=range&&Math.abs(e.y-g.y)<135)}
const EMMA_PUNCH={duration:.38,impact:.14,reach:150,cooldown:.40};
function emmaPunchFlash(g,x,y){const el=document.createElement('div');el.className='emmaPunchFX';$('stationWorld').appendChild(el);g.punchFx.push({x,y,dir:g.punchDir,life:.18,el})}
function emmaWeb(g,w){if(w.broken)return;w.broken=true;w.el.hidden=true;burst(w.x,g.y-80,'#f54b87',18);SFX.play('repel');g.score+=20;updateScore()}
function emmaPunch(g){
  if(g.age<g.punchUntil)return;
  g.punchStart=g.age;g.punchDir=g.facing;g.punchHit=false;
  g.punchUntil=g.age+EMMA_PUNCH.cooldown;g.punchAnimUntil=g.age+EMMA_PUNCH.duration;
  SFX.play('flicker');
}
function emmaPunchStep(g){
  if(g.punchStart<0||g.punchHit||g.age-g.punchStart+1e-8<EMMA_PUNCH.impact)return;
  g.punchHit=true;
  let hit=false;
  for(const e of emmaTargets(g,EMMA_PUNCH.reach)){
    if((e.x-g.x)*g.punchDir< -20||Math.abs(e.y-g.y)>86)continue;
    emmaDamage(g,e,e.boss?25:20);emmaPunchFlash(g,e.x,e.y-62);hit=true;
  }
  for(const w of g.webs)if(!w.broken&&Math.abs(w.x-g.x)<160&&(w.x-g.x)*g.punchDir>=-20){
    emmaWeb(g,w);emmaPunchFlash(g,w.x,g.y-62);hit=true;
  }
  if(hit)SFX.play('knock');
}
function emmaPaintPunch(g){
  const player=$('player'), arm=player?.querySelector('.emmaPunchArm');
  if(!player||!arm)return;
  const active=g.punchStart>=0&&g.age<g.punchAnimUntil;
  player.classList.toggle('punching',active);
  if(!active)return;
  // Keep the arm pointing toward the same side as the hit for the entire strike.
  player.style.transform=`translate3d(${g.x}px,${g.y}px,0) scaleX(${-g.punchDir})`;
  const t=g.age-g.punchStart, mix=(a,b,f)=>a+(b-a)*f, ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const shelly=g.hero==='Shelly', sx=shelly?210:222, sy=shelly?328:356;
  const rest=[102,shelly?404:351], wind=[184,sy+24], full=[-255,sy-27];
  let from,to,f;
  if(t<.065){from=rest;to=wind;f=ease(t/.065)}
  else if(t<.14){from=wind;to=full;f=ease((t-.065)/.075)}
  else if(t<.205){from=full;to=full;f=1}
  else {from=full;to=rest;f=ease((t-.205)/.175)}
  const x=mix(from[0],to[0],f), y=mix(from[1],to[1],f);
  const bend=clamp((x+120)/300,0,1), ex=mix((sx+x)/2,sx-40,bend), ey=mix((sy+y)/2,sy+83,bend);
  const path=(off)=>`M${sx} ${sy+off} Q${ex} ${ey+off} ${x} ${y+off}`;
  for(const [part,off] of [['outline',0],['base',0],['stripe1',-9],['stripe2',9]])arm.querySelector(`[data-arm="${part}"]`).setAttribute('d',path(off));
  arm.querySelector('.emmaFist').setAttribute('transform',`translate(${x} ${y}) rotate(${bend*18-5})`);
  const extent=clamp((rest[0]-x)/350,0,1);
  player.style.setProperty('--punch-lean',(-extent*7)+'px');player.style.setProperty('--punch-tilt',(extent*3)+'deg');
}
function emmaPrimary(g){if(g.age<g.primaryUntil){helpLine('Ability recharging',.75);return}const factor=(g.route[0]===1?.8:1)*Math.min(1,g.drain/(g.route[0]===1?18:25));if(g.hero==='Shelly'){g.primaryUntil=g.age+4;for(let i=0;i<2;i++){const el=document.createElement('div');el.className='emmaFossil';el.textContent='◉';$('stationWorld').appendChild(el);g.fossils.push({x:g.x+g.facing*(35-i*22),y:g.y-57,dir:g.facing,life:1.0,el})}SFX.play('collect')}else{g.primaryUntil=g.age+5*factor;g.boostUntil=g.age+1.2;for(const e of emmaTargets(g,285)){e.stunUntil=g.age+3.2;e.state='idle';e.t=0;burst(e.x,e.y-64,'#93faff',15)}burst(g.x,g.y-60,'#93faff',20);SFX.play('repel');helpLine('ZAP · 3.2 second stun',2)}}
function emmaSecondary(g){if(g.hero==='Dioda'&&!g.bossActive){helpLine('Blackout unlocks in the boss fight',1.5);return}if(g.age<g.secondaryUntil){helpLine('Special recharging',.8);return}const factor=Math.min(1,11/g.regen);if(g.hero==='Shelly'){g.secondaryUntil=g.age+8*factor;for(const e of emmaTargets(g,420)){e.slowUntil=g.age+4;burst(e.x,e.y-60,'#edc399',12)}helpLine('Slowdown · 4 seconds',2);SFX.play('switch')}else{g.secondaryUntil=g.age+10*factor;g.blackoutUntil=g.age+3;for(const e of g.enemies){if(e.gone)continue;e.state='idle';e.t=0}for(const s of g.shots)s.el.remove();g.shots=[];SFX.play('switch');emmaTalk('Dioda','Blackout! They can’t find us.',true,3)}}
function emmaProjectiles(g,dt){for(let i=g.fossils.length-1;i>=0;i--){const p=g.fossils[i];p.x+=p.dir*500*dt;p.life-=dt;const e=g.enemies.find(e=>!e.gone&&(!e.boss||g.bossActive)&&Math.abs(p.x-e.x)<45&&Math.abs(p.y-(e.y-58))<65);const w=g.webs.find(w=>!w.broken&&Math.abs(p.x-w.x)<28);if(e){emmaDamage(g,e,15);p.life=0}else if(w){emmaWeb(g,w);p.life=0}if(p.life<=0){p.el.remove();g.fossils.splice(i,1)}else p.el.style.transform=`translate(${p.x}px,${p.y}px) rotate(${p.life*500}deg)`}}
paintFrame=function(g){emmaPaint(g);emmaPaintPunch(g);for(let i=g.punchFx.length-1;i>=0;i--){const fx=g.punchFx[i];fx.life=Math.max(0,fx.life-(g.delta||0));if(!fx.life){fx.el.remove();g.punchFx.splice(i,1);continue}const p=fx.life/.18;fx.el.style.opacity=(p*.95).toFixed(3);fx.el.style.transform=`translate(${fx.x+fx.dir*(1-p)*24}px,${fx.y}px) scale(${1.15+(1-p)*.9}) rotate(${(1-p)*fx.dir*26}deg)`}if(g.bossActive&&!g.bossIntroDone){g.bossIntroDone=true;g.hp=Math.min(g.maxHp,g.hp+1);updateLife();helpLine('Dessa has transformed! One heart restored if needed.',3);emmaTalk('Dessa','I created the Twisteds. You will not stop me!',true,4)}if(!$('emmaCooldown'))return;const time=t=>Math.max(0,t-g.age);const pri=time(g.primaryUntil),sec=time(g.secondaryUntil);$('pad-twist').classList.toggle('low',pri>0);$('pad-secondary').classList.toggle('low',sec>0||(g.hero==='Dioda'&&!g.bossActive));$('emmaCooldown').textContent=g.hero+' · '+HEROES[g.hero].q+' '+(pri?pri.toFixed(1)+'s':'READY')+' · '+HEROES[g.hero].r+' '+(g.hero==='Dioda'&&!g.bossActive?'BOSS ONLY':sec?sec.toFixed(1)+'s':'READY');$('player').classList.toggle('emmaGuarded',g.shieldUntil>g.age);screenEl.classList.toggle('emmaBlackout',g.blackoutUntil>g.age);for(const e of g.enemies){e.el.classList.toggle('emmaStunned',e.stunUntil>g.age);e.el.classList.toggle('emmaSlowed',e.slowUntil>g.age);const hp=e.el.querySelector('.emmaEnemyHP i');if(hp)hp.style.width=(e.hp/e.maxHp*100)+'%'}const boss=$('emmaBoss');boss.hidden=!g.bossActive;if(g.bossActive)boss.innerHTML=`<b>TWISTED DESSA · ${g.boss.hp} / 200</b><div><i style="width:${g.boss.hp/2}%"></i></div>`;};
guide=function(g){emmaGuide(g);if(g.bossActive&&g.tipEnd<=g.age)$('instruction').textContent='Boss · '+g.boss.hp+' HP · '+(HEROES[g.hero].q+' / Punch / '+HEROES[g.hero].r);};
broadcast=function(id){const g=play;if(g.age-g.lastCall<5.5||g.echoSeen.has(id))return;g.lastCall=g.age;g.echoSeen.add(id);const e=people[id];emmaTalk(e.name,e.reply,id===2,3.5)};
updateScore=function(){if(play?.practice){$('goal').textContent='Practice · no campaign changes';return}emmaScore()};
finish=function(){if(!play.practice)return emmaFinish();play.done=true;cancelAnimationFrame(frame);clearKeys();setMode('ending');screenEl.innerHTML=`<section class="endingBox"><h2>Boss defeated!</h2><p>${emmaHero} defeated Twisted Dessa. Practice does not change campaign progress.</p><div class="startRow">${btn('emmaPractice','Again','replay','paint')}${btn('home','Main menu','back','plain')}</div></section>`;SFX.play('win')};