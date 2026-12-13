import {logo,icon} from './art.js'
import {prices,scoreText} from './game.js'
export const scarves=[
  ['Holly','#ed2439'],['Mint','#05b59d'],['Sky','#358cf4'],
  ['Berry','#f14796'],['Moon','#9860ff'],['Honey','#ff9b17']
]
const btn=(id,content,cls='secondary',label='')=>`<button type="button" class="${cls}" data-action="${id}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${content}</button>`
const round=(id,name,label)=>btn(id,icon(name),'circle',label)
const full=()=>document.fullscreenEnabled||document.webkitFullscreenEnabled
const sound=stats=>round('sound',stats.muted?'mute':'sound',stats.muted?'Unmute (M)':'Mute (M)')
const heroTools=stats=>`<div class="tools">${round('closet','closet','Scarves and records')}${sound(stats)}${full()?round('full','full','Fullscreen'):''}</div>`
const primary=(id,text,name='play')=>btn(id,icon(name)+text,'solid')
const hint=(name,title,desc)=>`<div class="lesson">${icon(name)}<div><b>${title}</b><span>${desc}</span></div></div>`
const action=(id,symbol,label,key)=>btn(id,`${icon(symbol)}<span>${label}</span><kbd>${key}</kbd><i></i>`,'ability '+id,label+' ('+key+')')
const cancel=round('back','close','Close')
const card=(content,extra='')=>`<div class="overlay ${extra}"><section class="card" role="dialog" aria-modal="true" aria-labelledby="heading">${content}</section></div>`
const heading=(title,close=true)=>`<h1 id="heading">${title}</h1>${close?cancel:''}`
export function renderMenu(mode,stats,g,preview,fromPause,notice) {
  if(mode==='title')return `
    <div id="start"><div class="brand">${logo}</div>
      ${primary('play','Play')}
      ${btn('how',icon('help')+'How to play')}
    </div>${heroTools(stats)}
    ${btn('pet','','pet','Pet Milo')}
    <div class="credit">${icon('heart')}Game design by <b>Emma</b></div>`
  if(mode==='how')return card(`
    ${heading('How to play')}
    <p>Keep at least one gift safe until dawn.</p>
    <div class="lessons">
    ${hint('paw','Move Milo','Use WASD, the arrows, or tap the floor.')}
    ${hint('gift','Bump a bandit','Tap a thief to chase it. Catch it before it gets out to save the gift!')}
    ${hint('dash','Pounce','Press Space or tap the bolt to leap over furniture and catch a thief.')}
    ${hint('yarn','Lay a yarn trap','Press E or tap the yarn, then run to stretch a trap across a doorway.')}
    ${hint('fish','Find goldfish','Collect them to unlock new scarves.')}
    ${hint('camera','Switch views','Press C or tap the camera to follow Milo.')}
    </div>
    ${fromPause?primary('back','Got it','tick'):primary('play','Play')}`,'how')
  if(mode==='closet') {
    const remaining=prices[preview]-stats.fish,wearing=preview===stats.scarf
    const samples=scarves.map(([name,color],i)=>btn('scarf'+i,`<span style="background:${color}">${stats.fish<prices[i]?icon('lock'):stats.scarf===i?icon('tick'):''}</span>`,
     'swatch'+(i===preview?' selected':''),name+(stats.fish<prices[i]?' • '+prices[i]+' goldfish':''))).join('')
    return card(`
      ${heading('Milo’s scarves')}
      <div class="records"><span>${icon('fish')}${stats.fish} fish</span><span>${icon('star')}Best ${scoreText(stats.best)}</span></div>
      <h2>${scarves[preview][0]}</h2>
      <div class="samples">${samples}</div>
      <p>${remaining>0?remaining+' more goldfish to unlock':wearing?'Milo is wearing this scarf.':'Ready to wear!'}</p>
      <small>Save all 3 gifts for 2 bonus fish.</small>
      ${remaining>0?primary('play','Play'):wearing?primary('back','Done','tick'):primary('equip','Wear it','tick')}`,'closet')
  }
  const {night,points,stops,rescued,fish}=g.stats
  if(mode==='playing')return `
    <div class="hud">
      <div class="group"><div class="badge night">${icon('moon')}Night ${night}</div>
        <div class="badge parcels" aria-label="3 gifts">${icon('gift').repeat(3)}</div></div>
      <div class="clock badge">${icon('time')}<span></span><i></i></div>
      <div class="group"><div class="badge bank">${icon('star')}<span id="points"></span>${icon('fish')}<span id="fish"></span></div>
        ${round('camera','camera',stats.follow?'Whole house (C)':'Follow Milo (C)')}${round('pause','pause','Pause (Esc)')}</div>
    </div>
    <div id="labels"></div><div id="message" aria-live="polite"></div>
    <div class="feet">
      <div class="keytips"><span>WASD</span> or tap to move</div>
      <div id="stick"><div></div></div>
      <div class="actions">${action('dash','dash','Pounce','Space')}${action('yarn','yarn','Yarn','E')}</div>
    </div>`
  if(mode==='pause')return card(`
    ${heading('Paused',false)}
    <p>Night ${night} · ${g.left} ${g.left===1?'gift':'gifts'} left</p>
    ${primary('resume','Resume')}
    ${btn('how',icon('help')+'How to play')}
    ${btn('home','End run','text')}
    <div class="smalltools">${sound(stats)}${full()?round('full','full','Fullscreen'):''}</div>`)
  if(mode==='quit')return card(`
    ${heading('End this run?',false)}
    <p>Your fish and records will stay.</p>
    ${primary('resume','Keep playing')}
    ${btn('end','End run')}`)
  if(mode==='win')return card(`
    ${heading(night===5?'House saved!':'Night '+night+' clear!',false)}
    <p>${g.left===3?'Perfect! +2 goldfish':g.left+' of 3 gifts saved'} · +${g.bonus} points</p>
    ${notice?'<small>'+notice+'</small>':''}
    <h2>Pick a perk for night ${night+1}</h2>
    <div class="choices">${g.choices.map((perk,i)=>btn('perk'+i,`<kbd>${i+1}</kbd><div><b>${perk.title}</b><span>${perk.desc}</span></div>${icon('next')}`,'choice')).join('')}</div>
    ${btn('end','Finish run','text')}`,'win')
  return card(`
    ${heading(mode==='lose'?'Out of gifts!':'Good work, Milo!',false)}
    <p>Night ${night} · ${scoreText(points)} points</p>
    <div class="results">
      <div>${icon('paw')} ${stops} caught</div><div>${icon('gift')} ${rescued} rescued</div><div>${icon('fish')} ${fish} fish</div>
    </div>
    <h2>${notice||'Best score '+scoreText(stats.best)}</h2>
    ${primary('play','Play again')}
    ${btn('menu',icon('home')+'Main menu')}`)
}

