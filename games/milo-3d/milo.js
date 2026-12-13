import * as THREE from 'three'
import {batch} from './studio.js'

const V = THREE.Vector3
const { PI, sin, cos, sqrt, abs, exp, max, min } = Math
const tau = PI * 2
const sat = x => min(1, max(0, x))
const ease = x => sat(x) ** 2 * (3 - 2 * sat(x))
const power = (a, b) => Math.sign(a) * abs(a) ** b
const fabric = (color, options) => new THREE.MeshStandardMaterial({ color, roughness: .84, ...options })
const ink = color => new THREE.MeshBasicMaterial({ color })
const marble = new THREE.SphereGeometry(1, 26, 18)
const bead = new THREE.SphereGeometry(1, 12, 10)
function group(parent, x = 0, y = 0, z = 0) {
  const obj = new THREE.Group()
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
function mesh(parent, geometry, material, x = 0, y = 0, z = 0, shadow = true) {
  const obj = new THREE.Mesh(geometry, material)
  parent.add(obj)
  obj.position.set(x,y,z)
  obj.castShadow = shadow
  return obj
}
function oval(parent, mat, x, y, z, rx, ry = rx, rz = rx, small = false) {
  const obj = mesh(parent, small ? bead : marble, mat, x, y, z, !small)
  obj.scale.set(rx,ry,rz)
  return obj
}
const painted = new WeakMap()
function texture(w,h,paint) {
  if(painted.has(paint)) return painted.get(paint)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'),w,h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  painted.set(paint,tex)
  return tex
}
function ramp(c, y1, y2, ...stops) {
  const g = c.createLinearGradient(0,y1,0,y2)
  stops.forEach(([p,color])=>g.addColorStop(p,color))
  return g
}
function path(c, fill, data) {
  c.fillStyle = fill
  c.fill(new Path2D(data))
}

// Parametric surfaces share their seam normals. Signed powers soften the corners
// of paw, scarf and head profiles without introducing hard edges or flat caps.
function surface(cols,rows,point,normals=true) {
  const g = new THREE.BufferGeometry()
  const uv = [], vertices = [], indices = []
  for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
    const k = j*(cols+1)+i, u = i/cols, v = j/rows
    const [x,y,z,s=u,t=v] = point(u,v)
    uv.push(s,t)
    vertices.push(x,y,z)
    if(i<cols && j<rows) indices.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  if (normals) {
    g.computeVertexNormals()
    const n = g.attributes.normal
    const a = new V(), b = new V()
    for(let j=0;j<=rows;j++){
      const k=j*(cols+1)
      a.fromBufferAttribute(n,k).add(b.fromBufferAttribute(n,k+cols)).normalize()
      for(const i of [k,k+cols]) n.setXYZ(i,a.x,a.y,a.z)
    }
  }
  return g
}

// Tapered whiskers, tufts and stitches.
function stroke(parent, mat, points, radius, count=14, sides=7) {
  const curve = new THREE.CatmullRomCurve3(points.map(p=>new V(...p)))
  const geo = new THREE.TubeGeometry(curve,count,1,sides)
  const pos = geo.attributes.position, n = geo.attributes.normal
  for(let j=0; j<=count; j++){
    const center=curve.getPointAt(j/count)
    const r = typeof radius === 'number' ? radius : radius(j/count)
    for(let i=0; i<=sides; i++){
      const k=j*(sides+1)+i
      pos.setXYZ(k,center.x+r*n.getX(k),center.y+r*n.getY(k),center.z+r*n.getZ(k))
    }
  }
  geo.computeVertexNormals()
  return mesh(parent,geo,mat,0,0,0,false)
}

function paintFace(c,w,h){
  c.translate(w/2,h/2)
  c.fillStyle=ramp(c,-100,380,[0,'#fffbf2'],[.8,'#fff6ee'],[1,'#e9c4c1'])
  c.fillRect(-w/2,-h/2,w,h)
  const cap=ramp(c,-380,110,[0,'#80513c'],[.36,'#ae744b'],[.78,'#975838'],[1,'#64382d'])
  path(c,cap,`M-960 -400 H960 V120
    C800 122 690 132 600 123 Q546 121 517 114 L533 108
    Q492 112 453 91 L471 91
    C417 63 393 94 337 61 L352 63
    Q327 40 305 48 L313 54
    C280 38 265 69 226 68 L236 60
    C177 75 125 52 99 20 L105 36
    C66 3 49 -56 39 -88 L36 -67
    Q13 -116 1 -187
    Q-11 -141 -32 -100 L-31 -119
    C-51 -77 -64 -26 -99 -3 L-91 -19
    C-124 21 -152 53 -204 54 L-195 48
    Q-254 73 -299 54 L-281 52
    C-332 48 -359 78 -391 82 L-383 76
    Q-443 95 -493 103 L-480 90 Q-555 136 -960 124 Z`)
  const cocoa=ramp(c,-365,65,[0,'#4a2b2a'],[.63,'#673727'],[1,'#4d2a27'])
  path(c,cocoa,'M -95 -401 H76 C62 -346 51 -294 32 -257 L29 -281 Q17 -240 2 -223 Q-9 -235 -19 -254 L-18 -238 C-55 -253 -67 -346 -95 -401Z')
  for(const sign of [-1,1]){
    c.save()
    c.scale(sign,1)
    if(sign<0)c.translate(0,8)
    path(c,cocoa,'M118 -416 H272 C241 -315 169 -282 125 -203 L123 -226 Q106 -194 84 -175 C92 -235 100 -275 137 -335 L111 -316 Z')
    path(c,cocoa,'M300 -406 H435 C383 -287 310 -278 222 -220 Q229 -250 254 -274 L232 -260 Q298 -333 300 -406 Z')
    path(c,cocoa,'M570 -287 Q474 -203 330 -182 L356 -175 Q312 -160 273 -135 Q414 -132 500 -162 Z')
    path(c,cocoa,'M644 -157 C553 -99 420 -107 334 -58 L356 -60 Q301 -46 274 -19 C370 -42 495 -8 604 -68 Z')
    path(c,cocoa,'M608 -19 Q530 11 452 6 L471 13 Q399 5 370 24 C461 36 512 76 614 45 Z')
    path(c,cocoa,'M828 -401 C780 -197 759 -150 697 -77 L724 -87 Q667 -18 673 50 Q772 4 861 -175 L842 -88 Q903 -159 920 -400 Z')
    // Soft painted shadows around the eye sockets.
    c.save()
    c.translate(133,-4)
    c.scale(.71,1)
    const ao=c.createRadialGradient(0,0,72,0,0,145)
    ao.addColorStop(0,'#41202035')
    ao.addColorStop(.59,'#68251c18')
    ao.addColorStop(1,'#98413600')
    c.fillStyle=ao
    c.fillRect(-150,-150,300,300)
    c.restore()
    // A little apricot on the cheeks.
    c.translate(211,115)
    c.scale(1,.77)
    const cheek=c.createRadialGradient(0,0,0,0,0,85)
    cheek.addColorStop(0,'#ff9a84d0')
    cheek.addColorStop(.49,'#ffb3949a')
    cheek.addColorStop(1,'#ffc7a000')
    c.fillStyle=cheek
    c.fillRect(-87,-87,174,174)
    c.restore()
  }
  path(c,cocoa,'M-82 -403 H80 L43 -333 L31 -355 Q9 -308 -4 -298 Q-46 -344 -82 -403 Z')
  c.fillStyle='#5a322b'
  c.fillRect(-960,-400,1920,25)
}

function shapeHead(u,v){
  const a=(u-.5)*tau, latitude=(v-.5)*PI
  const b=power(sin(latitude),.875), r=cos(latitude)**.84
  const x=.964*sin(a)*r*(1-.075*b+.038*exp(-((b+.24)**2)/.082))
  const y=.69*b+.026*b*b
  let z=.759*r*cos(a)
  // Sculpt a single smooth muzzle into the cheeks and the bridge of the nose.
  z+=max(0,cos(a))*(.088*exp(-((abs(x)-.115)**2)/.030-((y+.22)**2)/.017)+.036*exp(-(x*x)/.016-((y+.118)**2)/.035))
  return [x,y,z,u,.5+y*.626]
}

function paintEar(c,w,h){
  c.fillStyle=ramp(c,0,h,[0,'#69392d'],[.35,'#a96a47'],[.82,'#8b4e33'],[1,'#764431'])
  c.fillRect(0,0,w,h)
  c.translate(w/2,0)
  const liner=ramp(c,80,h,[0,'#d79761'],[.5,'#ffcb9e'],[1,'#dca776'])
  path(c,liner,'M0 66 C48 66 78 185 85 402 Q90 503 0 502 Q-90 503 -85 402 C-78 185 -48 66 0 66')
  const inside=ramp(c,105,450,[0,'#be5e59'],[.42,'#ed847c'],[.75,'#ffc0a3'],[1,'#b45b58'])
  path(c,inside,'M0 96 C34 96 67 196 72 396 Q74 458 0 454 Q-74 458 -72 396 C-67 196 -34 96 0 96')
  path(c,'#ffb39b','M-29 189 Q-46 281 -40 342 L-34 324 L-27 356 Q-27 284 -29 189')
}
function ear(parent, s, mat, cream){
  const base=group(parent,s*.579,.325,-.042)
  const earGeo=surface(36,26,(u,v)=>{
    const a=(u-.5)*tau, t=sin(v*PI/2)
    const r=.369*(1-t)**.52*(1-.52*t)
    const x=.226*t+r*sin(a)
    const y=.807*t-.142*(1-t)*sin(a)
    const z=r*.67*cos(a)-.082*exp(-a*a*3)*sin(PI*t)-.055*t
    return [x,y,z,u,t]
  })
  const shell=mesh(base,earGeo,mat)
  shell.scale.x=s
  shell.rotation.y=s*.13
  for(let j=0;j<3;j++){
    const x=.198-j*.057
    stroke(base,cream,[[s*x,.084,.14],[s*(x+.018),.147,.155],[s*(x+.024*(j-1)),.225+.059*(j%2),.12]], t=>.054*(1-t*t),8)
  }
  batch(base)
  return base
}

// A hand-painted domed iris, with a dark upper lid and warm reflected light
// near the lower edge. The two enamel glints sit on top of the iris.
function paintEye(c,w,h){
  c.translate(w/2,h/2)
  c.fillStyle=ramp(c,-256,256,[0,'#241524'],[.54,'#301b24'],[1,'#482423'])
  c.fillRect(-256,-256,512,512)
  c.fillStyle=ramp(c,-215,239,[0,'#282123'],[.29,'#4d4926'],[.62,'#909f3a'],[.84,'#c7d447'],[1,'#ffe57c'])
  c.beginPath()
  c.ellipse(0,13,225,224,0,0,tau)
  c.fill()
  for(let i=0;i<92;i++) {
    c.rotate(tau/92)
    c.fillStyle='rgba(255,247,156,'+(.035+.081*sin(i*9)**2)+')'
    c.fillRect(0,165,6,32+sin(i*9)*13)
  }
  c.fillStyle=ramp(c,-219,154,[0,'#49404c'],[.36,'#241a28'],[.58,'#160f19'],[1,'#221421'])
  c.beginPath()
  c.ellipse(0,-28,169,196,0,0,tau)
  c.fill()
  const sheen=c.createRadialGradient(16,-121,8,0,-118,196)
  sheen.addColorStop(0,'#929ac95e')
  sheen.addColorStop(.82,'#9084b009')
  sheen.addColorStop(1,'#9084b000')
  c.fillStyle=sheen
  c.fillRect(-240,-216,480,315)
}
function eye(parent, s, lens, dark, glint, gold){
  const anchor=group(parent,s*.413,-.017,.68)
  anchor.rotation.y=s*.316
  const ball=group(anchor)
  const geo=surface(40,16,(u,v)=>{
    const a=(u-.5)*tau, b=PI*(v-.5)
    const x=sin(a)*cos(b), y=sin(b)
    return [.221*x,.236*y,.115*cos(a)*cos(b),.5+x*.5,.5+y*.5]
  })
  mesh(ball,geo,lens,0,0,0,false)
  oval(ball,glint,-.067,.091,.105,.052,.051,.019,true)
  oval(ball,glint,.052,.053,.113,.023,.023,.012,true)
  oval(ball,gold,.104,-.122,.086,.018,.018,.009,true)
  const lid=stroke(anchor,dark,[[-.196,-.032,.06],[-.093,.046,.101],[0,.066,.115],[.093,.046,.101],[.196,-.032,.06]],v=>.006+.018*sin(PI*v))
  batch(ball)
  return {ball,lid}
}

function face(head,white,glint,dark) {
  const ears=[], eyes=[], details=group(head)
  const headGeo=surface(112,64,shapeHead)
  mesh(head,headGeo,fabric('white',{map:texture(1920,800,paintFace)}))
  const earMat=fabric('white',{map:texture(512,512,paintEar)})
  const iris=ink('white')
  iris.map=texture(512,512,paintEye)
  const glimmer=ink('#fff9ae'), whisker=fabric('#ffe7cf'), freckles=fabric('#c18970')
  const toffee=fabric('#683b2a'), honey=fabric('#c78650')
  const nose=surface(28,16,(u,v)=>{
    const a=tau*u, b=(v-.5)*PI
    const y=sin(b)
    return [.088*sin(a)*cos(b)*(1+.49*y),.057*y,.053*cos(b)*cos(a)]
  })
  mesh(head,nose,fabric('#ff8180',{roughness:.35}),0,-.165,.839)
  oval(details,glint,-.027,-.138,.88,.019,.009,.007,true)
  stroke(details,dark,[[0,-.185,.857],[0,-.221,.824],[0,-.245,.806]],.012,7)
  for(const s of [-1,1]){
    ears.push(ear(head,s,earMat,white))
    eyes.push(eye(head,s,iris,dark,glint,glimmer))
    const smile=[[0,-.24,.808],[s*.045,-.273,.793],[s*.103,-.281,.783],[s*.15,-.269,.784],[s*.19,-.231,.797]]
    stroke(details,dark,smile,t=>.013+.003*sin(PI*t))
    oval(details,dark,...smile[4],.013,.013,.013,true)
    stroke(details,toffee,[[s*.284,.305,.66],[s*.366,.352,.62],[s*.451,.358,.57],[s*.54,.324,.54]],t=>.002+.025*sin(PI*t),10)
    for(const [x,y,z] of [[.267,-.24,.753],[.343,-.265,.698],[.287,-.311,.689]]){
      oval(details,freckles,s*x,y,z,.016,.017,.013,true)
    }
    // Three softly curving whiskers sweep forward on each side.
    for(let k=0;k<3;k++) {
      const x=.535-.05*k, y=-.274-k*.053
      stroke(details,whisker,[[s*x,y,.606],[s*(.77-k*.055),y+.035-.04*k,.632],[s*(1.07-k*.064),y+.061-.109*k,.642],[s*(1.266-k*.086),y+.042-.15*k,.658]],t=>.0115*(1-.92*t*t),10)
    }
    stroke(details,white,[[s*.81,-.178,.068],[s*.962,-.204,.082],[s*1.065,-.19,.067]],t=>.134*(1-t**1.6),10,12)
    stroke(details,white,[[s*.807,-.277,.043],[s*.911,-.321,.082],[s*1.02,-.326,.076]],t=>.129*(1-t**1.6),10,12)
  }
  for(const [x,y] of [[-.047,.788],[.069,.759]]) {
    stroke(details,honey,[[x-.11,.601,.085],[x-.072,.707,.07],[x,y,.052]],t=>.103*(1-t*t),9,10)
  }
  batch(details)
  return {eyes,ears}
}

function paintCoat(c,w,h){
  c.fillStyle=ramp(c,0,h,[0,'#aa5853'],[.38,'#df9b89'],[.52,'#fff4df'],[.68,'#fff4df'],[.83,'#d79884'],[1,'#bd7e7c'])
  c.fillRect(0,0,w,h)
  c.translate(w/2,0)
  for(const s of [-1,1]){
    c.save()
    c.scale(s,1)
    path(c,ramp(c,0,h,[0,'#955135'],[.55,'#a86c47'],[1,'#714032']),
      'M-1 0 H512 V443 Q361 463 330 371 L322 393 Q236 349 218 261 L209 278 Q170 186 198 122 L184 139 Q187 66 -1 0')
    path(c,'#5f342a','M512 77 V181 Q322 169 245 70 Q316 95 342 83 L327 70 Q389 81 512 77 M512 209 V308 Q326 280 267 208 Q354 235 395 212 L374 206 Q459 214 512 209 M512 360 V428 Q411 416 346 328 Q389 352 512 360')
    c.restore()
  }
}

function paintKnit(c,w,h){
  c.fillStyle=ramp(c,0,h,[0,'#9c7a83'],[.28,'#fbfaff'],[.78,'#fff9f3'],[1,'#b3929d'])
  c.fillRect(0,0,w,h)
  c.lineCap='round'
  for(let i=0;i<w;i+=16)for(let j=0;j<h;j+=17){
    for(const [dx,dy,size,col] of [[0,1,5,'#5224432c'],[-.7,-.4,3,'#ffffff47']]){
      c.strokeStyle=col
      c.lineWidth=size
      c.beginPath()
      c.moveTo(i+2+dx,j+2+dy)
      c.lineTo(i+8+dx,j+14+dy)
      c.lineTo(i+14+dx,j+2+dy)
      c.stroke()
    }
  }
}

function scarf(parent,white,glint,dark){
  const wrap=group(parent)
  const yarn=fabric('#ec2637',{map:texture(1536,136,paintKnit)})
  const wool=fabric('#ec2637')
  const layer=(y,rx,ry,rz,skew)=>{
    const geo=surface(60,18,(u,v)=>{
      const a=(u-.5)*tau,b=(v-.5)*PI
      const r=cos(b)**.56
      return [rx*sin(a)*r,ry*power(sin(b),.68)+skew*sin(a)*r-.042*cos(a)*r,rz*cos(a)*r,u,.5+.5*sin(b)]
    })
    mesh(wrap,geo,yarn,0,y,0)
  }
  layer(-.049,.706,.155,.643,-.064)
  layer(.087,.745,.137,.669,.084)
  // A draped scarf end with two pale bands and a row of fringe.
  const end=group(wrap,.49,.02,.405)
  const scarfGeo=(hi,lo,extra=0)=>surface(22,max(2,Math.round((hi-lo)*18)),(u,v)=>{
    const t=hi+(lo-hi)*v, a=tau*(u-.5)
    const x=.143*power(sin(a),.44)*(1+t*.19)*(1+extra)
    const z=.067*power(cos(a),.64)*(1+extra)
    return [x+.18*sin(1.5*t),-.66*t+x*.28,z+.17*sin(t*2.69)-.075*t,u*.3,t*.74]
  })
  mesh(end,scarfGeo(1,0),yarn)
  mesh(end,scarfGeo(.764,.705,.028),white)
  mesh(end,scarfGeo(.86,.817,.028),white)
  for(let i=-2;i<=2;i++){
    oval(end,wool,.18+i*.066,-.664+i*.018,-.003,.033,.077,.054,true).rotation.z=.11+i*.07
  }
  const brass=fabric('#ffb31a',{roughness:.29,metalness:.23,emissive:'#824308',emissiveIntensity:.47})
  const brassEdge=fabric('#ffe981',{roughness:.35,metalness:.1})
  const bell=group(wrap,-.063,-.159,.631)
  mesh(bell,new THREE.TorusGeometry(.045,.014,8,18),brassEdge)
  const bellBody=group(bell,0,-.125,.022)
  oval(bellBody,brass,0,0,0,.139,.14,.14)
  mesh(bellBody,new THREE.TorusGeometry(.139,.012,8,32),brassEdge).rotation.x=PI/2
  oval(bellBody,dark,0,-.063,.121,.024,.022,.012,true)
  stroke(bellBody,dark,[[0,-.07,.12],[0,-.111,.084],[0,-.139,0]],.008)
  oval(bellBody,glint,-.056,.069,.104,.026,.018,.011,true).rotation.z=.55
  return {wrap,end,bell,yarn,wool}
}

function makePaw(rig,side,back,white,shade){
  const limb=group(rig)
  oval(limb,white,0,-.303,-.033,.185,.387,.19).rotation.x=-.08
  const paw=group(limb,0,-.59,.075)
  oval(paw,white,0,0,0,.225,.159,.247)
  for(const i of [-1,1]) {
    stroke(paw,shade,[[i*.066,.046,.229],[i*.077,-.019,.231],[i*.07,-.09,.194]],t=>.009*sin(t*PI),7)
  }
  if(back) paw.scale.setScalar(.87)
  let pads
  if(!back && side<0){
    pads=group(paw)
    const pink=fabric('#ff938e')
    oval(pads,pink,0,-.143,-.054,.103,.023,.076,true)
    for(const i of [-1,0,1]) {
      oval(pads,pink,i*.094,-.133,.115-.042*i*i,.038,.024,.045,true)
    }
  }
  return {limb,paw,side,back,pads}
}

function makeTail(rig){
  // Keep one tube on the GPU and bend its centreline as the tail flicks.
  const rows=50, cols=16
  const geo=surface(cols,rows,()=>[0,0,0],false)
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array((cols+1)*(rows+1)*3),3))
  const map=texture(256,512,(c,w,h)=>{
    c.fillStyle='#aa6a42'
    c.fillRect(0,0,w,h)
    c.fillStyle='#60332a'
    c.fillRect(0,0,w,83)
    for(let y=64;y<h;y+=91){
      c.beginPath()
      for(let x=0;x<=w;x++) c.lineTo(x,y+sin(x*tau/w+.4)*10)
      for(let x=w;x>=0;x--) c.lineTo(x,y+34+sin(x*tau/w)*15)
      c.fill()
    }
  })
  const tail=mesh(rig,geo,fabric('white',{map}))
  tail.frustumCulled=false
  const curve=new THREE.CatmullRomCurve3(Array.from({length:6},()=>new V()))
  const axis=new V(), across=new V(), up=new V(), normal=new V(), point=new V(), next=new V()
  const {position,normal:normals}=geo.attributes
  return (t,sitting,moving,dash) => {
    const p=curve.points
    const sway=sin(t*2.6)*.135
    if(sitting) {
      p[0].set(.2,.32,-.545)
      p[1].set(.73,.182,-.367)
      p[2].set(1.12,.253,-.28)
      p[3].set(1.29+.3*sway,.59,-.23)
      p[4].set(1.25+sway,.96,-.225)
      p[5].set(1.38+sway*1.15,1.268+sway*.33,-.18+.198*cos(2.6*t))
    }else{
      const kick=moving?sin(t*13)*.128:0, raise=dash?-.4:0
      p[0].set(0,.714,-.643)
      p[1].set(.066,.791,-.97)
      p[2].set(.107+sway,.92+kick,-1.26)
      p[3].set(.245+sway,1.231+kick+raise*.5,-1.41)
      p[4].set(.323+sway,1.486+kick+raise,-1.53)
      p[5].set(.15+sway*2,1.73+kick+raise,-1.672)
    }
    across.set(0,0,1)
    for(let j=0;j<=rows;j++){
      const v=j/rows
      curve.getPoint(v,point)
      curve.getPoint(max(0,v-.001),axis)
      axis.subVectors(curve.getPoint(min(1,v+.001),next),axis).normalize()
      up.crossVectors(axis,across).normalize()
      across.crossVectors(up,axis)
      const cap=sat((v-.895)/.105)
      const w=sqrt(1-cap*cap)
      const r=(.154+.023*v)*w
      for(let i=0; i<=cols; i++){
        const a=i/cols*tau, k=j*(cols+1)+i
        normal.copy(across).multiplyScalar(cos(a)).addScaledVector(up,sin(a))
        position.setXYZ(k,point.x+r*normal.x,point.y+r*normal.y,point.z+r*normal.z)
        normal.multiplyScalar(w).addScaledVector(axis,cap)
        normals.setXYZ(k,normal.x,normal.y,normal.z)
      }
    }
    position.needsUpdate=normals.needsUpdate=true
  }
}

