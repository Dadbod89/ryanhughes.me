import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {createBandit,createGift,createYarn} from './props.js'
import {createMilo} from './milo.js'
import {v,tau,texture,shadow,batch,lighting,snow,clamp} from './studio.js'
import {rng} from './random.js'

function rugMap(c,s) {
  c.fillStyle='#b9243d';c.fillRect(0,0,s,s)
  const rnd=rng(181)
  c.translate(s/2,s/2)
  const ring=(r,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
  for(let i=16;i<513;i+=6)ring(i,2,'#71163942')
  const cream='#ffdda2',deep='#841c36'
  for(const spec of [[495,27,deep],[486,6,cream],[467,12,'#df5346'],[452,5,cream],[377,6,cream],[364,9,deep],[352,4,cream],[264,3,deep]])ring(...spec)
  for(let i=0;i<40;i++) {
    c.rotate(tau/40)
    c.save();c.translate(0,414)
    c.fillStyle=cream
    for(let j=0;j<8;j++){
      c.rotate(tau/8);c.beginPath();c.moveTo(-4,4);c.lineTo(-6,16);c.lineTo(0,29);c.lineTo(6,16);c.lineTo(4,4);c.fill()
    }
    c.fillRect(29,-4,8,8);c.restore()
    c.fillStyle=deep;c.beginPath();c.moveTo(-18,337);c.lineTo(0,316);c.lineTo(18,337);c.fill()
    c.fillStyle='#ffad6c';c.fillRect(-5,296,10,10)
  }
  for(let i=0;i<80000;i++){
    c.fillStyle=rnd()<.4?'#fffad625':'#56032924';c.fillRect(rnd()*s-512,rnd()*s-512,1.5,2)
  }
}
function boards(c,s) {
  const rnd=rng(15)
  c.fillStyle='#492332';c.fillRect(0,0,s,s)
  for(let y=0;y<s;y+=128) {
    const j=200+Math.floor(rnd()*640)
    for(const [x,w] of [[0,j],[j,s-j]]) {
      c.fillStyle=['#bd7245','#b66a43','#ad6043','#b36a47','#c17750'][Math.floor(rnd()*5)]
      c.fillRect(x+1,y+1,w-2,126);c.fillStyle='#efb67688';c.fillRect(x+2,y+2,w-4,2)
      for(let i=0;i<90;i++) {
        const b=rnd()*105+12
        c.beginPath();c.moveTo(x,y+b)
        c.bezierCurveTo(x+w*.35,y+b+9-rnd()*18,x+w*.63,y+b+11-rnd()*22,x+w,y+b+4-rnd()*8)
        c.lineWidth=rnd()*2+.2;c.strokeStyle=rnd()<.42?'#ffce8c2b':'#63203221';c.stroke()
      }
    }
  }
}
export function createLodge() {
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(24,1,.05,60)
  const fixed=new T.Group(),rnd=rng(928),sphere=new T.SphereGeometry(1,15,10)
  scene.add(fixed)
  const mat=(color,roughness=.8)=>new T.MeshStandardMaterial({color,roughness})
  const lit=color=>new T.MeshBasicMaterial({color})
  function mesh(geo,material,x,y,z,casts=false) {
    const obj=new T.Mesh(geo,material.isMaterial?material:mat(material))
    obj.position.set(x,y,z);obj.castShadow=casts;obj.receiveShadow=casts;fixed.add(obj)
    return obj
  }
  function box(x,y,z,w,h,d,col,r=0,cast=false) {
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),col,x,y,z,cast)
  }
  function ball(x,y,z,r,col,ry=r,rz=r) {
    const b=mesh(sphere,col,x,y,z)
    b.scale.set(r,ry,rz)
    return b
  }
  function cord(points,r,col,segments=32){
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),segments,r,7,false),col,0,0,0)
  }
  // Halos are additive sprites positioned at the individual filaments.
  const bulbs=[],haze=texture(128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [r,a] of [[0,1],[.08,.88],[.19,.54],[.43,.15],[.8,.025],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const halo=(x,y,z,s,col,alpha=.85)=>{
    const obj=new T.Sprite(new T.SpriteMaterial({map:haze,color:col,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}))
    obj.position.set(x,y,z);obj.scale.setScalar(s);scene.add(obj)
    bulbs.push([obj,alpha,rnd()*tau])
  }
  function bulb(x,y,z,s=1,color=0xffac36){
    ball(x,y,z,.045*s,lit(0xfff6b3),s*.057)
    halo(x,y,z+.055*s,.49*s,color)
  }
  lighting(scene,6.4,v(0,1,0))
  const firelight=new T.PointLight(0xff8334,9,8,2)
  firelight.position.set(-3.1,1.7,1);scene.add(firelight)
  const backlight=new T.PointLight(0xffad40,3.2,5,2)
  backlight.position.set(1.6,1.65,-.85);scene.add(backlight)
  const floor=texture(1024,boards)
  floor.wrapS=floor.wrapT=T.RepeatWrapping
  floor.repeat.set(3.8,2.9)
  const base=mesh(new T.PlaneGeometry(24,16),new T.MeshStandardMaterial({map:floor,roughness:.65}),0,-.01,.4)
  base.rotation.x=-Math.PI/2;base.receiveShadow=true
  // Wool rug, bound edge and tucked-under fringe.
  const rug=mesh(new T.CircleGeometry(2.96,120),new T.MeshStandardMaterial({map:texture(1024,rugMap)}),-.17,.041,.03)
  rug.rotation.x=-Math.PI/2;rug.receiveShadow=true
  mesh(new T.CylinderGeometry(2.955,2.98,.04,116),0x941933,-.17,.018,.03)
  for(let i=0;i<200;i++){
    const a=tau*i/200
    const b=ball(-.17+Math.cos(a)*2.967,.017,.03+Math.sin(a)*2.967,.088,0xffc081,.02,.032)
    b.rotation.y=-a
  }
  shadow(scene,.04,.048,.15,2.8,2.2,.7)
  shadow(scene,.11,.047,.04,3.6,2.8,.29)
  for(const x of [-.34,.34])shadow(scene,x,.051,.51,.76,.66,.72)
  const hero=createMilo()
  hero.root.position.y=.05;hero.root.rotation.y=-.13
  scene.add(hero.root)
  const yarn=createYarn()
  yarn.scale.setScalar(.59);yarn.position.set(-1.41,.33,.97);yarn.rotation.z=-.31;scene.add(yarn)
  shadow(scene,-1.41,.05,1.02,1,.66,.65)
  cord([[-1.45,.12,1.08],[-1.46,.071,1.28],[-1.19,.071,1.43],[-.97,.071,1.66],[-1.28,.071,1.84],[-1.51,.071,1.67],[-1.12,.083,1.57],[-.61,.07,1.68],[-.26,.07,1.54]].map(q=>v(...q)),.021,0xf53864,80)

  // Broad window behind Milo. Snow falls between the sill and the tree line.
  const left=-2.82,right=1.76,bottom=1.06
  const wall=mat(0x234160)
  box(-7.51,3,-4.61,9.39,6,.24,wall)
  box(6.88,3,-4.61,10.24,6,.24,wall)
  box(-.53,bottom/2,-4.61,4.6,bottom,.24,wall)
  box(-.53,5,-4.61,4.6,1.56,.24,wall)
  const wood=0x622e30,lightWood=0xb15b39
  for(let i=-19;i<=10;i++) {
    const x=i*.574
    box(x,.48,-4.42,.56,.92,.11,i%2?0x7b3632:0x6a3037,.02)
    if(x<left-.18||x>right+.18){
      box(x,2.9,-4.456,.025,4,.02,0x34526a)
      for(let n=0;n<6;n++) {
        const y=1.31+n*.57+(i%2?.28:0)
        const diamond=box(x-.29,y,-4.464,.062,.062,.01,0x496178)
        diamond.rotation.z=.785
      }
    }
  }
  for(const [y,h,color] of [[.08,.16,wood],[.91,.15,wood],[1,.06,lightWood]])box(0,y,-4.32,22,h,.25,color,.025)
  for(const x of [left,right]){
    box(x,2.65,-4.32,.23,3.29,.31,wood,.055)
    box(x,2.65,-4.14,.13,3.22,.12,lightWood,.036)
  }
  box(-.53,1.035,-4.23,5,.19,.72,lightWood,.05)
  box(-.53,1.155,-4.25,5.19,.081,.81,0xe19957,.036)
  for(const x of [-1.32,.55]) {
    box(x,2.71,-4.48,.105,3.24,.2,0x532c3a,.022)
    box(x,2.71,-4.365,.063,3.24,.05,0x935042,.017)
  }
  box(-.53,2.72,-4.46,4.56,.11,.21,0x673442,.02)
  const sky=texture(32,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [s,col] of [[0,'#111d56'],[.33,'#192e79'],[.68,'#437fc5'],[1,'#aff9ff']])g.addColorStop(s,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
  },512)
  mesh(new T.PlaneGeometry(36,10),new T.MeshBasicMaterial({map:sky}),0,3.12,-15)
  ball(-3.83,3.32,-13.5,.45,lit(0xfff4cd))
  halo(-3.83,3.32,-12.8,4,0xa4eaff,.6)
  for(let j=0;j<32;j++) {
    const x=-6+rnd()*10,z=-8.5-rnd()*4
    const y=.58+rnd()*2.21+.24*Math.sin(x*5)
    for(let i=0;i<3;i++){
      const r=(3-i)*.19
      mesh(new T.ConeGeometry(r*1.26,1.34,9),lit(j%2?0x1f4b8d:0x3965a0),x,y+i*.37-1.56,z)
      mesh(new T.ConeGeometry(r*1.1,1.13,9),lit(j%3?0x80b9eb:0x62a1df),x,y+i*.37-1.35,z)
    }
  }
  for(let i=0;i<90;i++)ball(-6+rnd()*11,2+rnd()*4,-12.9,rnd()*.026+.008,lit(0xe4faff))
  const flurries=snow(scene,320,-.63,.38,-10,8,5,5.22,.067)
  const guest=createBandit(0)
  guest.root.scale.setScalar(.485);guest.root.rotation.y=.22
  scene.add(guest.root)
  for(let side=0;side<2;side++){
    const x=side?right:left,sign=side?-1:1
    // Gathered velvet panels modeled from vertical pleats.
    for(let i=0;i<9;i++){
      const pts=[]
      for(let k=0;k<15;k++){
        const t=k/14,y=.59+t*4.33,spread=.55+1.9*(t-.254)**2
        pts.push(v(x+sign*((i-4)*.088*spread-.19),y,-4.04+(i%2)*.069+.15*Math.sin(t*4.9)))
      }
      cord(pts,.13,i%2?0x9a1433:0x751635,18)
    }
    for(const h of [1.62,1.68])ball(x-.19*sign,h,-3.898,.365,0xe89839,.058,.236)
  }
  // Hanging pine boughs and corded lights.
  for(let run=-2;run<2;run++) {
    const start=-2.99+run*4.85
    const point=t=>v(start+t*4.85,3.93-.55*Math.sin(t*Math.PI),-3.68)
    cord(Array.from({length:11},(_,i)=>point(i/10)),.035,0x251727)
    for(let i=0;i<31;i++) {
      const q=point(i/30)
      for(let sign of [-1,1]) {
        const sprig=ball(q.x,q.y+.16,-3.72,.23,i%3===0?0x116051:0x104e48,.096,.122)
        sprig.rotation.z=sign*.52
      }
      if(i%3===1) {
        box(q.x,q.y-.049,q.z,.07,.13,.07,0x28192a,.016)
        bulb(q.x,q.y-.155,q.z,1.55)
      }
    }
  }
  // Decorated pine. Soft tips curl into scalloped tiers.
  const tx=2.36,tz=-2.77
  const gold=mat(0xffac20,.27)
  const decorations=[gold,mat(0xe51932,.23),mat(0x20adb2,.2),mat(0xf55735,.21)]
  for(let i=0;i<5;i++) {
    const rad=1.39-i*.235,base=.39+i*.572
    const tiers=[[.06,.02],[.78,-.03],[.96,.04],[1,.14],[.95,.24],[.65,.54],[.31,.89],[.018,1.28]]
    const g=new T.LatheGeometry(tiers.map(([r,h])=>new T.Vector2(r*rad,h)),72)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++) {
      let a=Math.atan2(p.getZ(j),p.getX(j)),y=p.getY(j)
      p.setY(j,y+.09*Math.cos(a*10+i)*Math.max(0,1-y*1.8))
    }
    g.computeVertexNormals()
    mesh(g,i%2?0x0d6954:0x0c5549,tx,base,tz)
    const path=[]
    for(let k=0;k<=50;k++) {
      const a=-1.84+k*3.68/50
      const r=rad*(.85+.065*Math.sin(a*6))
      const y=base+.38+.083*Math.cos(a*6)
      const x=tx+r*Math.sin(a),z=tz+r*Math.cos(a)
      path.push(v(x,y,z))
      if(k%(i>2?5:3)===0)bulb(x,y,z+.045,.95,k%2?0xffb126:0xff8931)
    }
    cord(path,.013,0xf9ae40)
    for(let j=0;j<10-i;j++){
      const a=j*3.53/(10-i)-1.68+.13*(i%2),r=rad
      const x=tx+r*Math.sin(a),z=tz+r*Math.cos(a)
      const y=base+.068+rnd()*.16
      ball(x,y,z,.096+rnd()*.053,decorations[(i+j)%4])
      box(x,y+.128,z,.043,.079,.038,gold)
      ball(x-.055,y+.046,z+.098,.024,lit(0xffefbc))
    }
  }
  const star=new T.Shape()
  for(let j=0;j<10;j++){
    let a=tau*j/10, r=j%2?.146:.325
    star[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
  }
  star.closePath()
  mesh(new T.ExtrudeGeometry(star,{depth:.083,bevelThickness:.042,bevelSize:.029,bevelSegments:3}),lit(0xffdd67),tx,3.86,tz)
  halo(tx,3.86,tz+.16,1.42,0xffa029)
  shadow(scene,tx,.007,tz,4.4,3.2,.68)
  function gift(type,x,z,size,yaw,h=1) {
    const o=createGift(type)
    o.position.set(x,.039,z);o.scale.set(size,size*h,size)
    o.rotation.y=yaw;scene.add(o)
    shadow(scene,x,.046,z,1.9*size,1.85*size,.7)
  }
  gift(0,2.58,-1.15,.89,-.27,1.23);gift(1,1.67,-1.55,.76,.18,.97)
  gift(2,2.85,-.22,.58,-.06,.84);


  // A brick hearth at the left, with glowing logs and a dancing fire.
  const fx=-6.44
  box(fx,3,-4.15,2.94,6,.64,0x643543,.05)
  for(let i=0;i<4;i++) {
    const x=fx+(i-1.5)*.75
    box(x,1.23,-3.89,.71,2.46,1.08,0x88372e,.048)
  }
  box(fx,1.08,-3.295,2.1,2.03,.17,0x371d2b,.076)
  for(const side of [-1,1]) {
    for(let i=0;i<7;i++)box(fx+side*1.28,.196+i*.325,-3.23,.53,.311,.49,i%2?0xa34838:0x9f4230,.036)
    box(fx+1.28*side,1.12,-3.13,.25,2.18,.43,0x71322b,.042)
  }
  box(fx,2.3,-3.24,3.27,.25,.8,0x673032,.046)
  box(fx,2.46,-3.25,3.47,.14,.895,0xd1783d,.054)
  box(fx,.11,-3.27,3.35,.22,1.3,0x863930,.069)
  const flames=[]
  for(let j=0;j<12;j++){
    const x=fx+.79*Math.sin(7*j),y=.42+rnd()*.45
    const fl=ball(x,y,-3.02+rnd()*.15,.155,lit(j%2?0xffc637:0xff6722),rnd()*.4+.31,.1)
    fl.rotation.z=rnd()-.5
    scene.attach(fl);flames.push(fl)
    if(j%3===0)halo(x,y,-2.81,1.8,0xff8121,.6)
  }
  for(let j=0;j<3;j++)box(fx+Math.sin(j*7)*.25,.38+.12*j,-2.72,1.18,.18,.31,0x582130,.07).rotation.z=(j%2?1:-1)*.18
  for(let j=0;j<18;j++){
    const x=fx+(j-8.5)*.185,y=2.35+.09*Math.cos(j*.74)
    ball(x,y,-2.73,.23,j%3?0x195848:0x186150,.147,.119)
    if(j%2===0)bulb(x,y,-2.6,.87)
  }
  for(let i=0;i<2;i++) {
    const x=fx-.99+i*1.89
    box(x,1.96,-2.72,.346,.64,.32,0xc11c32,.108).rotation.z=-.113
    box(x-.09,1.72,-2.7,.533,.319,.31,0xd8182e,.122)
    box(x,2.18,-2.69,.44,.183,.34,0xffe3bc,.056)
  }
  const embers=new T.PointLight(0xff6e1c,5,5,2)
  embers.position.set(fx,.68,-2.24);scene.add(embers)
  batch(fixed)
  scene.background=new T.Color(0x152042)

  let mx=0,my=0,anchor=.7,vertical=.5,height=4.12,px=0,py=0,guestX=-2.045
  function resize(w,h,closet=false) {
    let a=w/h, portrait=a<1.05
    anchor=portrait?.5:closet?.695:.704
    vertical=portrait?(closet?.263:.522):.49
    height=portrait?Math.max(7.04,3.3/a):Math.max(4.08,5.36/a)
    if(closet && portrait)height=Math.max(7.85,3.45/a)
    const narrow=portrait?0:clamp((1.79-a)/.54,0,1)
    guest.root.scale.setScalar(.47-.125*narrow)
    guestX=-1.98+narrow*.26
    camera.aspect=a
    camera.fov=2*Math.atan(height/19.36)*180/Math.PI
    camera.setViewOffset(w,h,(.5-anchor)*w,(.5-vertical)*h,w,h)
    camera.updateProjectionMatrix()
    return {cx:anchor*w,cy:vertical*h,unit:h/height}
  }
  function update(t,dt,pet,lookX,lookY) {
    const ease=1-Math.exp(-dt*3.6)
    mx+=(lookX-mx)*ease;my+=(lookY-my)*ease
    px+=(mx*.28-px)*ease;py+=(my*.13-py)*ease
    camera.position.set(px,2.84+py,9.57)
    camera.lookAt(0,1.38,0)
    hero.update(t,dt,{sitting:true,pet,lookX:mx*.57+.12,lookY:my*.55})
    const peek=clamp(1+Math.sin(t*.59+.3)*1.6,0,1)
    guest.root.position.set(guestX+.044*Math.sin(t*1.4),.045+peek*(1.06-guest.root.scale.x*.93)+.025*Math.sin(t*2),-5)
    guest.root.rotation.z=.092*Math.sin(t*2)
    guest.update(t,dt,{peek:true})
    flurries(t,dt)
    for(const [b,alpha,phase] of bulbs)b.material.opacity=alpha*(.87+.13*Math.sin(phase+t*3.4))
    for(const [i,f] of flames.entries())f.scale.y=.383+.13*Math.sin(t*7+i)+.046*Math.sin(t*10+i)
    embers.intensity=4.5+Math.cos(t*4.2)+Math.sin(t*7.3)
  }
  return {scene,camera,resize,update,setScarf:hero.setScarf}
}