export function makeHUD(ui){
  const el=q=>ui.querySelector(q)
  const time=el('.clock span'),clock=el('.clock'),points=el('#points'),fish=el('#fish')
  const message=el('#message'),layer=el('#labels')
  const gifts=[...ui.querySelectorAll('.parcels svg')]
  const actions=['dash','yarn'].map(id=>[id,el('.ability.'+id)])
  const labels=new Map()
  let nextId=0
  function text(node,value){if(node.textContent!==value)node.textContent=value}
  function tag(target,x,y,cls,title,html=false) {
    let item=labels.get(target)
    if(!item){
      item=document.createElement('div');labels.set(target,item);layer.append(item)
    }
    item.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
    item.className=cls
    if(html){if(item.symbol!==title){item.innerHTML=icon(title);item.symbol=title}}
    else {item.symbol='';text(item,title)}
    item.tick=nextId
    return item
  }
  return (g,arena,info)=>{
    nextId++
    text(points,scoreText(g.stats.points));text(fish,String(g.stats.fish))
    text(time,g.remaining?'0:'+String(Math.ceil(g.remaining)).padStart(2,'0'):'Dawn')
    clock.style.setProperty('--time',g.remaining/g.duration*100+'%')
    clock.classList.toggle('danger',g.remaining<9)
    gifts.forEach((node,i)=>{
      node.classList.toggle('lost',g.gifts[i].lost)
      node.classList.toggle('stolen',!!g.gifts[i].carrier)
    })
    gifts[0].parentNode.setAttribute('aria-label',g.left+' gifts left')
    for(const [id,node] of actions){
      const left=g.player[id]
      node.classList.toggle('waiting',!!left)
      node.style.setProperty('--cd',(left/g[id+'Time']*100).toFixed(1)+'%')
      text(node.lastChild,left?String(Math.ceil(left)):'')
    }
    const msg=info||(!g.remaining?'Last chance! Catch the thief!':g.time<3.1?g.hint:'')
    text(message,msg);message.hidden=!msg
    for(const e of g.thieves) {
      if(e.phase==='out')continue
      const foot=arena.screen(e.x,14,e.y)
      const x=clamp(foot.x,25,innerWidth-25),y=clamp(foot.y,infoTop+18,innerHeight-infoBottom-11)
      const escaping=e.phase==='flee'
      if(Math.abs(x-foot.x)+Math.abs(y-foot.y)>6){
        const item=tag(e,x,y,'offscreen',escaping?'gift':'paw',true)
        item._actor=e
      }else if(escaping||e.phase==='enter'||g.player.track===e){
        const beacon=arena.screen(e.x,escaping?55:35,e.y)
        const item=tag(e,beacon.x,Math.max(infoTop+7,beacon.y-8),escaping?'flag red':'flag',escaping?'!':g.player.track===e?'paw':'!',g.player.track===e&&!escaping)
        item._actor=e
      }
    }
    for(const f of g.effects) {
      if(!f.text||f.kind==='trail')continue
      const u=f.age/f.life,pos=arena.screen(f.x,27+u*24,f.y)
      const item=tag(f,clamp(pos.x,63,innerWidth-63),Math.max(infoTop,pos.y),'popup',f.text)
      item.style.color=f.color;item.style.opacity=Math.min(1,(1-u)*4)
    }
    for(const [target,item] of labels)if(item.tick!==nextId){item.remove();labels.delete(target)}
  }
}
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
let infoTop=65,infoBottom=64
export function measureHUD(){
  infoTop=document.querySelector('.hud').getBoundingClientRect().bottom+7
  infoBottom=innerHeight-document.querySelector('.feet').getBoundingClientRect().top+4
  document.documentElement.style.setProperty('--bottom',infoBottom+'px')
  if(innerWidth/innerHeight<.91)infoBottom+=Math.min(innerWidth*.099,innerHeight*.056)
  return [infoTop,infoBottom]
}
