// World measurements are in station units. The player origin is between the feet.
const ground=535, stageHeight=680, bayWidth=1200;
function stationPlan(g){
  const count=g.endless?2:[2,2,3,3,4][g.night];
  let state=g.seed;
  const roll=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)};
  const put=(group,x,y,extra={})=>{const obj={x,y,...extra};g[group].push(obj);return obj};
  const platform=(x,y,w,travel=0)=>put('platforms',x,y,{w,base:y,travel,phase:roll(5)});
  const spark=(x,y)=>put('stuff',x,y,{kind:'spark',key:g.stuff.length});
  const tape=(x,y,i)=>{const id=g.night*3+i;if(!g.endless&&!inList('files',id))put('stuff',x,y,{kind:'tape',id})};
  const web=x=>put('webs',x,ground);
  const coil=(x,w=100,pulse=false)=>put('coils',x,ground,{w,pulse,phase:roll(4),active:true});
  const enemy=(id,x,y=ground,r=150)=>{
    if((id===2&&g.route[2]===1)||(id===3&&g.route[3]===1))return;
    put('enemies',x,id===2?y-215:y,{id,x0:x,y0:y,r,state:'idle',dir:-1,t:0,fired:false,scared:false});
  };
  const relay=(x,y,kind)=>put('relays',x,y,{kind,index:g.relays.length,done:false});
  if(g.finale){
    g.width=2730;g.exit=2550;
    for(const x of [340,718,980,1450,1660,1910,2190,2370])spark(x,ground-(x===718||x===1450||x===2190?188:53));
    for(const x of [475,1170,1980])web(x);
    for(const [x,h] of [[676,86],[1390,121],[2140,112]]){
      platform(x,ground-h,102).solid=true;
    }
    return;
  }
  // Hand-built traversals. Replaying shuffles module order, wiring and patrols.
  const layouts=[[0,1],[2,3],[4,2,1],[3,5,4],[1,4,5,3]][g.night].slice();
  if(g.night>0&&roll(2))layouts.reverse();
  const boss=[1,1,2,3,1][g.night];
  g.width=count*bayWidth+550;g.exit=g.width-166;
  let tapeNo=0;
  for(let j=0;j<count;j++){
    const b=bayWidth*j;
    const kind=g.endless?roll(6):layouts[j];
    const puzzle=g.endless?roll(3):[[0,1],[2,0],[1,0,2],[2,1,0],[0,2,1,roll(3)]][g.night][j];
    const who=g.endless?1+roll(3):j===0?boss:1+roll(Math.max(1,Math.min(3,g.night)));
    const high=(x,y)=>{if(tapeNo<3)tape(b+x,y-45,tapeNo++);else spark(b+x,y-45)};
    if(kind===0){
      spark(b+280,ground-56);
      platform(b+333,409,293);relay(b+500,409,puzzle);
      platform(b+724,277,209);high(837,277);
      enemy(1,b+862,ground,135);
    }else if(kind===1){
      platform(b+126,406,220);high(238,406);
      platform(b+425,278,228);relay(b+546,278,puzzle);
      platform(b+737,410,188,39);
      coil(b+465,118);spark(b+800,ground-48);
      enemy(who,b+850,ground,143);
    }else if(kind===2){
      platform(b+170,404,209);spark(b+271,361);
      platform(b+447,313,157,38);
      platform(b+682,232,244);high(806,232);
      relay(b+590,ground,puzzle);
      enemy(who,b+308,ground,118);coil(b+840,107,true);
    }else if(kind===3){
      platform(b+191,418,153,31);spark(b+259,361);
      platform(b+412,301,195);high(505,301);
      platform(b+683,415,247);relay(b+822,415,puzzle);
      coil(b+384,149,true);enemy(who,b+655,ground,114);
    }else if(kind===4){
      platform(b+152,413,191);
      platform(b+427,309,189,34);
      platform(b+691,247,254);relay(b+823,247,puzzle);
      high(567,ground);spark(b+259,366);
      enemy(who,b+633,ground,190);coil(b+271,104);
    }else{
      platform(b+99,395,194);high(194,395);
      platform(b+356,292,245);relay(b+477,292,puzzle);
      platform(b+709,393,196);spark(b+784,349);
      enemy(who,b+284,ground,156);coil(b+561,130,true);
      enemy(g.night===4?3:2,b+876,ground,126);
    }
    if((g.night>=2||g.endless)&&kind!==5)enemy(j%2?1:2,b+1012,ground,82);
    if(j!==count-1||g.night>1)web(b+1110);
    if(g.night===0||g.night===1)spark(b+991,ground-55);
  }
  if(!g.endless&&tapeNo<3){platform(count*bayWidth+8,409,183);tape(count*bayWidth+98,364,tapeNo)}
  if(g.night>=2||g.endless)enemy(g.night===2?2:1,count*bayWidth+125,ground,96);
  if(g.endless)for(let i=0;i<6;i++)spark(220+i*375,ground-58);
}
// Foreground art is kept separate from the distant, parallax rooms.
function catwalk(p){
  const w=p.w;
  const rivet=(x,y)=>`<circle cx="${x}" cy="${y}" r="3" fill="#bcb4d7" stroke-width="1.8"/>`;
  return `<svg viewBox="0 0 ${w} 50" width="${w}" height="50" stroke-linecap="round" stroke-linejoin="round" stroke="#0c0b17" stroke-width="4" overflow="visible">
    ${p.solid?`<g><path d="M3 12H99V${ground-p.y}H3Z" fill="#232036"/><path d="M12 22V${ground-p.y-4}M90 22V${ground-p.y-4}" stroke="#69617d" stroke-width="8"/><path d="M25 66L51 42L77 66L51 56Z" fill="#ffe552"/><path d="M25 -28L51 -49L77 -28L51 -36Z" fill="#ffe552" class="marker"/></g>`:p.travel?`<path d="M24 -96V101M${w-24} -96V101" stroke="#252137" stroke-width="9"/><path d="M22 -96V101M${w-26} -96V101" stroke="#827b9e" stroke-width="2"/>`:`<path d="M10 16L37 49H53L37 18M${w-9} 16L${w-37} 46H${w-50}L${w-39} 16" fill="#312a46"/><path d="M29 13Q${w*.33} 71 ${w*.61} 24Q${w*.84} 41 ${w-27} 6" fill="none" stroke-width="5"/>`}
    <path d="M5 0L${w-5} 0L${w} 7L${w-4} 26L6 27L1 19Z" fill="#393650"/>
    <path d="M5 0H${w-5}L${w-2} 9L3 11Z" fill="${p.travel?'#82f4ed':'#b9b2d6'}" stroke-width="3"/>
    <path d="M7 1H${w-9}" stroke="#fcf4ff" stroke-width="2"/>
    <path d="M21 14H${w-18}" stroke="#201d36"/>
    ${Array.from({length:Math.floor((w-53)/22)},(_,i)=>`<path d="M${27+22*i} 13h12l-7 10H${20+22*i}Z" fill="${p.travel?'#6ce4de':'#e6b446'}" stroke="none"/>`).join('')}
    ${rivet(12,19)}${rivet(w-12,18)}
  </svg>`;
}
function cabinet(r){
  return `<svg viewBox="-60 -147 120 147" overflow="visible" fill="none" stroke="#0b0a15" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">
  <path d="M-29 -57Q-67 -50 -51 -17Q-43 -2 -16 -14M31 -49Q64 -32 28 -14" stroke-width="8"/>
  <path d="M-34 -97L30 -98L40 -89V-4L-39 -3V-84Z" fill="#585577"/>
  <path d="M-28 -89H27L31 -39L-29 -38Z" fill="#191626" stroke-width="3"/>
  <path d="M-11 -94L-10 -104H8L11 -94" fill="currentColor" stroke-width="4"/>
  ${r.done?'<path d="M-15 -61L-4 -49L18 -78" stroke="currentColor" stroke-width="7"/>':'<path d="M1 -82H17L4 -66L14 -67L-12 -45L-6 -60H-17Z" fill="currentColor" stroke="none"/>'}
  <path d="M-21 -30H20M-21 -22H20M-21 -14H20" stroke-width="4"/>
  <g class="marker">${r.done?'':`<path d="M-15 -132L15 -133L0 -113Z" fill="currentColor" stroke-width="4"/>`}</g></svg>`;
}
function mesh(i){
  return `<svg viewBox="0 0 95 535" stroke-linejoin="round" overflow="visible">
    <path d="M9 -9H84V540H8Z" fill="#ff246e35"/>
    ${Array.from({length:4},(_,j)=>`<path d="M${13+j*22} -20Q${j%2?96:-10} 103 ${30+j*11} 256T${21+j*14} 540" fill="none" stroke="#1b0d21" stroke-width="14"/>`).join('')}
    <path d="M13 0L81 70L8 132L83 207L13 298L81 386L11 458L68 539M75 -3L15 72L82 137L7 213L81 296L10 385L82 461L19 538" stroke="#500c33" stroke-width="9" fill="none"/>
    <path d="M13 0L81 70L8 132L83 207L13 298L81 386L11 458L68 539M75 -3L15 72L82 137L7 213L81 296L10 385L82 461L19 538" stroke="#ff4268" stroke-width="3" fill="none"/>
    <path d="M13 344L4 302L35 314L48 276L63 315L94 300L81 340L87 375L57 366L36 385L25 360L7 376Z" fill="#1c1022" stroke="#090510" stroke-width="4"/>
    <path d="M46 322Q30 297 22 317Q17 334 47 352L45 340L56 334L48 327L57 310Q65 305 73 316Q81 327 50 351L60 334L55 327L61 308Z" fill="#ff495a"/>
    </svg>`;
}
function exitArt(open,finale){
  return `<svg viewBox="0 0 180 221" fill="none" stroke="#0c0a16" stroke-width="6" stroke-linejoin="round">
    <path fill="#37314e" d="M5 222L8 43L35 19H146L173 46L175 221Z"/>
    <path fill="${open?'#a6f7d7':'#151222'}" d="M25 221L27 55L41 41H140L154 56V220Z"/>
    ${open?'<path fill="#fcffdb" stroke="none" d="M41 220V62L130 51L149 218Z"/><path fill="#50465e" d="M29 54L82 65L80 204L27 220Z"/>':Array.from({length:8},(_,i)=>`<path d="M31 ${56+i*21}L150 ${57+i*21}" stroke="#5a5575" stroke-width="13"/>`).join('')}
    ${finale?'<path fill="#473355" stroke-width="3" d="M89 125Q75 111 91 97Q111 83 119 107L128 129L116 126L112 120L110 126L122 144L128 162L116 162L115 193H106L102 163L94 191L86 189L89 161L81 160L90 133L74 126L65 108L70 105L81 119Z"/>':''}
    <rect x="47" y="2" width="88" height="35" rx="4" fill="#161426" stroke-width="4"/>
    <text x="90" y="28" fill="${open?'#86ffc4':'#ff7980'}" stroke="none" text-anchor="middle" font-family="Boogaloo" font-size="25">${open?(finale?'KIT':'EXIT'):'LOCKED'}</text>
  </svg>`;
}
function coilArt(w){
  return `<svg viewBox="0 0 ${w} 52" width="${w}" height="52" stroke="#0b0a17" stroke-width="4" overflow="visible"><path d="M0 54L6 34L${w-6} 33L${w} 54Z" fill="#514766"/>
    ${Array.from({length:Math.floor(w/17)},(_,i)=>`<path d="M${i*17+7} 36v-12" stroke="#bbb0cb" stroke-width="6"/>`).join('')}
    <path class="discharge" d="M0 32${Array.from({length:11},(_,i)=>'L'+(w/11*(i+1))+' '+(i%2?27:6+(i*17)%10)).join('')}" fill="none" stroke="#ff8098" stroke-width="5"/>
    <path d="M7 46H${w-7}" stroke="currentColor" stroke-dasharray="12 6"/></svg>`;
}
function bayArt(index,night){
  const x=index*bayWidth;
  return `<div class="girder" style="left:${x-28}px"><div class="bayMark">${two(index+1)}</div></div>
  <div class="conduit" style="left:${x}px;width:1200px"><svg viewBox="0 0 1200 210" fill="none" stroke="#0d0b18" stroke-linecap="round">
  <path stroke-width="20" d="M0 84Q196 -8 332 56Q525 138 634 12Q785 97 992 61Q1104 35 1200 134"/>
  <path stroke-width="8" d="M0 135Q237 -20 297 93T631 32Q771 126 966 42Q1116 -12 1200 73"/>
  <path stroke-width="10" d="M0 91Q89 242 259 47M651 0Q856 198 1103 -32M756 -9Q964 224 1188 104"/>
  <path stroke-width="3" stroke="#504762" d="M53 61Q189 13 326 56M381 66Q506 108 607 31M1110 65L1185 115"/>
  </svg></div>`;
}
function mountStation(g){
  const at=(o,cls,body,style='')=>`<div class="prop ${cls}" style="left:${o.x}px;top:${o.y}px;${style}">${body}</div>`;
  const enemyHTML=g.enemies.map(e=>at({x:e.x0,y:e.y0},'enemy enemy'+e.id,`<div>${character(e.id)}</div><b>!</b>`)).join('');
  const stuffHTML=g.stuff.map(s=>at(s,'loot '+s.kind,icon(s.kind==='spark'?'flash':'tape'))).join('');
  $('stationWorld').style.width=g.width+'px';
  $('stationWorld').innerHTML=`
    ${Array.from({length:Math.ceil(g.width/bayWidth)+1},(_,i)=>bayArt(i,g.night)).join('')}
    <div class="deck"></div>
    <div id="gate" class="prop" style="left:${g.exit}px;top:${ground}px"></div>
    ${g.platforms.map(p=>at(p,'ledge',catwalk(p))).join('')}
    ${g.relays.map(r=>at(r,'cabinet',cabinet(r))).join('')}
    ${g.webs.map((w,i)=>at(w,'mesh',mesh(i))).join('')}
    ${g.coils.map(h=>at(h,'coil',coilArt(h.w))).join('')}
    ${stuffHTML}${enemyHTML}
    <div id="playerShade"></div>
    <div id="player"><div id="keeper">${dioda()}</div><div id="spider">${twisted()}</div></div>`;
  $('distance').style.width=(g.width+2800)+'px';
  $('distance').innerHTML=Array.from({length:Math.ceil(g.width/bayWidth)+3},(_,i)=>`<div class="paintedBay" style="left:${(i-1)*bayWidth}px">${roomImg(g.night)}</div>`).join('');
  for(const [key,cls] of Object.entries({platforms:'ledge',relays:'cabinet',webs:'mesh',coils:'coil',stuff:'loot',enemies:'enemy'})){
    const nodes=$('stationWorld').getElementsByClassName(cls);
    g[key].forEach((obj,i)=>{obj.el=nodes[i]});
  }
  for(const r of g.relays)r.el.classList.toggle('fixed',r.done);
  for(const w of g.webs)w.el.hidden=!!w.broken;
  for(const s of g.stuff)s.el.hidden=!!s.gone;
  for(const e of g.enemies)e.el.hidden=!!e.gone;
  repaintDoor(g);
}
function repaintDoor(g){
  g.unlocked=g.relays.every(r=>r.done);
  $('gate').innerHTML=exitArt(g.unlocked,g.finale);
  $('gate').classList.toggle('open',g.unlocked);
}
