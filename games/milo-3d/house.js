import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rng } from './random.js'

// Coordinates match the original floor plan. The second movement axis is world Z.
const partitions = [
  [8, 101, 40], [101, 101, 41], [194, 101, 19],
  [267, 101, 19], [338, 101, 41], [432, 101, 40],
  [8, 152, 62], [122, 152, 27], [194, 152, 19],
  [267, 152, 52], [371, 152, 20], [435, 152, 37]
];
const sides = [205, 267].flatMap(x =>
  [[x, 26, 8, 29], [x, 93, 8, 12], [x, 164, 8, 29], [x, 231, 8, 32]]
);

export const walls = [
  [0, 0, 480, 26], [0, 263, 480, 7], [0, 26, 8, 237], [472, 26, 8, 237],
  ...partitions.map(([x, y, w]) => [x, y, w, 15]), ...sides,
  [12, 28, 32, 25], [47, 26, 47, 10], [180, 26, 20, 15],
  [89, 56, 68, 17], // sofa and tea table
  [275, 26, 197, 10], [335, 57, 70, 20], // kitchen
  [15, 166, 61, 18], [15, 184, 43, 34], [122, 166, 27, 9],
  [161, 228, 29, 18], // bedroom
  [275, 166, 44, 11], [399, 153, 60, 34], [419, 187, 20, 9],
  [329, 211, 46, 20] // music room
];

export const spots = [
  [59, 67], [177, 76], [309, 66], [437, 72],
  [89, 207], [184, 198], [304, 207], [430, 222],
  [122, 92], [358, 92], [42, 244], [379, 250]
];

const tau = 2 * Math.PI
const walnut = '#603442', timber = '#984c38', cedar = '#bb6840', honey = '#dc8d4f'
const brass = '#e8a444', gold = '#ffc455', cream = '#ffe7ad', ivory = '#fff0d3'
const pine = '#17634e', holly = '#329363', berry = '#df2940', rose = '#fe5450'
const sky = '#a2dcff', ink = '#38253a'