export function createMilo(){
  const root=new THREE.Group()
  const rig=group(root)
  const white=fabric('#fff9ef'), pawsShade=fabric('#d19882')
  const glint=ink('#fffdf7'), dark=ink('#361f28')
  const head=group(rig)
  const {eyes,ears}=face(head,white,glint,dark)
  const {wrap,end,bell,yarn,wool}=scarf(rig,white,glint,dark)
  const coat=fabric('white',{map:texture(1024,512,paintCoat)})
  const torso=mesh(rig,marble.clone().rotateY(-PI/2),coat)
  const paws=[], thighs=[]
  for(const s of [-1,1]){
    paws.push(makePaw(rig,s,false,white,pawsShade),makePaw(rig,s,true,white,pawsShade))
    thighs.push(oval(rig,coat,s*.447,.426,-.179,.283,.403,.421))
    thighs.at(-1).rotation.y=(s===1?0:PI)
  }
  const tail=makeTail(rig)
  function setScarf(hex){yarn.color.set(hex);wool.color.set(hex)}
  let stride=0, joy=0, gazeX=0, gazeY=0
  function update(t,dt,{moving=false,dash=false,pet=false,sitting=false,lookX=0,lookY=0,cameraYaw=0}={}){
    const easeIn=1-exp(-dt*12)
    joy+=((pet?1:0)-joy)*easeIn
    gazeX+=(lookX-gazeX)*easeIn
    gazeY+=(lookY-gazeY)*easeIn
    if(moving) stride+=dt*(dash?27:16)
    const breath=sin(t*2.35)*.014
    const bounce=moving?.087*abs(sin(stride)):0
    const hop=dash?.105:0
    const wink=ease(1-abs((t+1.67)%4.563-3.393)/.136)
    const blink=max(wink,joy)
    for(const {ball,lid} of eyes){
      ball.visible=blink<.92
      ball.scale.y=max(.02,1-blink)
      lid.visible=!ball.visible
      ball.rotation.y=.086*gazeX
      ball.rotation.x=.086*gazeY
    }
    for(let i=0;i<2;i++){
      const twitch=max(0,sin(t*2.081+i*2.5))**24*sin(t*30)
      ears[i].rotation.z=(i?1:-1)*(.102*twitch-.13*joy-.073*bounce)
      ears[i].rotation.x=-.05+.082*twitch-(dash?.47:0)
      const s=i?1:-1
      thighs[i].position.set(s*(sitting?.465:.258),sitting?.446:.64+bounce,sitting?-.168:-.498)
      thighs[i].scale.set(sitting?.31:.274,.411,sitting?.389:.35)
    }
    const lift=breath+bounce+hop
    torso.position.set(0,(sitting?.7:.738)+lift,sitting?-.097:-.166)
    torso.scale.set(.633,.742+breath,sitting?.606:.586)
    torso.rotation.x=sitting?.19:PI/2
    wrap.position.set(0,(sitting?1.119:.994)+lift,sitting?.085:.37)
    wrap.rotation.x=sitting?0:.437
    wrap.rotation.z=.021*sin(t*2.29)
    end.rotation.x=sitting?.03:1.396
    end.rotation.z=sitting?.057*sin(t*2):.512+.105*sin(t*8)
    bell.rotation.z=.07*sin(t*2.2)+.74*bounce
    head.position.set(0,(sitting?1.869:1.512)+lift+.033*joy,sitting?.124:.738)
    const liftChin=.38+.24*max(0,cos(root.rotation.y-cameraYaw))
    head.rotation.x=(sitting?-.08:-liftChin)+.055*gazeY-.194*joy+.015*sin(t*1.96)-.65*bounce
    head.rotation.y=(sitting?.063*sin(t*1.138)+.17*gazeX:0)+.134*joy*sin(t*11)
    head.rotation.z=.036*sin(t*1.691)-.085*joy+.013*cos(t*3.2)
    for(const {limb,paw,side,back,pads} of paws){
      const step=moving?sin(stride+side*.59+(back?PI:0)):0
      const swing=dash?(back?.986:-.986):step*.66
      limb.position.set(side*(sitting?(back?.581:.262):.283),.749+bounce+hop-(back?.018:0),
        sitting?(back?.037:.399):back?-.567:.317)
      const wave=sitting && side<0 && !back ? joy : 0
      limb.rotation.x=swing-wave*(1.42+.108*sin(t*13))
      limb.rotation.z=-wave*.356
      paw.rotation.x=-swing*.8-.191*wave
      if(pads) pads.visible=wave>.1
    }
    tail(t,sitting,moving,dash)
  }
  update(0,0,{sitting:true})
  return {root,update,setScarf}
}
