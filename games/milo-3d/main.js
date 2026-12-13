import * as T from 'three'
import {createLodge} from './lodge.js'
import {createArena} from './arena.js'
import {renderMenu,scarves,makeHUD,measureHUD} from './interface.js'
import {Run,prices} from './game.js'
import {audio} from './audio.js'
import {icon} from './art.js'

const $=q=>document.querySelector(q),ui=$('#ui'),canvas=$('#view')
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const key='milo-on-guard-3d-v1'
const stats={best:0,night:0,fish:0,scarf:0,muted:false,follow:false}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved){
  for(const k of ['best','night','fish','scarf'])if(Number.isSafeInteger(saved[k])&&saved[k]>=0)stats[k]=saved[k]
  if(!(prices[stats.scarf]<=stats.fish))stats.scarf=0
  stats.muted=!!saved.muted;stats.follow=!!saved.follow
 }
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(stats))}catch{}}
function record(){
 if(!g)return
 stats.best=Math.max(stats.best,g.stats.points);stats.night=Math.max(stats.night,g.stats.night)
 save()
}
function boot(){
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
 catch{
   $('#loading span').textContent='This game needs WebGL 2. Enable graphics acceleration or use another browser.'
   return
 }
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const lodge=createLodge()
 let arena,hud,frameWidth=0,frameHeight=0
 let mode='title',fromPause=false,preview=0,petUntil=0,lookX=0,lookY=0
 let now=0,last=0,carry=0,notice='',info='',showUntil=-1
 let drag=null,joystick=null,stickX=0,stickY=0,stamp=0
 const held=new Set()
 const board=()=>mode!=='title'&&mode!=='closet'&&(mode!=='how'||fromPause)
 audio.mute(stats.muted)
 function resize(){
  const w=innerWidth,h=innerHeight
  if(w!==frameWidth||h!==frameHeight){
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2750000/(w*h))))
    renderer.setSize(w,h,false)
    frameWidth=w;frameHeight=h
  }
  if(board()){
    if(mode==='playing')arena.resize(w,h,...measureHUD())
    else arena.resize(w,h,h*.1,h*.11)
  }else{
    const {cx,cy,unit}=lodge.resize(w,h,mode==='closet')
    if(mode==='title')Object.assign($('.pet').style,{width:unit*1.97+'px',height:unit*2.68+'px',top:cy-unit*1.48+'px',left:cx-unit+'px'})
  }
 }
 function resetInput(){
  held.clear();drag=joystick=null;stickX=stickY=0
 }
 function toolbar(){
  const on=!!(document.fullscreenElement||document.webkitFullscreenElement)
  function set(action,symbol,label){
   const el=$('[data-action="'+action+'"]')
   if(!el)return
   el.innerHTML=icon(symbol);el.title=label;el.setAttribute('aria-label',label)
  }
  set('full',on?'shrink':'full',on?'Exit fullscreen':'Fullscreen')
  set('sound',stats.muted?'mute':'sound',stats.muted?'Unmute (M)':'Mute (M)')
  set('camera','camera',stats.follow?'Whole house (C)':'Follow Milo (C)')
 }
 function show(next){
  resetInput();mode=next
  const arenaActive=board()
  document.body.dataset.scene=arenaActive?'board':'lodge'
  document.body.dataset.mode=mode
  ui.innerHTML=renderMenu(mode,stats,g,preview,fromPause,notice)
  toolbar()
  if(mode==='playing'){
    hud=makeHUD(ui)
    audio.scene(g.need)
  }else{
    audio.scene(arenaActive?(mode==='pause'||mode==='how'||mode==='quit'?'pause':'stop'):'title')
    lodge.setScarf(scarves[mode==='closet'?preview:stats.scarf][1])
  }
  resize()
  $('#live').textContent=mode==='playing'?'Night '+g.stats.night+'. '+g.hint:$('#heading')?.textContent||'Milo on Guard'
 }
 function say(str,seconds=1.45){info=str;showUntil=g.time+seconds}
 function event(name,n) {
   if(name==='fish'){
     const count=stats.fish;stats.fish+=n;save()
     prices.forEach((p,i)=>{
       if(p>count&&p<=stats.fish){
         notice=scarves[i][0]+' scarf unlocked!'
         audio.sfx('unlock');say(notice,2)
       }
     })
     return
   }
   if(name==='win'||name==='lose'){record();show(name)}
   audio.sfx(name)
 }
 function begin(perk){
   if(!arena)arena=createArena()
   if(perk)g.next(perk)
   else g=new Run(event)
   notice='';fromPause=false;showUntil=-1;carry=0
   show('playing')
   arena.reset(g,scarves[stats.scarf][1],stats.follow)
   audio.sfx('start')
   last=performance.now()
 }
 function act(id) {
   audio.unlock()
   if(!['sound','play','dash','yarn','pet'].includes(id))audio.sfx(id==='back'?'back':'select')
   switch(id) {
    case 'sound':
     stats.muted=!stats.muted;audio.mute(stats.muted);save()
     if(!stats.muted)audio.sfx('select')
     toolbar();break
    case 'full':{
     const el=document.documentElement
     const exit=document.fullscreenElement||document.webkitFullscreenElement
     const fn=exit?document.exitFullscreen||document.webkitExitFullscreen:el.requestFullscreen||el.webkitRequestFullscreen
     if(fn)Promise.resolve(fn.call(exit?document:el)).catch(()=>{})
     break
    }
    case 'pet': {
     petUntil=now+.78;audio.sfx('meow')
     const love=document.createElement('div')
     love.className='love';love.innerHTML=icon('heart')
     $('.pet').replaceChildren(love)
     setTimeout(()=>love.remove(),1000);break
    }
    case 'closet':preview=stats.scarf;fromPause=false;show('closet');break
    case 'equip':
     if(prices[preview]<=stats.fish){stats.scarf=preview;save();audio.sfx('unlock');show('title')}
     break
    case 'how':fromPause=mode==='pause';show('how');break
    case 'back':show(fromPause?'pause':'title');break
    case 'play':begin();break
    case 'camera':
     stats.follow=!stats.follow;arena.setFollow(stats.follow);save();toolbar()
     say(stats.follow?'Following Milo':'Whole house');break
    case 'dash':case 'yarn':if(mode==='playing')g.action(id,input());break
    case 'pause':show('pause');break
    case 'resume':show('playing');last=performance.now();break
    case 'home':show('quit');break
    case 'end':record();show('result');break
    case 'menu':fromPause=false;show('title');break
    default:
     if(id.startsWith('perk')&&mode==='win'&&g.choices[+id.at(-1)])begin(g.choices[+id.at(-1)])
     if(id.startsWith('scarf')){
       preview=+id.at(-1);show('closet')
       if(keyboard)$('[data-action="'+id+'"]').focus()
     }
   }
 }
 function input(){
   const dir=(a,b)=>Number(held.has(a)||held.has(b))
   const x=dir('KeyD','ArrowRight')-dir('KeyA','ArrowLeft'),y=dir('KeyS','ArrowDown')-dir('KeyW','ArrowUp')
   return arena.map(x||stickX,y||stickY)
 }
 function frame(ms){
   const dt=last?Math.max(0,Math.min(.12,(ms-last)/1000)):0
   last=ms;now+=dt
   if(mode==='playing'){
     const dir=input()
     carry+=dt
     while(carry>=1/90&&mode==='playing'){g.step(1/90,dir);carry-=1/90}
     if(mode==='playing')audio.scene(g.need)
     else stamp=0
   }else carry=0
   if(board()){
     if(mode==='playing'||stamp===0){
       arena.update(g,g.time,dt)
       if(mode==='playing')hud(g,arena,g.time<showUntil?info:'')
     }
     if(mode==='playing'||stamp===0)renderer.render(arena.scene,arena.camera)
   }else{
     lodge.update(reduce?1.5:now,dt,now<petUntil,lookX,lookY)
     renderer.render(lodge.scene,lodge.camera)
   }
   stamp=ms
   $('#loading')?.remove()
   requestAnimationFrame(frame)
 }
 let keyboard=false
 function cycle(dir){
  const options=[...ui.querySelectorAll('button:not(.pet)')]
  const i=options.indexOf(document.activeElement)
  options[i<0?0:(i+dir+options.length)%options.length]?.focus({preventScroll:true})
  audio.sfx('move')
 }
 const directions=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return
   const k=e.code
   keyboard=true
   if(k==='Tab')return
   if(![...directions,'Space','KeyE','KeyC','KeyM','KeyP','Escape','Enter','ShiftLeft','ShiftRight','Digit1','Digit2','Digit3'].includes(k))return
   e.preventDefault()
   if(!e.repeat)audio.unlock()
   if(mode==='playing'&&directions.includes(k)){held.add(k);return}
   if(e.repeat)return
   if(k==='KeyM'){act('sound');return}
   if(mode==='playing'){
    if(k==='Escape'||k==='KeyP')act('pause')
    else if(k==='Space'||k.startsWith('Shift'))act('dash')
    else if(k==='KeyE')act('yarn')
    else if(k==='KeyC')act('camera')
    else if(k==='Enter'&&document.activeElement?.dataset.action)act(document.activeElement.dataset.action)
    return
   }
   if(k==='Escape'||k==='KeyP'){
    if(mode==='pause')act('resume')
    else if(mode==='quit')show('pause')
    else if(mode==='how'||mode==='closet')act('back')
    else if(mode==='lose'||mode==='result')act('menu')
    return
   }
   if(k.startsWith('Digit')&&mode==='win'){act('perk'+(+k.at(-1)-1));return}
   if(directions.includes(k)){cycle(['ArrowUp','ArrowLeft','KeyA','KeyW'].includes(k)?-1:1);return}
   if(k==='Space'||k==='Enter'){
     const first={title:'play',how:fromPause?'back':'play',pause:'resume',quit:'resume',lose:'play',result:'play',win:'perk0',closet:'back'}
     act(document.activeElement?.dataset.action||first[mode])
   }
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 function tap(e){
   const target=arena.point(e.clientX,e.clientY,g)
   if(target)g.go(target)
 }
 function steer(e){
   const stick=$('#stick'),rect=stick.getBoundingClientRect(),r=rect.width*.5
   const dx=e.clientX-rect.left-r,dy=e.clientY-rect.top-r
   const d=Math.hypot(dx,dy)
   stickX=d<r*.14?0:dx/d;stickY=d<r*.14?0:dy/d
   const s=Math.min(d,r*.69)
   stick.firstChild.style.transform='translate('+stickX*s+'px,'+stickY*s+'px)'
 }
 window.addEventListener('pointerdown',e=>{
   if(e.button!==0)return
   keyboard=false
   const id=e.target.closest('button')?.dataset.action
   if(id){
    if(id==='dash'||id==='yarn'){e.preventDefault();act(id)}
    return
   }
   if(mode!=='playing')return
   audio.unlock()
   if(e.target.closest('#stick')){
     joystick=e.pointerId;$('#stick').setPointerCapture(joystick);steer(e)
   }else if(e.target._actor){
     e.preventDefault();g.go(e.target._actor)
   }else if(e.target===canvas){
     e.preventDefault();drag=e.pointerId;canvas.setPointerCapture(drag);tap(e)
   }
 })
 ui.addEventListener('click',e=>{
   const button=e.target.closest('button')
   if(!button)return
   const id=button.dataset.action
   if(!e.detail||!['dash','yarn'].includes(id))act(id)
   if(!keyboard)button.blur()
 })
 window.addEventListener('pointermove',e=>{
   if(!board()&&!reduce&&e.pointerType==='mouse'){
     lookX=e.clientX/innerWidth*2-1;lookY=e.clientY/innerHeight*2-1
   }else if(mode==='playing'){
     if(joystick===e.pointerId)steer(e)
     else if(drag===e.pointerId)tap(e)
   }
 })
 function up(e){
   if(e.pointerId===drag)drag=null
   if(e.pointerId===joystick){
     joystick=null;stickX=stickY=0
     const thumb=$('#stick div');if(thumb)thumb.style.transform=''
   }
 }
 function blur(){
   resetInput()
   if(mode==='playing')show('pause')
 }
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,up)
 window.addEventListener('contextmenu',e=>e.preventDefault())
 window.addEventListener('blur',blur)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
 window.addEventListener('resize',()=>{resize();stamp=0})
 for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,toolbar)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();blur()})
 canvas.addEventListener('webglcontextrestored',()=>{stamp=0})
 show('title')
 requestAnimationFrame(frame)
}
let g
boot()
