import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const v=(x,y,z)=>new T.Vector3(x,y,z)
export const tau=Math.PI*2
export const clamp=T.MathUtils.clamp
export function texture(size,draw,h=size) {
  const c=document.createElement('canvas')
  c.width=size;c.height=h
  draw(c.getContext('2d'),size,h)
  const t=new T.CanvasTexture(c)
  t.anisotropy=4
  t.colorSpace=T.SRGBColorSpace
  return t
}
let shade
export function shadow(parent,x,y,z,w,d,opacity=.5) {
  if(!shade)shade=texture(128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [r,a] of [[0,1],[.3,.82],[.6,.36],[.85,.07],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,color:0x290e22,transparent:true,opacity,depthWrite:false}))
  m.rotation.x=-Math.PI/2
  m.position.set(x,y,z);parent.add(m)
  return m
}
export function lighting(scene,size,center,game=false) {
  const sky=new T.HemisphereLight(game?0xfff4ef:0xfff2ff,game?0xd3a1c2:0xe4a4a1,game?1.85:1.55)
  const key=new T.DirectionalLight(game?0xffe5bf:0xffe1bc,game?1.95:2.28)
  const edge=new T.DirectionalLight(0x98caff,game?.7:2.05)
  key.position.copy(center).addScaledVector(v(-.64,1,.78),size)
  edge.position.copy(center).addScaledVector(v(.35,.6,-1),size)
  key.target.position.copy(center);edge.target.position.copy(center)
  scene.add(sky,key,edge,key.target,edge.target)
  key.castShadow=true
  const r=size*.54
  Object.assign(key.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.01,far:size*3})
  key.shadow.mapSize.set(1536,1536)
  key.shadow.normalBias=size*.0009;key.shadow.bias=-.00017
  key.shadow.radius=3
  return key
}
// Bake fixed decorations with the same finish into a single buffer.
export function batch(group) {
  const piles=new Map()
  group.updateWorldMatrix(true,true)
  const inverse=group.matrixWorld.clone().invert()
  group.traverse(o=>{
    if(!o.isMesh||o.material.map||o.material.transparent||o.material.vertexColors||Array.isArray(o.material))return
    const key=o.material.type+'_'+o.castShadow+'_'+o.receiveShadow+'_'+o.material.side+'_'+o.material.roughness
    if(!piles.has(key))piles.set(key,[])
    piles.get(key).push(o)
  })
  for(const list of piles.values()){
    if(list.length<2)continue
    const mats=list[0].material.clone()
    mats.vertexColors=true;mats.color.set(0xffffff)
    const pieces=list.map(o=>{
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
      g.deleteAttribute('uv')
      const colors=new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i)
      g.setAttribute('color',new T.BufferAttribute(colors,3))
      o.removeFromParent()
      return g
    })
    const obj=new T.Mesh(mergeGeometries(pieces),mats)
    obj.castShadow=list[0].castShadow;obj.receiveShadow=list[0].receiveShadow
    group.add(obj)
  }
}
export function snow(parent,n,x,y,z,w,h,d,s) {
  const points=new Float32Array(n*3)
  for(let i=0;i<points.length;i+=3) {
    points[i]=(Math.random()-.5)*w
    points[i+1]=Math.random()*h
    points[i+2]=Math.random()*d
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(points,3))
  const flakes=new T.Points(g,new T.PointsMaterial({map:texture(32,c=>{
    const g=c.createRadialGradient(16,16,1,16,16,16)
    g.addColorStop(0,'white');g.addColorStop(.55,'#fffffff1');g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(0,0,32,32)
  }),color:0xdffaff,opacity:.9,transparent:true,size:s,depthWrite:false}))
  parent.add(flakes);flakes.position.set(x,y,z)
  return (t,dt)=>{
    for(let i=0;i<points.length;i+=3){
      points[i+1]-=dt*h*(.06+(i%13)*.005)
      points[i]+=dt*w*.019*Math.sin(t*.55+i*4)
      if(points[i+1]<0)points[i+1]+=h
    }
    g.attributes.position.needsUpdate=true
  }
}
