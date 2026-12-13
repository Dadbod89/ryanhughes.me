import * as T from 'three'
import {createHouse} from './house.js'
import {createMilo} from './milo.js'
import {createBandit,createGift,createFish,createYarn} from './props.js'
import {v,tau,texture,shadow,batch,lighting,snow,clamp} from './studio.js'
import {rng} from './random.js'
const {sin,cos,atan2,exp,PI}=Math
function snowfield(scene){
  const random=rng(82)
  const field=new T.Group()
  scene.add(field)
  const snow=texture(1024,(c,w)=>{
    const g=c.createRadialGradient(512,512,0,512,512,520)
    g.addColorStop(0,'#84c4ff');g.addColorStop(.45,'#456db6');g.addColorStop(1,'#172851')
    c.fillStyle=g;c.fillRect(0,0,w,w)
    for(let i=0;i<4100;i++){
      c.fillStyle=i%5?'#cee8ff40':'#b9ddff93'
      c.beginPath();c.arc(random()*w,random()*w,random()**3*1.43+.27,0,tau);c.fill()
    }
    c.shadowBlur=33;c.shadowColor='#141335';c.fillStyle='#231b40';c.fillRect(284,385,456,254)
    c.shadowBlur=7;c.fillRect(286,387,452,250)
    for(let i=0;i<14;i++){
      c.fillStyle='#93caff';c.shadowColor='#90dcff';c.shadowBlur=8
      const d=i*9
      for(const [x,y] of [[280-d,511],[744+d,511],[512,382-d],[512,643+d]])c.fillRect(x-3,y-3,6,6)
    }
  })
  const plane=new T.Mesh(new T.PlaneGeometry(1080,1080),new T.MeshBasicMaterial({map:snow}))
  plane.rotation.x=-PI/2;plane.position.set(240,-6.3,135);scene.add(plane)
  scene.background=new T.Color(0x172851)
  const dark=new T.MeshStandardMaterial({color:0x183663}),ice=new T.MeshStandardMaterial({color:0x6c9fdb})
  const cone=new T.ConeGeometry(1,1,10)
  for(let i=0;i<75;i++){
    const x=random()*820-170,z=random()*596-164
    if(x>-43 && x<523 && z>-38 && z<340 || Math.abs(x-240)<36||Math.abs(z-135)<39)continue
    const size=12+random()*19
    for(let j=0;j<3;j++){
      const scale=(1-.204*j)*size
      for(const [m,h] of [[dark,.42],[ice,.59]]){
        const a=new T.Mesh(cone,m)
        a.scale.set(scale,scale*1.63,scale)
        a.position.set(x,-6+scale*h+size*.65*j,z)
        field.add(a)
      }
    }
  }
  batch(field)
}
function turn(root,angle,dt){
  let diff=angle-root.rotation.y
  root.rotation.y+=atan2(sin(diff),cos(diff))*(1-exp(-dt*19))
}
function ring(parent,r,width,color){
  const obj=new T.Mesh(new T.RingGeometry(r-width,r,60),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide}))
  obj.rotation.x=-PI/2;parent.add(obj)
  return obj
}
const ray=new T.Raycaster(),ground=new T.Plane(v(0,1,0),0)
const direction={down:0,left:-PI/2,right:PI/2,up:PI}
export function createArena(){
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(22,1,1,16000)
  const house=createHouse()
  scene.add(house.root)
  const key=lighting(scene,540,v(240,0,135),true)
  key.shadow.autoUpdate=false;key.shadow.needsUpdate=true
  snowfield(scene)
  const fall=snow(scene,1100,240,-10,-160,830,178,590,2.45)
  const hero=createMilo()
  hero.root.scale.setScalar(11.6);hero.root.traverse(o=>o.castShadow=false);scene.add(hero.root)
  const shade=shadow(scene,0,0,0,42,31,.65)
  const marker=ring(scene,15,1.6,0xfff6a3),way=ring(scene,8,1.23,0x91ffda)
  const pools={}
  function slot(type,create) {
    const pool=pools[type]??={count:0,list:[]}
    const i=pool.count++
    if(!pool.list[i]){
      const model=create(),obj=model.root||model
      obj.traverse(o=>o.castShadow=false);scene.add(obj)
      pool.list[i]={model,obj,shade:shadow(scene,0,.12,0,34,29,.64)}
    }
    const el=pool.list[i]
    el.obj.visible=el.shade.visible=true
    return el
  }
  const particleMesh=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),280)
  particleMesh.frustumCulled=false
  scene.add(particleMesh)
  const dot=new T.Object3D(),paint=new T.Color()
  function spark(x,y,z,size,col){
    if(particleMesh.count>=280)return
    const i=particleMesh.count++
    dot.position.set(x,y,z);dot.scale.set(size,size*1.33,size)
    dot.updateMatrix();particleMesh.setMatrixAt(i,dot.matrix);particleMesh.setColorAt(i,paint.set(col))
  }
  const string=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),new T.MeshStandardMaterial({color:0xff3171}),110)
  string.frustumCulled=false;scene.add(string)
  const up=v(0,1,0)
  let width,height,portrait,top,bottom,zoom=0,follow=false,yaw=0,focusX=240,focusY=135
  function resize(w,h,ceiling,floor) {
    width=w;height=h;top=ceiling;bottom=floor
    portrait=w/h<.91
    yaw=portrait?PI*.5:0
  }
  // A long focal length keeps the four rooms evenly sized. For the chase
  // view the camera dollies in, widens its lens and follows the player.
  function frameCamera(a,dt){
    zoom+=(Number(follow)-zoom)*(1-exp(-dt*6.7))
    if(Math.abs(Number(follow)-zoom)<.001)zoom=Number(follow)
    const safe=Math.max(height*.45,height-top-bottom)
    const h=portrait?Math.max(302*height/width,462*height/safe):Math.max(520*height/width,257*height/safe)
    const pitch=(portrait?65-zoom*16:52-zoom*10)*PI/180
    const fov=4+zoom*(portrait?38:28)
    const range=h+(Math.max(143,130*height/width)-h)*zoom
    const d=range/(2*Math.tan(fov*PI/360))
    focusX+=(a.x-focusX)*(1-exp(-dt*10))
    focusY+=(a.y-focusY)*(1-exp(-dt*10))
    const baseY=portrait?131:128
    const target=v(240+(focusX-240)*zoom,7*zoom,baseY+(focusY-baseY)*zoom)
    camera.position.copy(target).addScaledVector(v(cos(pitch)*sin(yaw),sin(pitch),cos(pitch)*cos(yaw)),d)
    camera.lookAt(target)
    camera.fov=fov
    camera.near=Math.max(2,d-640)
    camera.far=d+900
    camera.setViewOffset(width,height,0,(bottom-top)*.5,width,height)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function screen(x,h,y) {
    const q=v(x,h,y).project(camera)
    return {x:(1+q.x)*width*.5,y:(1-q.y)*height*.5}
  }
  function map(x,y){return {x:x*cos(yaw)+y*sin(yaw),y:-x*sin(yaw)+y*cos(yaw)}}
  function point(x,y,g){
    // Match taps against the projected volumes, including the raised parcel.
    let nearest,dist=Infinity
    for(const e of g.thieves){
      if(e.phase==='out')continue
      const p=screen(e.x,14,e.y),q=screen(e.x,29,e.y),r=screen(e.x+cos(yaw)*15,14,e.y-sin(yaw)*15)
      const radius=Math.max(20,r.x-p.x)
      const d=Math.hypot(x-p.x,Math.max(0,y-p.y,q.y-y-(e.phase==='flee'?radius*.8:0)))
      if(d<dist && d<radius){nearest=e;dist=d}
    }
    if(nearest)return nearest
    ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
    const p=ray.ray.intersectPlane(ground,v())
    return p&&{x:clamp(p.x,0,480),y:clamp(p.z,0,270)}
  }
  function update(g,t,dt){
    const a=g.player
    frameCamera(a,dt)
    house.update(t);fall(t,dt)
    for(const pool of Object.values(pools))pool.count=0
    particleMesh.count=string.count=0
    const jump=a.jump?Math.sin(PI*a.rush/.26)*34:Math.sin(PI*a.rush/.17)*7
    // The head and ears project beyond Milo's front paws. At the back
    // wall leave space for that overhang, especially in the side view.
    const visualZ=Math.max(a.y,40-8*Math.min(0,a.face.y))
    hero.root.position.set(a.x,.25+jump,visualZ)
    turn(hero.root,atan2(a.face.x,a.face.y),dt)
    hero.update(t,dt,{moving:a.moving,dash:a.rush>0,cameraYaw:yaw})
    shade.position.set(a.x,.3,visualZ);shade.material.opacity=.72-jump*.013
    marker.position.set(a.x,.44,visualZ);marker.material.opacity=.86
    marker.scale.setScalar(1+.05*sin(4*t))
    way.visible=!!a.path.length
    if(way.visible){
      const p=a.path.at(-1)
      way.position.set(p.x,.52,p.y);way.scale.setScalar((a.track?1.87:1)+.11*cos(t*6))
      way.material.color.set(a.track?0xff9d66:0x83ffdc)
    }
    for(const e of g.thieves){
      const el=slot('thief'+e.type,()=>createBandit(e.type))
      const {model,obj,shade}=el
      if(el.owner!==e){obj.rotation.y=direction[e.dir];el.owner=e}
      const out=e.phase==='out'?1-e.wait/.45:0
      const arriving=e.phase==='enter'?Math.min(1,(.75-e.wait)*5):1
      const p=e.path[0]
      const angle=p?atan2(p.x-e.x,p.y-e.y):direction[e.dir]
      turn(obj,angle,dt)
      obj.position.set(e.x,0,e.y)
      obj.scale.setScalar(10.65*arriving)
      model.update(t,dt,{moving:e.wait<=0,carrying:e.phase==='flee',stun:e.stun>0,out})
      shade.position.set(e.x,.17,e.y);shade.material.opacity=.7*(1-out)
    }
    for(const gift of g.gifts){
      if(gift.lost)continue
      const {obj,shade}=slot('gift'+gift.type,()=>createGift(gift.type))
      const {x,y}=gift.carrier||gift,carried=!!gift.carrier
      shade.position.set(x,.15,y);shade.visible=!carried
      obj.position.set(x,(carried?32:1)+.81*sin(t*3+x),y)
      obj.rotation.y=yaw+.27*sin(t*1.66+y)
      obj.scale.setScalar(carried?14:18)
      for(let i=0;i<4;i++){
        const angle=t*1.6+i*PI*.5
        spark(x+cos(angle)*13,obj.position.y+12+sin(t*2.4+i)*9,y+sin(angle)*13,1.38*(.6+.39*sin(3.6*t+i)),0xffef87)
      }
    }
    for(const fish of g.snacks){
      const {obj,shade}=slot('fish',createFish)
      obj.position.set(fish.x,10+sin(4*t)*2,fish.y)
      obj.rotation.set(-.83,yaw+.46*sin(3*t),sin(2*t)*.17,'YXZ')
      obj.scale.setScalar(17.5);shade.position.set(fish.x,.13,fish.y);shade.material.opacity=.36
      spark(fish.x+cos(t*2)*9,12+sin(4*t)*3,fish.y+sin(t*2)*9,1.4,0xfff7a3)
    }
    for(const trap of g.traps){
      const {obj,shade}=slot('ball',createYarn)
      obj.position.set(trap.x,6,trap.y)
      obj.rotation.y=t*.86
      obj.scale.setScalar(12+g.skills.wide*2)
      shade.position.set(trap.x,.15,trap.y)
      const aura=slot('aura',()=>ring(scene,1,.06,0xff75bd))
      aura.obj.position.set(trap.x,.58,trap.y);aura.obj.scale.setScalar(g.radius)
      aura.obj.material.opacity=.68+.18*cos(t*4);aura.shade.visible=false
      for(let i=1;i<trap.thread.length;i++){
        const p=trap.thread[i-1],q=trap.thread[i]
        const dir=v(q.x-p.x,0,q.y-p.y),len=dir.length()
        dot.quaternion.setFromUnitVectors(up,dir.normalize())
        dot.position.set((p.x+q.x)*.5,1.53,(p.y+q.y)*.5)
        dot.scale.set(1.29,len+.88,1.29);dot.updateMatrix()
        string.setMatrixAt(string.count++,dot.matrix)
      }
    }
    for(const f of g.effects) {
      const u=f.age/f.life,r=f.kind==='trail'?4:24
      for(let i=0;i<(f.kind==='trail'?3:15);i++) {
        const angle=i*2.399,reach=r*u*(.66+.52*sin(i*3.7))
        spark(f.x+reach*cos(angle),5+(f.kind==='trail'?3:20)*(1-u)*(1+u*2.5),f.y+reach*sin(angle),2*(1-u),i%3?f.color:'#fff8dc')
      }
    }
    particleMesh.instanceMatrix.needsUpdate=string.instanceMatrix.needsUpdate=true
    if(particleMesh.instanceColor)particleMesh.instanceColor.needsUpdate=true
    for(const {list,count} of Object.values(pools))for(let i=count;i<list.length;i++)list[i].obj.visible=list[i].shade.visible=false
  }
  function reset(g,scarf,close){
    focusX=g.player.x;focusY=g.player.y;follow=close;zoom=+close
    hero.setScarf(scarf);hero.root.rotation.y=yaw
    g.player.face={x:sin(yaw),y:cos(yaw)}
  }
  return {scene,camera,resize,update,point,screen,reset,map,setFollow:value=>{follow=value}}
}
