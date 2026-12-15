// Continuous side-scrolling play. Fixed small physics steps keep contacts reliable.
let play=null,frame=0,lastFrame=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const held=new Set(), fingers=new Map();
const moveKeys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyS:'drop',ArrowDown:'drop',KeyQ:'twist',ShiftLeft:'twist',ShiftRight:'twist',KeyE:'use',KeyF:'punch',KeyR:'secondary'};
const pad=(act,i,txt,key)=>`<button class="padKey" id="pad-${act}" data-pad="${act}" aria-label="${txt}" title="${txt} (${key})">${icon(i)}<span>${txt}</span><kbd>${key}</kbd></button>`;
function clearKeys(){
  held.clear(); fingers.clear();
  for(const b of screenEl.querySelectorAll('.padKey'))b.classList.remove('pressed');
  if(play)play.jumpBuffer=0;
}
function start(endless=false,carry=null){
  cancelAnimationFrame(frame);
  clearKeys();
  setMode('play');
  const r=endless?null:save.run, floor=carry?.floor||1;
  const night=endless?(floor+3)%5:r.night;
  const finale=r?.step==='surge';
  const route=r?.choices||[];
  const easy=!endless&&save.easy,hard=!endless&&save.nightmare;
  const cp=r&&!finale&&r.stage?.night===night?r.stage:null;
  const maxHp=carry?.maxHp??((easy?5:hard?2:3)+(route[0]===0?1:0));
  const g=play={
    night,route,endless,easy,hard,floor,finale,seed:cp?.seed??rand(2147483646)+1,
    maxHp,hp:carry?.hp??maxHp,energy:100,twist:false,formLock:0,
    drain:carry?.drain??(route[0]===1?18:25),regen:carry?.regen??(route[1]===1?18:11),
    speed:carry?.speed??1,tempo:easy?.72:hard?1.32:endless?Math.min(1.8,.95+floor*.085):1+night*.04,
    sparks:cp?.sparks||0,score:carry?.score||0,record:carry?.record??save.best,
    x:164,y:ground,vx:0,vy:0,facing:1,travel:0,jumpBuffer:0,extraJump:true,coyote:.1,
    platforms:[],webs:[],relays:[],coils:[],stuff:[],enemies:[],shots:[],fx:[],
    age:0,immune:0,halt:0,lastCall:-5,anchor:0,savePoint:cp?.anchor??-1,respawn:0,
    time:easy?18:11,running:false,done:false,firstStep:false,focus:null,shake:0,
    echoSeen:new Set(),scareAt:finale?Infinity:650+rand(215),voiceEnd:0,tipEnd:0
  };
  g.deck={x:0,w:Infinity,y:ground};g.support=g.deck;
  stationPlan(g);
  if(cp){
    for(const i of cp.fixed)if(g.relays[i])g.relays[i].done=true;
    for(const i of cp.gone)if(g.enemies[i])g.enemies[i].gone=true;
    for(const i of cp.webs)if(g.webs[i])g.webs[i].broken=true;
    let count=0;
    for(const s of g.stuff)if(s.kind==='spark'&&cp.loot.includes(count++))s.gone=true;
    const a=g.relays[g.savePoint];
    if(a){g.x=a.x;g.y=a.y;g.support=g.platforms.find(p=>p.y===a.y&&g.x>=p.x&&g.x<=p.x+p.w)||g.deck;g.immune=2}
    g.scareAt=g.x+570+rand(285);
  }
  screenEl.innerHTML=`
    <div id="worldFrame">
      <div id="stationScale"><div id="distance"></div><div id="stationWorld"></div></div>
      <div id="worldVignette"></div><div id="impact"></div>
    </div>
    <div id="hud">
      <div class="vitals">
        <div id="lives"></div>
        <div class="power">${icon('flash')}<div id="battery"><i></i></div></div>
      </div>
      <div class="level">
        <div class="place">${finale?'Eleven seconds':endless?'Floor '+floor:'Night '+(night+1)} <span>${rooms[night]}</span></div>
        <div class="goal" id="goal"></div>
      </div>
    </div>
    <div id="radio" aria-live="polite"></div>
    <div id="surprise"></div>
    <div class="controlsBar">
      <div class="pad movePad">${pad('left','back','Left','A')}${pad('right','next','Right','D')}${pad('drop','drop','Drop','S')}</div>
      <div id="instruction" role="status"></div>
      <div class="pad actionPad">${pad('use','socket','Use','E')}${pad('twist','flash','Ability','Q')}${pad('punch','flash','Punch','F')}${pad('secondary','dark','Special','R')}${pad('jump','jump','Jump','Space')}</div>
    </div>`;
  mountStation(g);measure();updateScore();updateLife();paintFrame(g);
  if(!cp)checkpoint();
  lastFrame=performance.now();frame=requestAnimationFrame(tick);
}
function checkpoint(){
  const g=play;
  if(g.endless||g.finale)return;
  const done=(items,test)=>items.flatMap((o,i)=>o[test]?[i]:[]);
  save.run.stage={seed:g.seed,night:g.night,anchor:g.savePoint,sparks:g.sparks,
    gone:done(g.enemies,'gone'),webs:done(g.webs,'broken'),fixed:done(g.relays,'done'),
    loot:done(g.stuff.filter(s=>s.kind==='spark'),'gone')};
  persist();
}
function measure(){
  const g=play;if(mode!=='play'||!g)return;
  const w=screenEl.clientWidth,h=screenEl.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(h/stageHeight,w/555);
  const offset=(h-stageHeight*scale)*.48;
  $('stationScale').style.transform=`translate(0,${offset}px) scale(${scale})`;
  screenEl.style.setProperty('--deckt',Math.round(offset+scale*ground)+'px');
  g.span=w/scale;g.scroll=clamp(g.x-g.span*.34,-30,Math.max(-30,g.width-g.span));
}
new ResizeObserver(measure).observe(screenEl);
function updateLife(){
  const g=play;
  $('lives').innerHTML=Array.from({length:g.maxHp},(_,i)=>`<span class="${i<g.hp?'':'empty'}">${icon('heart')}</span>`).join('');
  $('lives').setAttribute('aria-label',g.hp+' hearts left');
}
function updateScore(){
  const g=play;
  if(g.finale)return;
  if(g.endless&&g.score>save.best){save.best=g.score;persist()}
  $('goal').innerHTML=`<span>${icon('socket')} ${g.relays.filter(o=>o.done).length} / ${g.relays.length} relays</span><span>${icon('flash')} ${g.endless?g.score+' pts':g.sparks}</span>`;
}
function helpLine(text,sec=2.3){
  play.tipEnd=play.age+sec;play.tip=text;
}
function broadcast(id){
  const g=play;
  if(g.age-g.lastCall<5.5||g.echoSeen.has(id))return;
  g.lastCall=g.age;g.echoSeen.add(id);
  const e=people[id];say(e.voice);
  $('radio').textContent=e.name+'  “'+e.line+'”';g.voiceEnd=g.age+3.05;
}
function switchForm(){
  const g=play;
  if(g.formLock>0)return;
  if(!g.twist&&g.energy<20){SFX.play('wrong');helpLine('Recharge to 20% to twist',1.4);return}
  g.formLock=.26;
  if(g.twist){revert();return}
  g.twist=true;g.energy-=4;
  SFX.play('morph');burst(g.x,g.y-57,'#ff6c89',18);
  if(!save.soft)flash('change');
  helpLine('Twisted · Double-jump and break webs',1.45);
}
function revert(){
  const g=play;
  g.twist=false;SFX.play('switch');burst(g.x,g.y-44,'#ffe446',9);
}
function jump(){
  const g=play;
  if(g.jumpBuffer<=0)return;
  const extra=!g.support&&g.coyote<=0;
  if(extra&&!g.extraJump)return;
  if(extra){g.extraJump=false;burst(g.x,g.y-6,'#ff879e',9)}
  g.jumpBuffer=0;
  // Shorten high jumps under the conduit so the player stays in view.
  g.vy=-Math.min(extra?695:764,Math.sqrt(3300*Math.max(0,g.y-163)));
  g.support=null;g.coyote=0;SFX.play('jump',extra?1:0);
}
function press(act){
  if(mode!=='play'||popup||play.done)return;
  const g=play;
  if(g.halt>0)return;
  if(act==='jump'){g.jumpBuffer=.16;jump()}
  if(act==='drop'&&g.support!==g.deck&&g.support&&!g.support.solid){g.support=null;g.coyote=0;g.y+=12;g.vy=180;g.extraJump=false}
  if(act==='twist')emmaPrimary(g); if(act==='punch')emmaPunch(g); if(act==='secondary')emmaSecondary(g);
  if(act==='use')useStation();
  if(act!=='drop'&&act!=='use')g.running=true;
}
function useStation(){
  const g=play;
  const r=g.relays.find(o=>!o.done&&Math.abs(o.x-g.x)<89&&Math.abs(o.y-g.y)<54);
  if(r){
    if(g.twist)revert();
    clearKeys();popup='relay';controls();screenEl.inert=true;silence();SFX.scene('pause');SFX.play('tape');
    const close=success=>{
      popup='';controls();screenEl.inert=false;SFX.scene('play');clearKeys();
      g.immune=Math.max(g.immune,1.4);
      if(success){
        r.done=true;r.el.classList.add('fixed');r.el.innerHTML=cabinet(r);g.savePoint=r.index;
        g.score+=125;g.energy=100;g.hp=Math.min(g.maxHp,g.hp+1);
        updateLife();repaintDoor(g);updateScore();checkpoint();burst(r.x,r.y-72,'#8dfbcc',20);
        helpLine(g.unlocked?'Exit powered · Head right':g.endless?'Relay live · +125 pts':'Relay live · Checkpoint saved');
        SFX.play('repel');
      }
      if(document.hidden)pause();
    };
    openRelay(layer,r.kind,g.seed+r.index*233,g.endless?g.floor-1:g.night,()=>close(true),()=>close(false));
  }else if(g.unlocked&&Math.abs(g.x-g.exit)<100&&g.y>=ground-100)finish();
  else{
    SFX.play('switch');helpLine(g.unlocked?'Find the open exit on the right':'Stand next to a yellow relay to use it',1.6);
  }
}
function stepPlayer(g,dt){
  const dir=g.dashUntil>g.age?g.dashDir:Number(held.has('right'))-Number(held.has('left'));
  const max=g.dashUntil>g.age?620:(g.finale?342:276)*g.speed*(g.finale?1:HEROES[g.hero].speed)*(g.boostUntil>g.age?1.12:1);
  if(dir){g.facing=dir;g.firstStep=true;g.running=true}
  g.vx+=clamp(dir*max-g.vx,-dt*2450,dt*2450);
  const oldX=g.x;
  g.x=clamp(g.x+g.vx*dt,53,g.width-54);
  if(g.finale)for(const p of g.platforms){
    if(g.y<=p.y+1)continue;
    if(oldX<=p.x-14&&g.x>=p.x-14){g.x=p.x-14;g.vx=0}
    if(oldX>=p.x+p.w+14&&g.x<=p.x+p.w+14){g.x=p.x+p.w+14;g.vx=0}
  }
  g.travel+=Math.abs(g.vx*dt);
  g.formLock=Math.max(0,g.formLock-dt);
  g.immune=Math.max(0,g.immune-dt);
  if(g.twist){
    g.energy-=g.drain*dt;
    if(g.energy<=0){g.energy=0;revert();helpLine('Battery empty · Recharging',1.25)}
  }else g.energy=Math.min(100,g.energy+g.regen*dt);
  for(const p of g.platforms){
    if(!p.travel)continue;
    p.y=p.base+p.travel*Math.sin(1.8*g.age+p.phase);
    if(g.support===p)g.y=p.y;
  }
  if(g.support&&(g.x<g.support.x-14||g.x>g.support.x+g.support.w+14)){g.support=null;g.coyote=.105}
  if(!g.support){
    const prev=g.y;
    g.vy=Math.min(g.vy+1650*dt,1080);g.y+=g.vy*dt;
    g.coyote=Math.max(0,g.coyote-dt);
    if(g.vy>0){
      let land=g.y>=ground?g.deck:null;
      for(const p of g.platforms){
        if(g.x>p.x-14&&g.x<p.x+p.w+14&&prev<=p.y+1.2&&g.y>=p.y&&(!land||p.y<land.y))land=p;
      }
      if(land){
        g.y=land.y;g.support=land;g.extraJump=true;
        if(g.vy>410){SFX.play('land');burst(g.x,g.y,'#cac0eb',4)}
        g.vy=0;
      }
    }
  }
  if(g.jumpBuffer>0){jump();g.jumpBuffer-=dt}
  for(const w of g.webs){
    if(w.broken||Math.abs(g.x-w.x)>51)continue;
    if(g.twist){
      w.broken=true;w.el.hidden=true;SFX.play('repel');burst(w.x,g.y-85,'#f54b87',26);g.score+=20;updateScore();
    }else{g.x=w.x+(g.x<w.x?-51:51);g.vx=0}
  }
  for(const s of g.stuff){
    if(s.gone||Math.abs(s.x-g.x)>(g.twist?68:47)||Math.abs(s.y-g.y+(g.twist?64:46))>(g.twist?86:60))continue;
    s.gone=true;s.el.hidden=true;
    if(s.kind==='tape'){
      remember('files',s.id);SFX.play('tape');burst(s.x,s.y,'#e3a5ff',14);
      helpLine('Tape '+two(s.id+1)+' · '+tapes[s.id][0],3.1);
    }else{
      g.sparks++;g.score+=10;g.energy=Math.min(100,g.energy+(g.finale?33:16));SFX.play('collect');burst(s.x,s.y,'#ffe04b',8);
      updateScore();
    }
  }
  for(const c of g.coils){
    const phase=(g.age+c.phase)%3.6;
    c.active=!c.pulse||phase>1.72;
    c.warn=c.pulse&&phase>1.2&&phase<=1.72;
    if(c.active&&g.y>ground-28&&g.x>c.x+1&&g.x<c.x+c.w&&!g.twist)hurt(0);
  }
  if(g.unlocked&&g.x>=g.exit-26&&g.y>ground-84&&!g.halt)finish();
}
function makeShot(e){
  const el=document.createElement('div');el.className='staticWave';
  $('stationWorld').appendChild(el);
  play.shots.push({x:e.x,y:e.y-29,el,dir:e.dir,life:2.6});
  SFX.play('flicker');
}
function threats(g,dt){
  const tick=dt*g.tempo;
  for(const e of g.enemies){
    if(e.gone||(e.boss&&!g.bossActive))continue;
    if(e.boss){dessaSoloAI(g,e,dt);continue;}
    if(Math.abs(g.x-e.x0)>940)continue;
    if(e.stunUntil>g.age||g.blackoutUntil>g.age){continue;}
    const tick=dt*g.tempo*(e.slowUntil>g.age?.5:1);
    const dx=g.x-e.x;
    const nearby=Math.abs(dx)<340;
    e.t+=tick;
    if(nearby)broadcast(e.id);
    if(e.id===1){
      const slow=g.route[1]===0;
      const boss=!!e.boss;
      const tellTime=boss?(slow?1.15:.95):(slow?.89:.65);
      const rushSpeed=boss?(slow?190:285):(slow?246:409);
      const rushTime=boss?.82:1.05;
      const travelLimit=boss?e.r+110:e.r+195;
      const backSpeed=boss?96:118;
      if(e.state==='idle'){
        e.x=e.x0-Math.sin(e.t*1.55)*e.r*(boss?.34:.46);
        e.dir=dx<0?-1:1;
        if(nearby&&Math.abs(g.y-e.y)<105){e.state='tell';e.t=0;SFX.play('alarm')}
      }else if(e.state==='tell'&&e.t>tellTime){
        e.state='rush';e.t=0;SFX.play('knock',e.dir>0?1:0);
      }else if(e.state==='rush'){
        e.x+=rushSpeed*e.dir*tick;
        if(e.t>rushTime||Math.abs(e.x-e.x0)>travelLimit){e.state='back';e.t=0}
      }else if(e.state==='back'){
        e.dir=e.x>e.x0?-1:1;e.x+=tick*backSpeed*e.dir;
        if(Math.abs(e.x-e.x0)<4){e.state='idle';e.t=0}
      }
    }else if(e.id===2){
      if(e.state==='idle'){
        e.x=e.x0+Math.sin(e.t*1.4)*e.r*.6;e.y=e.y0-215+Math.sin(3.3*e.t)*42;e.dir=dx<0?-1:1;
        if(nearby&&e.t>.8){
          e.state='tell';e.t=0;e.ax=e.x;e.ay=e.y;
          e.tx=clamp(g.x+g.vx*.4,e.x0-240,e.x0+240);e.ty=g.y-8;SFX.play('buzz');
        }
      }else if(e.state==='tell'&&e.t>.68){e.state='swoop';e.t=0}
      else if(e.state==='swoop'){
        const u=Math.min(1,e.t/1.62),height=Math.sin(Math.PI*u);
        e.x=e.ax+(e.tx-e.ax)*height+Math.sin(2*Math.PI*u)*110;
        e.y=e.ay+(e.ty-e.ay)*height;
        if(u>=1){e.state='idle';e.t=0}
      }
    }else{
      e.dir=dx>0?1:-1;
      if(e.state==='idle'&&Math.abs(dx)<515&&e.t>1.05){
        e.state='tell';e.t=0;SFX.play('tape');
      }else if(e.state==='tell'&&e.t>.72){makeShot(e);e.state='idle';e.t=0}
    }
    const hitX=e.boss?(g.twist?69:42):(g.twist?77:52);
    const hitY=e.boss?(g.twist?92:68):(g.twist?102:79);
    if(Math.abs(e.x-g.x)<hitX&&Math.abs((e.y-45)-(g.y-45))<hitY){
      if(g.twist){
        e.gone=true;e.el.hidden=true;g.score+=35;g.energy=Math.max(0,g.energy-10);
        burst(e.x,e.y-47,people[e.id].color,25);SFX.play('repel');updateScore();
      }else hurt(e.id);
    }
    if(g.halt||g.done)return;
  }
  for(let i=g.shots.length-1;i>=0;i--){
    const s=g.shots[i];s.x+=268*tick*s.dir;s.life-=tick;
    if(Math.abs(g.x-s.x)<33&&g.y>ground-45&&!(g.blackoutUntil>g.age)){
      if(!g.twist)hurt(3);else burst(s.x,s.y,'#fbb3dd',9);
      s.life=0;
    }
    if(s.life<=0){s.el.remove();g.shots.splice(i,1)}
  }
}
function flash(name){
  const el=$('impact');if(!el)return;
  el.className='';void el.offsetWidth;el.className=name;
}
function burst(x,y,color,n){
  if(!save.motion)return;
  for(let i=0;i<n;i++){
    const el=document.createElement('i');
    el.className='shard';el.style.color=color;
    $('stationWorld').appendChild(el);
    const angle=Math.random()*6.283,speed=55+rand(208);
    play.fx.push({el,x,y,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed-76,t:.25+Math.random()*.32});
  }
}
function hurt(id){
  const g=play;
  if(g.done||g.immune>0||g.halt>0||g.twist||g.shieldUntil>g.age)return;
  g.hp--;g.immune=g.easy?3.1:2.1;
  updateLife();
  if(g.hp<=0){lose(id);return}
  g.shake=save.motion?.21:0;
  g.halt=id&&!save.soft?.59:.1;
  if(id&&!save.soft){
    g.ghost=0;
    $('surprise').innerHTML=`<div class="attackFace">${character(id,true)}</div>`;SFX.play('ambush',id);
  }else{SFX.play('wrong');if(!save.soft)flash('bruise')}
  g.vy=-410;g.support=null;g.coyote=0;g.vx=-g.facing*170;
  helpLine(id?people[id].reply:'Double-jump over live coils',2.15);
}
function haunt(g){
  if(g.finale||save.soft||g.x<g.scareAt||g.halt)return;
  g.scareAt=g.x+890+rand(880);
  const id=pick(g.enemies.filter(e=>!e.gone).map(e=>e.id))||1;
  SFX.play('ambush',id);
  $('surprise').innerHTML=`<div class="lurker ${rand(2)?'far':''}">${character(id,true)}</div>`;
  g.ghost=.57;
}
function guide(g){
  const r=g.relays.find(o=>!o.done&&Math.abs(o.x-g.x)<89&&Math.abs(o.y-g.y)<54);
  const nearest=g.relays.filter(o=>!o.done).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0];
  const web=g.webs.find(w=>!w.broken&&Math.abs(g.x-w.x)<166);
  const door=Math.abs(g.x-g.exit)<100&&g.y>=ground-100;
  const use=$('pad-use');
  const focus=r||(door&&g.unlocked);
  use.classList.toggle('focus',!!focus);
  let msg;
  if(r)msg='Use · Repair relay '+(r.index+1);
  else if(web&&!g.twist)msg=g.energy>=20?'Punch (F) to break the web':'Punch (F) to break the web';
  else if(g.finale)msg=!g.running?'Move to start the escape':g.platforms.some(p=>p.x>g.x&&p.x-g.x<210)?'Jump the barricade!':'Run right to Kit’s door';
  else if(g.tipEnd>g.age)msg=g.tip;
  else if(door&&g.unlocked)msg='Use · Open the exit';
  else if(!nearest)msg='Exit open · Go right';
  else if(g.x<331&&g.night===0&&g.support===g.deck&&!g.endless)msg='Jump onto the first platform';
  else if(nearest.x<g.x-95)msg='Relay '+(nearest.index+1)+' is to your left';
  else if(Math.abs(nearest.x-g.x)<95)msg=nearest.y<g.y?'Jump up to the relay':'Drop down to the relay';
  else if(g.twist)msg='Twisted · Jump twice for extra height';
  else msg='Find relay '+(nearest.index+1)+' to the right';
  if(g.guide!==msg){g.guide=msg;$('instruction').textContent=msg}
}
function paintFrame(g){
  const dt=g.delta||0;
  const dest=clamp(g.x-g.span*(g.facing>0?.368:.6),-30,Math.max(-30,g.width-g.span));
  g.scroll+=clamp(dest-g.scroll,-590*dt,590*dt)*Math.min(1,(Math.abs(dest-g.scroll)+6)/42);
  const dx=g.shake>0?rand(10)-5:0;
  const lift=clamp(243-g.y,0,81);
  $('stationWorld').style.transform='translate3d('+(-g.scroll+dx)+'px,'+lift+'px,0)';
  $('distance').style.transform='translate3d('+(-g.scroll*.52)+'px,'+(lift*.4)+'px,0)';
  const player=$('player');
  player.style.transform=`translate3d(${g.x}px,${g.y}px,0) scaleX(${-g.facing})`;
  player.classList.toggle('walking',!!g.support&&Math.abs(g.vx)>25);
  player.classList.toggle('airborne',!g.support);
  player.classList.toggle('changed',g.twist);
  player.classList.toggle('hurt',g.immune>0);
  $('playerShade').style.transform=`translate3d(${g.x}px,${g.support?.y??ground}px,0) scaleX(${g.twist?1.35:1})`;
  $('playerShade').style.opacity=g.support?'.8':'.32';
  const energy=Math.ceil(g.energy);
  if(g.battery!==energy||g.lastForm!==g.twist){
    g.lastForm=g.twist;g.battery=energy;
    $('battery').firstElementChild.style.transform='scaleX('+energy/100+')';
    $('battery').title=energy+'%';
    $('pad-twist').classList.toggle('low',g.primaryUntil>g.age);
    $('pad-twist').querySelector('span').textContent=HEROES[g.hero].q;
    screenEl.classList.toggle('twisting',g.twist);
  }
  if(g.finale){
    $('goal').textContent=g.time.toFixed(1)+'s';
    const ratio=clamp(1-(g.time/(g.easy?18:11))-(g.x-164)/(g.exit-164),0,.25);
    $('worldVignette').style.boxShadow='inset '+(ratio*1100)+'px 0 85px #0b0717';
  }
  for(const p of g.platforms)if(p.travel)p.el.style.transform='translateY('+(p.y-p.base)+'px)';
  for(const c of g.coils){
    c.el.classList.toggle('cool',!c.active);c.el.classList.toggle('warn',!!c.warn);
  }
  for(const e of g.enemies){
    if(e.gone||Math.abs(e.x-g.x)>g.span+550)continue;
    e.el.style.transform=`translate3d(${e.x-e.x0}px,${e.y-e.y0}px,0)`;
    e.el.classList.toggle('warning',e.state==='tell');
    e.el.classList.toggle('rush',e.state==='rush'||e.state==='swoop');
    if(e.state==='swoop'||e.state==='rush'){
      if(!e.angry){e.angry=true;e.el.firstElementChild.innerHTML=character(e.id,true)}
    }else if(e.angry){e.angry=false;e.el.firstElementChild.innerHTML=character(e.id,!!e.boss)}
  }
  for(const s of g.shots)s.el.style.transform=`translate3d(${s.x}px,${s.y}px,0)`;
  for(let i=g.fx.length-1;i>=0;i--){
    const f=g.fx[i];
    f.t-=dt;f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy+=555*dt;
    f.el.style.transform=`translate(${f.x}px,${f.y}px) rotate(${f.t*420}deg) scale(${f.t*2})`;
    if(f.t<=0){f.el.remove();g.fx.splice(i,1)}
  }
  guide(g);
}
function tick(time){
  const g=play;
  if(mode!=='play'||g.done)return;
  frame=requestAnimationFrame(tick);
  let dt=clamp((time-lastFrame)*.001,0,.075);lastFrame=time;
  if(popup)return;
  g.delta=dt;
  if(g.halt>0){
    g.halt=Math.max(0,g.halt-dt);if(g.halt===0)$('surprise').innerHTML='';
    return;
  }
  g.age+=dt;g.shake-=dt;
  if(g.ghost>0&&(g.ghost-=dt)<=0)$('surprise').innerHTML='';
  if(g.age>=g.voiceEnd&&$('radio').textContent)$('radio').textContent='';
  if(g.finale&&g.running){
    g.time=Math.max(0,g.time-dt);
    if(g.time<=0){lose(-1);return}
    if(g.time<4&&Math.floor(g.time*2)!==g.beat){SFX.play('heartbeat');g.beat=Math.floor(g.time*2)}
  }
  while(dt>0&&!g.done&&!g.halt){
    const t=Math.min(1/120,dt);dt-=t;
    stepPlayer(g,t); if(!g.done){emmaPunchStep(g);emmaProjectiles(g,t);}
    if(g.running&&!g.done&&!g.halt)threats(g,t);
  }
  if(!g.done){haunt(g);paintFrame(g)}
}
function pause(){
  if(mode!=='play'||popup||play.done)return;
  clearKeys();silence();SFX.scene('pause');dialog('pause');
}
function finish(){
  const g=play;if(g.done)return;
  g.done=true;cancelAnimationFrame(frame);clearKeys();silence();
  SFX.play('win');screenEl.classList.add('departing');screenEl.inert=true;
  $('tools').innerHTML='';
  if(g.endless){
    g.score+=250;updateScore();
    setTimeout(upgrade,470);
  }else{
    const finale=g.night===4&&!g.finale;
    save.run.step=finale?'surge':'choice';save.run.stage=null;
    save.run.tally+=g.sparks;persist();setTimeout(finale?surge:crossroads,480);
  }
}
function upgrade(){
  const g=play;
  setMode('choice','story');maskBack(g.night);
  const perks=[['Spare parts','Restore two hearts.'],['Insulated wire','Reduce primary ability cooldown by 15%.'],['Fast charger','Recharge your special ability faster.']];
  if(g.hp===g.maxHp)perks[0]=g.maxHp<6?['Stitch your heart','Add one full heart.']:['Overtime','Add 200 points.'];
  screenEl.innerHTML=headButton('Floor '+g.floor+' complete')+`<div class="spread"><section class="chapter">
    <h2>Pick a repair</h2><p>Floor ${g.floor+1} is waking up. Carry one upgrade into the next room.</p>
    <div class="answers">${perks.map(([name,text],i)=>`<button class="answer" data-do="upgrade" data-i="${i}">${icon('next')}<span>${name}<small>${text}</small></span></button>`).join('')}</div></section>
    <aside class="castIntro"><div class="figure">${dioda()}</div><div class="caption">${g.score} points</div></aside></div>`;
}
function nextFloor(i){
  const g=play;
  if(i===0){
    if(g.hp===g.maxHp){if(g.maxHp<6){g.hp++;g.maxHp++}else g.score+=200}
    else g.hp=Math.min(g.maxHp,g.hp+2);
  }else if(i===1)g.drain*=.85;
  else g.regen*=1.25;
  g.floor++;start(true,g);
}
function lose(id){
  const g=play;if(g.done)return;
  g.done=true;cancelAnimationFrame(frame);clearKeys();
  setMode('scare','silent');
  const loud=id>0&&!save.soft;
  if(loud){
    screenEl.innerHTML=`<div class="lunge face${id}">${character(id,true)}</div>`;
    SFX.play('scare',id);
  }else SFX.play('wrong');
  setTimeout(()=>{
    setMode('lost','story');maskBack(g.night);
    const cause=g.finale?'Punch the first web, then jump over each striped barricade. Follow the trail of sparks to Kit’s door.':id===0?'Live coils drained your last heart. Jump them and use your double jump.':people[id].name+' caught up to you. '+people[id].reply+' Use your powers and punch to fight back.';
    const outcome=g.endless?g.score+' points · Floor '+g.floor+' · Best '+save.best:g.finale?'Retry from the battery door':g.savePoint>=0?'Checkpoint · Relay '+(g.savePoint+1):rooms[g.night];
    screenEl.innerHTML=`<section class="endingBox">
      <div class="kicker">${icon(g.endless?'infinity':'flash')} ${g.endless?(g.score>g.record?'New best':'Endless'):'Night '+(g.night+1)}</div>
      <h2>${id===-1?'Out of time':'Lights out'}</h2><p>${cause}</p>
      <div class="result">${outcome}</div>
      <div class="startRow">${btn('retry',g.endless?'New run':'Try again','replay','paint')}${btn('home','Main menu','back','plain')}</div>
      ${btn('settings','Settings','gear','plain')}</section>`;
  },loud?1190:360);
}
function updateHeld(act,on){
  if(on){held.add(act);press(act)}
  else held.delete(act);
  $('pad-'+act)?.classList.toggle('pressed',on);
}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-pad]');
  if(!b||e.button!==0||popup||mode!=='play')return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,b.dataset.pad);
  updateHeld(b.dataset.pad,true);
});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  document.addEventListener(event,e=>{
    const act=fingers.get(e.pointerId);if(!act)return;
    fingers.delete(e.pointerId);updateHeld(act,false);
  });
}
document.addEventListener('click',e=>{
  if(e.detail===0&&e.target.closest('[data-pad]'))press(e.target.closest('[data-pad]').dataset.pad);
});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.play'))e.preventDefault()});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||popup==='relay'||e.target.matches('input')&&e.code!=='Escape')return;
  const k=e.code;
  SFX.init();
  if(mode==='play'&&!popup&&moveKeys[k]){
    e.preventDefault();if(!e.repeat)updateHeld(moveKeys[k],true);return;
  }
  if(e.repeat)return;
  if(k==='Escape'||k==='KeyP'&&mode==='play'){
    e.preventDefault();
    if(popup)closeDialog();else if(mode==='play')pause();else if(!['menu','scare'].includes(mode))home();
    return;
  }
  if(k==='KeyM'&&!popup){action('mute');return}
  if(mode==='play'&&!popup)return;
  const items=Array.from((popup?layer:screenEl).querySelectorAll('button:not(:disabled)'));
  if(['ArrowUp','ArrowDown'].includes(k)&&items.length){
    e.preventDefault();const idx=items.indexOf(document.activeElement);
    items[idx<0?0:(idx+(k==='ArrowDown'?1:-1)+items.length)%items.length].focus();
  }
  if(k==='Enter'&&!document.activeElement.matches('button,input')){
    const primary=(popup?layer:screenEl).querySelector('.paint,.answer:not(.locked)');
    if(primary){e.preventDefault();primary.click()}
  }
});
document.addEventListener('keyup',e=>{if(moveKeys[e.code])updateHeld(moveKeys[e.code],false)});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