// Wood grain, woven motifs and soft contact lighting are baked into a single
// floor material. It's also the surface on which the moving shadows fall.
function floorTexture(random) {
  const sheet = document.createElement('canvas')
  sheet.width = 1920
  sheet.height = 1080
  const c = sheet.getContext('2d')
  c.scale(4,4)
  const pick = a => a[Math.floor(random()*a.length)]
  function rect(x,z,w,d,color,r=0) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x,z,w,d,r)
    c.fill()
  }
  function ellipse(x,z,w,d,color,angle=0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x,z,w,d,angle,0,tau)
    c.fill()
  }
  function diamond(x,z,r,color) {
    c.save()
    c.translate(x,z)
    c.rotate(Math.PI/4)
    rect(-r,-r,r*2,r*2,color)
    c.restore()
  }
  function wash(x,z,w,d,color) {
    c.save()
    c.translate(x,z)
    c.scale(w,d)
    const gradient = c.createRadialGradient(0,0,0,0,0,1)
    gradient.addColorStop(0,color)
    gradient.addColorStop(1,color.slice(0,7)+'00')
    rect(-1,-1,2,2,gradient)
    c.restore()
  }
  function shadow(x,z,w,d,spread=6) {
    for (let i=1; i<=8; i++) {
      const size = spread * i/8
      rect(x-size,z-size,w+size*2,d+size*2,'#210e2f14',size+2)
    }
  }
  function boards(x,z,w,d,palette) {
    rect(x,z,w,d,'#633140')
    for (let i=0; i<d; i+=9) {
      const depth = Math.min(9,d-i)
      for (let k=0; k<w;) {
        const len = Math.min(k===0 ? 12+random()*37 : 34+random()*24,w-k)
        if(len>.5 && depth>.5) {
          rect(x+k+.21,z+i+.23,len-.42,depth-.46,pick(palette),.35)
          rect(x+k+.65,z+i+.36,len-.9,.42,'#ffdc9b44')
          for (let j=0; j<10; j++) {
            const a = x+k+random()*len
            const b = z+i+random()*depth
            const line = Math.min(3+random()*19,x+k+len-a)
            ellipse(a+line/2,b,line/2,.08+random()*.21,pick(['#ffddab17','#6a204219']))
          }
          if (len>12 && random()>.42) {
            const a = x+k+5+random()*(len-10)
            ellipse(a,z+i+depth*.6,2.8,.74,'#65233225')
            ellipse(a+.3,z+i+depth*.6,1.4,.38,'#7234413a')
          }
        }
        k+=len
      }
    }
  }
  boards(0,0,480,270,['#b16c4f','#ac614b','#b16751','#b36346','#bd6f51'])
  boards(8,26,201,83,['#d98752','#c97449','#dc8953','#d27d53'])
  boards(8,159,201,104,['#b5726c','#ad6760','#b5695c','#c17969'])
  boards(271,159,201,104,['#b76749','#b46547','#ad5f46','#b96c51'])
  rect(272,26,200,84,'#80777a')
  for(let i=0; i<20; i++) for(let j=0;j<8;j++) {
    const x = 272+i*10, z = 26+j*10.5
    rect(x+.27,z+.27,9.46,9.96,(i+j)%2 ? '#b4d4be':'#f0d3a4',.7)
    rect(x+.7,z+.4,8.6,.48,'#fffed270')
  }
  function rug(x,z,w,d,[edge,stripe,base,design]) {
    const cx=x+w/2, cz=z+d/2
    shadow(x,z+1,w,d,3)
    for (let j=3; j<d-2; j+=2) {
      rect(x-2.3-random(),z+j,4,1.1,stripe)
      rect(x+w-1,z+j,3.3+random(),1.1,stripe)
    }
    rect(x,z,w,d,edge,4)
    rect(x+1,z+1,w-2,d-2,stripe,3.5)
    rect(x+2,z+2,w-4,d-4,base,3)
    rect(x+5,z+5,w-10,d-10,design,2)
    rect(x+5.7,z+5.7,w-11.4,d-11.4,base,1.5)
    for (let i=7; i<w-5; i+=6) for (const s of [-1,1]) diamond(x+i,cz+s*(d/2-3.5),.72,stripe)
    for (let j=7; j<d-5; j+=6) for (const s of [-1,1]) diamond(cx+s*(w/2-3.5),z+j,.72,stripe)
    for (let i=0; i<8; i++) {
      c.save()
      c.translate(cx,cz)
      c.rotate(i*tau/8)
      diamond(0,d*.21,d*.068,design)
      diamond(0,d*.21,d*.042,base)
      c.restore()
    }
    diamond(cx,cz,d*.104,design)
    diamond(cx,cz,d*.074,base)
    diamond(cx,cz,d*.036,design)
    for (const sign of [-1,1]) {
      const xx=cx+sign*w*.33
      for (const k of [-1,1]) diamond(cx+sign*(w/2-9),cz+k*(d/2-9),2,design)
      for (const k of [-1,1]) diamond(xx,cz+9*k,2,design)
      diamond(xx,cz,4,design)
      diamond(xx,cz,2,base)
    }
  }
  rug(48,44,120,53,['#782738','#ffc378','#b43145','#d2564f'])
  rug(311,46,119,47,['#215359','#f9cb85','#32857c','#65aa90'])
  rug(60,181,107,69,['#673566','#f6bd9e','#a55586','#c57c99'])
  rug(298,186,113,61,['#273858','#e6ad68','#325781','#5984a3'])

  // Two perpendicular hallway runners, with a gold paw at their crossing.
  function runner(x,z,w,d) {
    for (const [inset,color] of [[0,walnut],[.7,brass],[1.7,'#7a2032'],[4.1,'#ed8d55'],[4.65,'#ac2d42']])
      rect(x+inset,z+inset,w-2*inset,d-2*inset,color)
  }
  runner(222,20,36,246)
  runner(5,118,470,32)
  rect(226.65,117,26.7,34,'#ac2d42')
  for (let x=30;x<460;x+=15) if (Math.abs(x-240)>20) {
    diamond(x,134,3.5,'#c64548')
    diamond(x,134,1.35,'#eb8953')
    for (const z of [121,147]) diamond(x,z,.65,cream)
  }
  for (let z=44;z<258;z+=15) if(Math.abs(z-134)>20) {
    diamond(240,z,3.5,'#c64548')
    diamond(240,z,1.35,'#eb8953')
    for (const x of [225,255]) diamond(x,z,.65,cream)
  }
  for (const [r,color] of [[23,walnut],[22.3,brass],[20.8,'#81283a'],[18.8,'#ffae68'],[18,'#c13443']])
    ellipse(240,134,r,r,color)
  for(let i=0;i<20;i++) diamond(240+15.4*Math.sin(i*tau/20),134+15.4*Math.cos(i*tau/20),.75,'#ffaf62')
  ellipse(240,137,6.7,4,cream)
  ellipse(240,135,4.2,4,cream)
  for (const dir of [-1,1]) {
    ellipse(240+dir*8,132,2.3,3,cream,dir*.5)
    ellipse(240+dir*3,127.5,2.4,3.35,cream,dir*.17)
  }

  for (const [x,z,w,d] of walls) shadow(x,z,w,d,9)
  for (const [x,z,w,d] of walls.slice(4)) {
    shadow(x+1,z-1,w,d,3)
    shadow(x+2,z-3,w,d,5)
  }
  for(const [x,z] of [[4,134],[476,134],[240,266]]) wash(x,z,34,34,'#8bc8ff93')
  for(const [x,z] of [[70,39],[150,65],[67,175],[338,220],[429,186],[370,70]])
    wash(x,z,47,35,'#ffc05769')
  for(const [x,z] of [[112,23],[177,23],[342,25],[96,268],[368,268]])
    wash(x,z,49,46,'#9dafff63')
  const texture = new T.CanvasTexture(sheet)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

// Most of the scene never moves. Pack each material into one indexed geometry
// at construction, so even the little books and bulbs share a single draw.
function scenery(root) {
  const shape = new T.Object3D(), normalMatrix = new T.Matrix3()
  const color = new T.Color(), p = new T.Vector3(), n = new T.Vector3()
  const cube = new T.BoxGeometry()
  const sphere = new T.SphereGeometry(1,10,7), bead = new T.SphereGeometry(1,7,5)
  const cylinder = new T.CylinderGeometry(1,1,1,14)
  const rounded = new Map()
  function batch() { return {position:[], normal:[], color:[], index:[]} }
  const solid = batch(), light = batch(), flares = []
  function add(g,x,y,z,w,h,d,paint,rotation,bright) {
    const target = bright ? light : solid
    color.set(paint)
    shape.position.set(x,y,z)
    shape.rotation.set(...(rotation || [0,0,0]))
    shape.scale.set(w,h,d)
    shape.updateMatrix()
    normalMatrix.getNormalMatrix(shape.matrix)
    const offset = target.position.length/3
    const {position,normal} = g.attributes
    for (let i=0; i<position.count; i++) {
      p.fromBufferAttribute(position,i).applyMatrix4(shape.matrix)
      n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix)
      const occlusion = bright ? 1 : Math.min(1,.64+.028*Math.max(p.y,0))
      target.position.push(p.x,p.y,p.z)
      target.normal.push(n.x,n.y,n.z)
      target.color.push(color.r*occlusion,color.g*occlusion,color.b*occlusion)
    }
    if(g.index) for(const index of g.index.array) target.index.push(offset+index)
    else for(let i=0;i<position.count;i++) target.index.push(offset+i)
  }
  function box(x,y,z,w,h,d,c,r=0,rot,lit) {
    if (!r) return add(cube,x,y,z,w,h,d,c,rot,lit)
    const key=[w,h,d,r].join('/')
    if (!rounded.has(key)) rounded.set(key,new RoundedBoxGeometry(w,h,d,1,r))
    add(rounded.get(key),x,y,z,1,1,1,c,rot,lit)
  }
  function ball(x,y,z,w,h,d,c,rot,lit) {
    add(w>1.8 ? sphere : bead,x,y,z,w,h,d,c,rot,lit)
  }
  function disc(x,y,z,r,h,c,rot,lit) {
    add(cylinder,x,y,z,r,h,r,c,rot,lit)
  }
  function cone(x,y,z,rt,rb,h,c,rot,lit) {
    add(new T.CylinderGeometry(rt,rb,h,18),x,y,z,1,1,1,c,rot,lit)
  }
  function wire(points,r,c,lit) {
    const path = new T.CatmullRomCurve3(points.map(xyz=>new T.Vector3(...xyz)))
    add(new T.TubeGeometry(path,Math.max(8,points.length*3),r,5),0,0,0,1,1,1,c,null,lit)
  }
  function hoop(x,y,z,r,t,c,rot,lit) {
    add(new T.TorusGeometry(r,t,7,24),x,y,z,1,1,1,c,rot,lit)
  }
  function star(x,y,z,r,c,rot,lit) {
    const path = new T.Shape()
    for(let i=0;i<10;i++) {
      const angle = i*Math.PI/5, len = r*(i%2?.46:1)
      path[i?'lineTo':'moveTo'](Math.sin(angle)*len,Math.cos(angle)*len)
    }
    path.closePath()
    const g = new T.ExtrudeGeometry(path,{bevelEnabled:false,depth:r*.21})
    add(g,x,y,z,1,1,1,c,rot,lit)
  }
  function glow(x,y,z,r,c) { flares.push({x,y,z,r,c}) }
  function finish() {
    for (const batch of [solid,light]) {
      const geometry = new T.BufferGeometry()
      for(const name of ['position','normal','color']) {
        geometry.setAttribute(name,new T.Float32BufferAttribute(batch[name],3))
        batch[name].length=0
      }
      geometry.setIndex(batch.index)
      batch.index.length=0
      const material = batch===solid ? new T.MeshStandardMaterial({vertexColors:true,roughness:.78}) :
        new T.MeshBasicMaterial({vertexColors:true})
      const mesh = new T.Mesh(geometry,material)
      mesh.castShadow = mesh.receiveShadow = batch===solid
      root.add(mesh)
    }
    rounded.clear()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const context = canvas.getContext('2d')
    const gradient = context.createRadialGradient(32,32,0,32,32,32)
    for (const [u,a] of [[0,1],[.12,.74],[.25,.34],[.5,.12],[1,0]])
      gradient.addColorStop(u,'rgba(255,255,255,'+a+')')
    context.fillStyle = gradient
    context.fillRect(0,0,64,64)
    const material = new T.MeshBasicMaterial({
      map:new T.CanvasTexture(canvas), transparent:true, depthWrite:false,
      opacity:.65, blending:T.AdditiveBlending
    })
    const lamps = new T.InstancedMesh(new T.PlaneGeometry(),material,flares.length)
    flares.forEach(({x,y,z,r,c},i)=>{
      shape.position.set(x,y+1,z+.85)
      shape.rotation.set(-.91,0,0)
      shape.scale.set(r*2,r*2,1)
      shape.updateMatrix()
      lamps.setMatrixAt(i,shape.matrix)
      lamps.setColorAt(i,color.set(c))
    })
    root.add(lamps)
    const full = lamps.instanceColor.array.slice()
    lamps.instanceColor.setUsage(T.DynamicDrawUsage)
    return t => {
      const colors = lamps.instanceColor.array
      for(let i=0;i<colors.length;i+=3) {
        const strength = .95+.41*Math.cos(3.5*t+i*.81)+.13*Math.cos(t*6+i*.53)
        for(let j=i;j<i+3;j++) colors[j]=strength*full[j]
      }
      lamps.instanceColor.needsUpdate=true
    }
  }
  return {box,ball,disc,cone,wire,hoop,star,glow,finish}
}

export function createHouse() {
  const root = new T.Group()
  const random = rng(31877)
  const {box,ball,disc,cone,wire,hoop,star,glow,finish} = scenery(root)
  const floor = new T.Mesh(new T.PlaneGeometry(480,270), new T.MeshStandardMaterial({
    map:floorTexture(random), roughness:.95
  }))
  floor.rotation.x = -Math.PI/2
  floor.position.set(240,0,135)
  floor.receiveShadow = true
  root.add(floor)

  const flat = [-Math.PI/2,0,0]
  const bulbs = ['#ff6d4e','#ffe489','#75ffe1','#ffe184','#ff9d5a','#88d6ff']
  function bulb(x,y,z,i,r=1.15) {
    const color=bulbs[i%bulbs.length]
    ball(x,y,z,r,r*1.17,r,color,null,true)
    glow(x,y,z,r*5,color)
  }
  function garland(x,z,y,w,repeats) {
    const span=w/repeats
    for(let i=0;i<repeats;i++) {
      const xx=x+i*span
      const arc = u=>y-4*Math.sin(u*Math.PI)
      const samples = [0,.25,.5,.75,1]
      wire(samples.map(u=>[xx+span*u,arc(u),z]),.48,ink)
      for(let j=0;j<6;j++) {
        const u=(j+.5)/6
        bulb(xx+span*u,arc(u)-1.3,z,j+i,1.2)
      }
    }
  }
  function bow(x,y,z,s=1) {
    for(const sign of [-1,1]) {
      ball(x+sign*2*s,y+.3*s,z,2.5*s,1.85*s,.88*s,rose,[0,0,sign*.4])
      box(x+sign*1.4*s,y-2*s,z,1.65*s,4*s,.75*s,berry,.25,[0,0,sign*.38])
    }
    ball(x,y,z+.7*s,1.25*s,1.35*s,1.1*s,berry)
  }
  function wreath(x,y,z,r) {
    hoop(x,y,z,r,2,pine,[-.36,0,0])
    for(let j=0;j<18;j++) {
      const a=j*tau/18, u=Math.sin(a)*r, v=Math.cos(a)*r
      ball(x+u,y+v,z+1-v*.36,1.75,2.15,1.85,j%2?holly:pine,[0,0,-a+.3])
      if(j%3===1) ball(x+u,y+v+.7,z+2.5-v*.36,1,1,1,j%2?rose:gold)
    }
    bow(x,y+r,z+1,.98)
  }
  function lantern(x,y,z) {
    disc(x,y+.5,z,2.4,1.4,walnut)
    disc(x,y+3,z,1.95,4.2,'#fff3a6',null,true)
    cone(x,y+6,z,.85,2.85,2,brass)
    ball(x,y+7.3,z,.7,.8,.7,gold)
    glow(x,y+4.2,z,11,'#ffbb53')
  }
  function lamp(x,y,z) {
    disc(x,y+.55,z,3.65,1,brass)
    disc(x,y+4.5,z,.8,9,brass)
    ball(x,y+3,z,2.4,2.1,2.4,'#a83845')
    cone(x,y+11,z,4.1,6.3,7.5,'#ffcb69',null,true)
    disc(x,y+14.8,z,4.3,.64,brass)
    disc(x,y+15.2,z,3.5,.3,'#fff3be',null,true)
    disc(x,y+7.3,z,6.46,.7,brass)
    ball(x,y+15.6,z,1,.88,1,gold)
    glow(x,y+14,z,18,'#ffb855')
  }
  function plant(x,y,z,r) {
    cone(x,y+r*.45,z,.85*r,.6*r,r,'#ce613b')
    disc(x,y+.97*r,z,.95*r,r*.26,'#f49654')
    for(let i=0;i<8;i++) {
      const a=i*Math.PI*.25
      const rot=[0,Math.PI/2-a,1-i%2*.4,'YXZ']
      ball(x+Math.cos(a)*r*.6,y+r*1.53,z+Math.sin(a)*r*.6,.38*r,.95*r,.44*r,i%2?holly:pine,rot)
    }
    for(const [dx,dz] of [[0,.3],[-.4,-.3],[.4,-.3]])
      ball(x+dx*r,y+2*r,z+dz*r,r*.35,r*.42,r*.35,rose)
  }
  function books(x,y,z,w,h,rows) {
    box(x,y+h/2,z,w,h,9,walnut,.64)
    const palette=['#5ab5b2','#eca345','#b03949','#6c84b8','#e17846','#408c6d','#ebcd86']
    for(let i=0;i<rows;i++) {
      const yy=y+1.5+i*h/rows
      box(x,yy-.4,z+.8,w,1.3,10,cedar,.38)
      for(let j=2;j<w-3;) {
        const bh = h/rows-(1.75+random()*3)
        const bw = 1.33+random()*1.6
        const xx = x-w/2+j+bw*.5
        box(xx,yy+bh/2,z+3.45,bw,bh,4,palette[Math.floor(random()*palette.length)])
        box(xx,yy+bh*.65,z+5.51,bw-.28,.5,.4,brass)
        j+=bw+.43
      }
    }
    for(const side of [-1,1]) box(x+side*(w/2-.8),y+h/2,z+1.2,1.95,h,9,timber,.32)
    box(x,y+h,z+1,w+2,2.2,11.3,cedar,.65)
  }
  function table(x,z,w,d,h) {
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const xx=x+sx*(w/2-3),zz=z+sz*(d/2-3)
      box(xx,h/2,zz,3,h,3,timber,.6)
      box(xx,1.25,zz,3.25,2.5,3.25,walnut,.32)
    }
    box(x,h-3.5,z,w-2.5,4,d-2.5,timber,.65)
    box(x,h-1.2,z,w,2.4,d,cedar,.85)
    box(x,h-.4,z,w-.9,.85,d-.9,honey,.4)
  }

  // A slab and cutaway timber frame with snow resting on the outer ledges.
  box(240,-6,141,481,11.8,259,walnut,3)
  box(240,-2.6,141,482,3,260,cedar,1)
  box(240,20,19,480,40,11,walnut,1.1)
  for (let i=0;i<48;i++) {
    const x=i*10+5
    box(x,21,24,9.7,38,2.9,i%3?'#aa5941':'#9d4b3f',.43)
  }
  box(240,3,24,480,6,4,timber,.65)
  box(240,40,19,483,4,14,cedar,.95)
  box(240,42.4,18,484,2.6,12,'#e9f5ff',1.3)
  for(let x=1;x<480;) {
    const width = 5+8*random()
    ball(Math.min(x+width*.5,482-width),43,20,width,.95+1.1*random(),4.7,'#e5f3ff')
    x+=width*1.5
  }
  function windowFrame(x,y,width,height) {
    box(x,y,26,width+5,height+4,3.4,walnut,.8)
    box(x,y,28,width,height,.8,'#254f9c',0,null,true)
    box(x,y-height*.26,28.5,width,height*.48,.45,'#4a8bec',0,null,true)
    for(let i=0;i<10;i++) {
      ball(x+(random()-.5)*width,y+(random()-.5)*height,29,.54,.55,.53,sky,null,true)
    }
    for(const sign of [-1,1]) {
      box(x+sign*width*.5,y,29,2,height+1,2.1,honey,.3)
      box(x,y+sign*height*.5,29,width+3,2.1,2.3,honey,.3)
    }
    box(x,y,29.4,1.45,height,1.8,cedar,.3)
    box(x,y,29,width,1.35,1.8,cedar,.3)
    box(x,y-height*.5,30,width+6,2.1,5,ivory,.7)
    glow(x,y,30,width*.66,'#77c9ff')
  }
  windowFrame(116,21,31,23)
  windowFrame(183,21,27,23)
  for(const x of [4,209,271,476]) {
    box(x,20,22,8.6,42,11,timber,.85)
    box(x,40,22,10,4,13,honey,.8)
  }
  // North entrance and door hardware.
  box(240,19,25,43,38,4,walnut,1)
  box(240,17,27,34,34,2.3,'#18514d',1)
  for(let i=0;i<5;i++) box(227.4+i*6.3,17,28,6,32,1.1,'#227262',.25)
  box(240,37,27,44,3,5,honey,.7)
  box(240,1.1,28,37,2.1,6,brass,.6)
  for(const sign of [-1,1]) {
    box(240+sign*18.5,17,27,3,36,5,cedar,.6)
    box(240+sign*7.4,7.5,29,12.5,9,1,pine,.42)
  }
  ball(253,15.5,30,1.7,1.7,1.7,gold)
  wreath(240,22.3,31.4,7.2)
  garland(6,30,42,200,5)
  garland(213,30,42,54,1)
  garland(274,30,42,199,5)

  function partition(x,z,w,d) {
    const cx=x+w/2, cz=z+d/2
    box(cx,4.35,cz,w,8.7,d,walnut,.75)
    box(cx,6.2,cz,w-.65,5.2,d+.2,timber,.46)
    box(cx,8,cz,w+1,1.3,d+1,honey,.46)
    box(cx,9.3,cz,w+1.25,2.1,d+1.25,cedar,.6)
    box(cx,10.2,cz,w-1.6,.55,d-1.6,timber,.25)
    const horizontal=w>d
    const post=horizontal?9:8.5
    for(const sign of [-1,1]) {
      const xx=horizontal ? cx+sign*(w/2-4) : cx
      const zz=horizontal ? cz : cz+sign*(d/2-4)
      box(xx,5.4,zz,horizontal?post:w+1.5,10.8,horizontal?d+1.6:post,timber,.8)
      box(xx,11,zz,horizontal?post+.6:w+2.2,1.7,horizontal?d+2.3:post+.55,honey,.57)
    }
  }
  for(const [x,z,w] of partitions) partition(x,z,w,15)
  for(const side of sides) partition(...side)
  for(const x of [209,271]) {
    for(const z of [51,189,235]) lantern(x,11.8,z)
  }
  // The three other entrances have frosted blue sills and long welcoming steps.
  for(const side of [-1,1]) {
    const x=240+side*236
    for (const [z,d] of [[71,99],[210.5,113]]) {
      box(x,7,z,8,14,d,timber,.9)
      box(x,13,z,10,2,d,cedar,.7)
      box(x+side*1.4,14.3,z,7.8,2.5,d-3,'#deebff',1.25)
    }
    for(const z of [116,153]) {
      box(x,7.8,z,10,16,9,walnut,1)
      box(x,16,z,11.5,2.1,10,honey,.74)
      lantern(x,16.8,z)
    }
    for(let j=0;j<3;j++) {
      box(x+side*(2+5*j),-1.9*j-.69,134,6.1,2.1,29,'#5275a8',.68)
      box(x+side*(4.4+j*5),-1.9*j+.25,134,1.35,.67,29,sky,.32)
    }
    glow(x-side*2,3,134,19,'#60baff')
    const cx=240+side*129
    box(cx,2.4,266.5,222,4.8,7.5,timber,.72)
    box(cx,5,266.5,223,1.44,8,cedar,.62)
    box(cx,5.8,268,222,1.7,5.7,'#c4e4ff',.8)
    box(240+side*19,4.2,266.5,8.5,8.4,9,walnut,.8)
    box(240+side*19,8.4,266.5,9.6,1.8,10,honey,.7)
    lantern(240+side*19,9.15,266.5)
    garland(cx-103,272,5.5,206,5)
  }
  for(let j=0;j<3;j++) {
    box(240,-1.95*j-.8,266+5*j,29,2,6.1,'#5275a8',.68)
    box(240,-1.95*j+.1,268.2+5*j,29,.67,1.35,sky,.32)
  }
  glow(240,3,265,19,'#69baff')

  // Small swags of holly on the four longer walls along the hall.
  for(const [x,z,w] of partitions.slice(0,6)) {
    if(w<30) continue
    for(let i=0;i<12;i++) {
      const xx=x+4+i*(w-8)/11, zz=z+6+Math.sin(i*Math.PI/11)*3
      ball(xx,12,zz,2.9,1.8,2.3,i%2?pine:holly,[0,i%2?.4:-.4,0])
      if(i%3===1) ball(xx,13.5,zz+1,1.13,1.13,1.13,i%2?rose:gold)
    }
    bow(x+w/2,13.7,z+10)
  }

  // Living room. The tree's ornaments follow the radius of each bough.
  function fir(x,z) {
    cone(x,4,z,7.4,6,8,'#af4334')
    disc(x,7.5,z,8.2,2,honey)
    for(let i=0;i<3;i++) {
      const r=18.7-i*4.2, y=9+i*11, h=21-i
      cone(x,y+h/2,z,.95,r,h,['#135348','#14684e','#258454'][i])
      const count=14-i*2
      for(let k=0;k<count;k++) {
        const a=k*tau/count+i*.21, u=Math.sin(a), v=Math.cos(a)
        const yy=y+1.65*Math.sin(a*4)+2.6
        ball(x+u*r*.72,yy,z+v*r*.72,3.5,4.6,r*.32,k%2?'#217353':pine,[.7,a,0,'YXZ'])
        const rr=r*(1-(yy-y)/h)+.6
        const xx=x+u*rr,zz=z+v*rr
        if(k%2) {
          const color=[berry,'#ff8946',gold,'#4bbbe4'][(k+i)%4]
          ball(xx,yy+1.5,zz,2.18,2.29,2.18,color)
          ball(xx-.67,yy+3,zz+.85,.63,.53,.63,ivory,null,true)
        } else bulb(xx,yy+.72,zz,k+i)
      }
    }
    star(x,53,z,7.3,brass,[-.7,0,0])
    star(x,53.7,z+.85,6.1,'#ffdf65',[-.7,0,0],true)
    glow(x,55,z+1,16,'#ffcd56')
  }
  fir(28,41)
  books(149,0,30,27,31,3)
  plant(188,0,36.5,6.2)

  const flames=[]
  function fireplace(x) {
    box(x,15,29,45,30,8.7,'#7b3336',.55)
    box(x,12.4,33,28,21,2.4,'#391e2a',.55)
    box(x,1.7,32,48,3.4,12,walnut,.83)
    for(let row=0;row<6;row++) {
      for(let col=0;col<5;col++) {
        if(row<4 && col>0 && col<4) continue
        box(x+(col-2)*9,4.85+row*4.21,33,8.75,4.05,3.35,
          ['#b64435','#b5553a','#943635'][Math.floor(random()*3)],.62)
      }
    }
    box(x,19.6,34,27,2,2,honey,.4)
    for(const sign of [-1,1]) box(x+sign*13.7,11,34,1.6,18.1,2.3,honey,.35)
    box(x,28.6,31,48,3.8,13,cedar,.76)
    box(x,30.2,31,49,1.25,13.5,honey,.56)
    for(const sign of [-1,1]) {
      const xx=x+sign*17
      box(xx,22.8,36,4.7,10,2,berry,.84,[0,0,.15])
      box(xx-1.58,18.8,36,7.6,4,2.6,rose,1.1)
      box(xx+.5,27,36,6,3,2.7,ivory,.55)
      disc(xx,33,31,1.65,5,ivory)
      ball(xx,36.6,31,.9,1.8,.9,gold,null,true)
      glow(xx,36.6,32,8,'#ffb245')
    }
    const flame = new T.SphereGeometry(1,9,8)
    const p = flame.getAttribute('position')
    for(let i=0;i<p.count;i++) {
      const taper = 1-.76*p.getY(i)
      p.setXYZ(i,p.getX(i)*taper,p.getY(i),p.getZ(i)*taper)
    }
    const fireColors = ['#ffdd45','#ff7e2d'].map(color=>new T.MeshBasicMaterial({color}))
    for (let i=0;i<7;i++) {
      const fire = new T.Mesh(flame,fireColors[i%2])
      fire.position.set(x+(i-3)*3.12,7,36.2-(i%2)*.92)
      fire.scale.set(2.62,4.6,2)
      root.add(fire)
      flames.push(fire)
    }
    for(const sign of [-1,1]) {
      disc(x+sign*4.2,5.05,37,1.52,12.7,'#702b29',[0,0,Math.PI*.5+sign*.2])
    }
    glow(x,10,38,25,'#ff8029')
    glow(x,7,37,13,'#ffac21')
  }
  fireplace(70)
  function couch(x,z) {
    const dark='#18545c', mint='#36a597', teal='#21817c'
    for(const dir of [-1,1]) for(const step of [-1,1])
      box(x+dir*18,2,z+step*6,3,4,3,walnut,.5)
    box(x,5,z,46,5.8,17,dark,2)
    box(x,11,z-6.8,46,13,6,teal,2.6)
    for(let j=-1;j<=1;j++) {
      const xx=x+j*12.5
      box(xx,8.3,z+2.1,12.7,4.3,13,mint,1.7)
      box(xx,13.33,z-4.5,13,10.6,5.8,mint,2.1,[-.18,0,0])
      ball(xx,13.8,z-1.8,.89,.89,.5,teal)
    }
    for(const dir of [-1,1]) {
      const xx=x+dir*20.9, inner=x+dir*13.55
      box(xx,9.4,z+.4,6.3,9.8,17.7,teal,2.83)
      box(inner,13.5,z+2.4,9.8,9.8,4.1,dir===1?rose:gold,1.65,[-.43,0,-dir*.22])
      star(inner,14.1,z+4.4,2.7,cream,[-.42,0,.3])
    }
  }
  couch(112,64)
  table(148,64,17,17,10)
  lamp(148,10,63)

  // Kitchen. Jade cupboards, stove, copper kettle and a cherry-red fridge.
  const jade='#2e8578', sea='#5ea99a', frost='#bddbe1', enamel='#b12736'
  box(373,21,25,196,34,3,'#efe1c3')
  box(359,7,30.5,166,14,10,jade)
  for(let j=0;j<8;j++) {
    const x=286+j*20.8
    box(x,7.5,35.6,20.1,12,2.3,sea,.71)
    box(x,7.5,36.5,16.2,8,.9,jade,.29)
    ball(x+7,10.5,37.2,1,.97,.8,brass)
    if(j!==2 && j!==3 && j!==5) {
      box(x,30,29,20.3,15,8,jade,.84)
      box(x,30,33,17.6,12.8,2,sea,.54)
      box(x,30,34,14,9,.72,jade,.37)
      ball(x+(j%2?-6.4:6.4),26.4,34.7,1,1,.86,brass)
    }
  }
  box(360,14.8,31,169,2.65,13.6,cream,.75)
  windowFrame(338,29,34,16)
  box(338,16.3,32,25,.5,9.5,'#789aae',.26)
  box(338,16.6,32,21,.5,7.8,'#385d78',.3)
  wire([[331,16,29],[331,21,29],[334,22,29],[335,20,31]],.82,brass)
  for(let i=0;i<3;i++) {
    const x=288+8*i, h=5+(i%2)*2
    disc(x,16+h/2,32,3,h,[rose,jade,'#ac6239'][i])
    disc(x,16+h,32,3.15,.8,cream)
    ball(x,17+h,32,1,.81,1,brass)
  }
  box(390,36,28,11,9,6.3,'#5b7382',.8)
  box(390,31,29,21,3.7,9,'#6d8995',.7)
  box(390,29.3,29,21,1.3,10,'#b7d3d7',.56)
  box(386,8,32.5,30,16.8,11,ink,.8)
  box(386,8,37.8,25,9,1.5,'#58617c',.4)
  box(386,10.8,39,21,1.56,1.3,frost,.43)
  for(let i=0;i<4;i++) {
    const x=375.2+7.1*i
    disc(x,16.5,32,2.9,.66,'#776b68')
    ball(x,14.1,38.3,1.2,1.2,1.2,frost)
  }
  ball(392,20,34,5.3,4.2,4.85,berry)
  disc(392,23.2,34,3.7,1,walnut)
  cone(386.7,21.1,34,1.53,2.1,6,rose,[0,0,.75])
  wire([[388,22,34],[389,27,34],[395,27,34],[397,21,34]],.9,walnut)
  plant(426,16,35.4,3.24)
  box(456,19.2,29,28,38.4,16,enamel,2)
  for(const [y,h] of [[11.8,23],[31.4,14.5]]) {
    box(456,y,35,27.8,h,6.5,berry,1.95)
    box(447,y+1,38.85,2,h*.57,2.4,ivory,.87)
  }
  box(459,14,38.5,9,10,.57,ivory,.2,[0,0,-.18])
  for(const y of [12,14,16]) box(459,y,39,5,.53,.6,'#956a6c')
  ball(458.6,18.6,39.2,1.36,1.36,1.36,sea)
  star(462,31,38.5,3.2,gold,[0,0,-.36])

  table(370,67,70,19.5,11)
  box(370,11.5,67,62,.88,19,enamel,.3)
  for(let i=0;i<16;i++) for(let j=0;j<5;j++) {
    if ((i+j)%2===1) box(340.96+i*3.87,11.98,59.3+j*3.85,3.86,.2,3.84,'#ed7653')
  }
  for(const x of [348,392]) {
    disc(x,12.4,67,6.44,.69,cream)
    disc(x,12.8,67,5.02,.32,'#f8cd87')
    disc(x,13,67,4.41,.28,ivory)
    for(const dx of [-8.5,8.5]) box(x+dx,12.42,67,1.15,.78,9.3,frost,.38)
  }
  cone(370,14,67,7.3,4.6,3.7,jade)
  for(const [dx,dz,y,c] of [[-3,-2,16,rose],[2.6,-1.6,16.5,holly],[0,2.45,16,gold],[-.4,.2,19,berry]])
    ball(370+dx,y,67+dz,2.96,2.8,2.85,c)
  for(let i=0;i<3;i++) for(const side of [-1,1]) {
    const x=349+i*21,z=67+side*9
    box(x,5,z,12,2.8,6,timber,.78)
    box(x,6.6,z,11,2.2,5.67,walnut,.67)
    box(x,8.2,z+3*side,12,6.8,2.4,cedar,.79)
    for(const sign of [-1,1]) box(x+sign*4.67,3,z,2.1,6,2.1,timber,.36)
  }

  // Bedroom with a patchwork quilt and a small reading nook.
  function bed(x,z) {
    box(x,5.8,z,42,8.7,50,walnut,1.5)
    box(x,10.1,z-24,41,19.6,3.6,cedar,1.2)
    box(x,10.5,z-22.5,35.6,15,2.8,timber,1.3)
    box(x,10.5,z,40.6,5,48,'#f7d8b9',2.25)
    for (const sign of [-1,1]) {
      box(x+sign*9.25,14,z-15.2,17.9,5.9,11.9,ivory,2.6,[-.18,0,0])
      for(const dir of [-1,1]) {
        const h = dir===-1 ? 21 : 12
        const xx=x+sign*19, zz=z+dir*23.3
        box(xx,h/2,zz,4,h,4,timber,.67)
        ball(xx,h,zz,2.7,2.85,2.7,honey)
        disc(xx,h-3,zz,2.55,.95,brass)
      }
    }
    box(x,11.6,z+7,41,7.2,31,'#594595',1.46)
    for(let i=0;i<5;i++) for(let j=0;j<4;j++) {
      const xx=x-16+i*8, zz=z-3.6+j*7
      box(xx,15,zz,8.16,2.2,7.1,(i+j)%2?'#9270c7':'#6355ad',.85)
      if(i===0 || i===4) star(xx,16.06,zz,1.64,cream,flat)
    }
    disc(x,16.2,z+7,9.6,.42,'#534593')
    disc(x-.7,16.55,z+7,7.4,.35,'#ffdb81')
    disc(x+2.4,16.8,z+5.1,6.37,.27,'#534593')
    star(x+3.6,17,z+5.5,3,cream,flat)
    box(x,15.8,z-7.7,42,4.7,7.1,'#f18497',2.25)
    box(x,18.1,z-6.35,40,.4,1.34,'#ffd3bb',.16)
    box(x,8.4,z+24,38,7.4,3.4,cedar,.8)
    box(x,11.7,z+24,39,1.66,4.1,honey,.72)
  }
  bed(36.5,192.5)
  table(67.5,175,16,18,11)
  box(67.5,6,175.5,15,8,16,timber,.6)
  box(67.5,6,183.5,13,5.6,1.3,cedar,.5)
  ball(67.5,6,184.3,1.3,1.3,1,brass)
  lamp(67.5,11,175)
  books(135.5,0,170,27,20,2)
  garland(122,177,21,27,1)
  function armchair(x,z) {
    const velvet='#b02a55', salmon='#f56678'
    for(const dir of [-1,1]) for(const sign of [-1,1])
      box(x+dir*10,2,z+sign*6,3,4,3,walnut,.55)
    box(x,5.7,z,28,7.4,18,velvet,2.45)
    box(x,12,z-6.5,28,15.5,7,velvet,3.5,[-.17,0,0])
    box(x,14,z-5.1,23,11,6,salmon,2.6,[-.17,0,0])
    box(x,9,z+2.3,19,4.7,14,salmon,2.2)
    for(const dir of [-1,1]) box(x+dir*11.4,9.5,z+1.2,6.3,8.6,16.4,'#e2435e',2.8)
    // A toy bear seated on the cushion.
    const tan='#d48a4b', soft='#ffca7c'
    ball(x,15,z+2,4.4,5.2,3.4,tan)
    ball(x,15,z+4,3.2,4.1,2,soft)
    ball(x,21,z+1,5.95,5.35,5,tan)
    for(const dir of [-1,1]) {
      ball(x+dir*4.1,24.7,z,2.66,2.48,2.2,tan)
      ball(x+dir*4.1,25.4,z+1.32,1.53,1.5,1.38,'#a45535')
      ball(x+dir*2.3,23.7,z+4.65,.81,.85,.76,ink)
      ball(x+dir*4.15,12.9,z+6.55,2.15,2.36,2.2,tan)
      ball(x+dir*4.15,13.4,z+7.96,1.42,1.6,1.4,soft)
      ball(x+dir*4.65,15.6,z+2.4,1.92,3.35,1.75,tan,[-.5,0,dir*.16])
    }
    ball(x,21.75,z+5.42,2.52,2.07,1.6,soft)
    ball(x,22.6,z+6.82,1.1,.8,.7,ink)
    bow(x,17.6,z+5,.65)
  }
  armchair(175.5,237)

  // Music room. An upright piano has an open score and ebony accidentals.
  function book(x,y,z,w,tilt) {
    const depth=w*.54
    for (const side of [-1,1]) {
      const xx=x+side*w*.25, rot=[tilt,0,side*.075]
      const cs=Math.cos(tilt), sn=Math.sin(tilt)
      box(xx,y,z,w*.5,1.35,depth,'#8f3637',.33,rot)
      box(xx,y+1.1*cs,z+1.1*sn,w*.48,1.35,depth-.61,ivory,.45,rot)
      for(let i=-1;i<=1;i++) {
        const offset=i*depth*.19
        box(xx,y+1.85*cs-offset*sn,z+1.85*sn+offset*cs,w*(.23+.12*random()),.26,.42,'#845951',0,rot)
      }
    }
  }
  function piano(x,z) {
    const cherry='#713440', lacquer='#4e2737'
    box(x,12.5,z-5,59,25,16,lacquer,1.27)
    box(x,15,z+2,57,16,4,cherry,.5)
    box(x,24.5,z-3.4,60,2.6,16,cherry,.9)
    box(x,20.6,z+4.7,52,.75,.81,brass,.3)
    box(x,13.2,z+9.4,60,4.35,13,walnut,.87)
    box(x,15.3,z+9,55.7,.87,11.6,ink,.33)
    for(let i=0;i<21;i++) {
      const xx=x-25.2+i*2.52
      box(xx,15.92,z+9.4,2.27,1.37,10.24,ivory,.22)
      if(![2,6].includes(i%7)) box(xx+1.23,17,z+7,1.43,1.75,6.7,ink,.23)
    }
    for(let i=-1;i<=1;i++) box(x+i*3.5,2,z+10,1.76,.85,6,brass,.29)
    for(const sign of [-1,1]) {
      box(x+sign*28,8,z+13,3.7,15.97,5,cherry,.65)
      box(x+sign*28,16,z+9.6,4.12,3.4,12,cherry,.75)
      box(x+sign*28,2,z+13,4.13,2.46,5.2,brass,.5)
      disc(x+sign*21,26.3,z-4,3,1,brass)
      disc(x+sign*21,29,z-4,1.46,5.2,ivory)
      ball(x+sign*21,32.7,z-4,.87,1.73,.88,'#ffb448',null,true)
      glow(x+sign*21,32,z-4,10,'#ff9742')
    }
    book(x,22.6,z+5,19,.9)
    for(const k of [-1,1]) for(const j of [-1,1])
      box(x+k*8,3.7,z+21+j*2.4,2.2,7.4,2.1,lacquer,.32)
    box(x,7.2,z+21,21,2.4,8.9,lacquer,.65)
    box(x,9,z+21,21.4,2.96,9.4,berry,1.37)
  }
  piano(429,170)
  books(297,0,171,44,21,2)
  garland(275,178,21,44,1)
  table(352,221,46,20,11)
  lamp(337,11,220)
  book(353,11.85,222,16,0)
  for(let j=0;j<3;j++) {
    const x=367,z=219,y=11.8+2.6*j, rot=[0,j*.33-.21,0]
    box(x,y,z,10.5,2.5,7.43,['#276e88','#b53542','#4f7b66'][j],.48,rot)
    box(x,y,z,9.54,1.22,7.51,cream,.31,rot)
  }
  const twinkle=finish()
  function update(t) {
    twinkle(t)
    for (let i=0;i<flames.length;i++) {
      const wave=Math.sin(t*9+i*3.2)+Math.cos(t*13+i*5)
      const fire=flames[i]
      fire.scale.y=6.45+.95*wave+(i%2)*1.35
      fire.position.y=7.5+wave*.72
      fire.rotation.z=Math.sin(t*6+i*2.2)*.28
    }
  }
  return {root,update}
}
