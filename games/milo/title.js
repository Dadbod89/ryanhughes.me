import {ink,surface,rng} from './pix.js'
import {drawHero} from './milo.js'
import {write} from './font.js'
const dark='#130f28',oak='#59253b', gold='#ffbc45', frost='#b2dfff'
const lights=[]
function wood(c){
 const {r,ramp,d,e,l,line,p,glow}=ink(c),random=rng(448)
 ramp(-350,-190,1180,392,['#170f27','#1f1939','#332046','#662845'])
 for(let i=-17;i<22;i++){
   let x=i*24
   r(x,-80,2,262,'#120e291f');r(x+2,-80,1,262,'#c3739d0d')
   for(let j=-2;j<6;j++){
     let y=34*j+(i%2)*17
     p('#ab609511',[x+9,y,x+12,y-6,x+15,y,x+12,y+5])
     d(x+12,y-10,'#be5e9d22');d(x+12,y+9,'#be5e9d22')
     line('#bf689014',[x+6,y-2,x+12,y+5,x+17,y-2])
   }
 }
 glow(127,101,180,'#160d29cc')
 // wainscot and floor, with irregular seams and grain
 r(-340,169,1200,36,dark);r(-340,171,1200,2,'#a3564f')
 r(-340,173,1200,4,'#643047');r(-340,179,1200,18,'#442140')
 for(let i=-320;i<720;i+=31){
   r(i,180,3,18,'#582942');r(i+3,180,2,18,'#2a1635')
 }
 r(-340,198,1200,2,'#914449');r(-340,200,1200,3,'#753341')
 ramp(-350,205,1200,247,['#6e3449','#a14c46','#54203c','#231730'])
 for(let y=205,h=10;y<440;h+=4){
   r(-350,y,1200,1,'#341331')
   r(-350,y+1,1200,1,'#d6735359')
   for(let x=-400+Math.floor(random()*150);x<760;x+=Math.floor(random()*80+130)){
     l(x,y,x+(x-240)*h/270,y+h,'#371633')
     l(x+2,y+2,x+2+(x-240)*h/270,y+h-1,'#f4836557')
   }
   for(let j=0;j<170;j++){
     const x=random()*1000-220,z=y+2+random()*(h-4),w=Math.floor(random()**2*42)+2
     r(x,z,w,1,random()>.55?'#ef90522b':'#33173334')
     if(random()<.035){e(x,z,8,1,'#47162a55');l(x-16,z-2,x+10,z-2,'#3414234a')}
   }
   y+=h
 }
 glow(338,225,117,'#ffb44042')
 glow(15,210,145,'#ee5b2c45')
}
function snowPine(c,x,y,h,far){
 const {p,l}=ink(c)
 for(let i=0;i<5;i++){
  let w=Math.round((.09+.035*i)*h),a=y-h+Math.round(i*.16*h),b=a+Math.floor(h*.35)
  let col=far?'#364583':'#162453',hi=far?'#848dcc':'#6978bc'
  p(col,[x,a,x-w,b,x-2,b-2,x+Math.round(w/2),b,x+w,b])
  p(hi,[x,a,x-w,b-2,x-4,b-5,x,b-11,x+Math.round(w*.4),b-6])
  l(x,a,x-w,b-2,far?'#94a5dc':'#b8dcf6')
 }
}
function winter(c){
 const {p,l,d,r,e,ramp,glow,line,star}=ink(c),random=rng(885)
 // Old wooden window frame
 r(191,-90,326,263,dark);r(195,-90,317,256,'#704251')
 r(201,-90,307,253,'#a66e6a');r(204,-90,300,249,'#39213e')
 ramp(210,-91,291,247,['#151032','#14205b','#1c4283','#4c86c1','#eca4b3'])
 for(let i=0;i<130;i++){
  let x=Math.floor(210+random()*286),y=Math.floor(-45+random()*147)
  d(x,y,random()>.5?'#779ec9':'#9dcfff')
  if(i%20===0)star(x,y,'#afddff',2)
 }
 // Moonlit sky
 glow(273,40,63,'#75dafa6a')
 glow(273,40,34,'#f1faff55')
 e(273,40,19,19,'#fff5be');e(273,39,18,18,'#fffcd9')
 e(263,35,3,3,'#ffefb7');e(269,30,2,2,'#ffefb7')
 e(266,46,2,2,'#ffefb7');e(283,44,4,3,'#fff3be');d(280,37,'#ffefb7',2)
 for(let i=0;i<14;i++){
   const x=218+Math.floor(random()*265),y=49+Math.floor(random()*57)
   for(let j=0;j<3;j++)r(x-Math.floor(random()*19),y+j*2,Math.floor(random()*47+5),2,'#aadfff19')
 }
 for(let i=0;i<31;i++)snowPine(c,213+i*10,136,Math.floor(random()*49+18),true)
 function cottage(x,y,s){
   r(x,y,s,42,'#312e65')
   r(x+2,y-17,6,16,'#271f4d');r(x+1,y-18,8,3,frost)
   let mid=Math.floor(x+s/2)
   p('#20224f',[x-5,y,mid,y-18,x+s+5,y,mid,y+4])
   line('#768ccc',[x-4,y,mid,y-18,x+s+2,y],5)
   line('#c9e7f6',[x-4,y,mid,y-18,x+s+2,y],3)
   for(let i=x+5;i<x+s-3;i+=13){
     r(i-1,y+6,9,11,'#171b49');r(i,y+7,7,8,'#ffd477');r(i+3,y+7,1,8,oak);r(i,y+10,7,1,oak)
     glow(i+3,y+10,11,'#ff9f4654')
   }
 }
 cottage(213,118,37);cottage(394,100,41);cottage(446,113,27)
 for(let x of [218,263,390,434,449])snowPine(c,x,152,Math.floor(random()*40+44),false)
 p('#84a3dd',[209,134,249,137,295,130,380,132,423,125,457,134,498,127,498,159,209,159])
 line('#c6e5fd',[209,134,249,137,295,130,380,132,423,125,457,134,498,127],3)
 for(let i=0;i<21;i++){
   let x=Math.floor(random()*260)+210,y=Math.floor(random()*17)+136
   r(x,y,random()*28,1,'#586eb2')
 }
 // Light reflected in glass
 for(let [x,w] of [[283,4],[300,21],[331,10],[448,21],[480,6]]){
   p('#d1f7ff0b',[x,-8,x+w,-8,x+w-72,154,x-72,154])
 }
 // Mullions
 for(let x of [322,418]){
   r(x,-50,10,206,'#261b40');r(x+1,-50,6,206,'#563556');r(x+7,-50,2,206,'#986371');r(x+9,-50,1,206,'#869add')
 }
 r(208,74,293,7,'#221b43');r(208,73,293,1,'#9da5d6')
 r(208,75,293,3,'#5b3857');r(208,78,293,1,'#855268')
 r(190,155,340,16,dark);r(192,156,332,3,'#aa7892')
 r(191,159,332,3,'#7c4758');r(195,163,320,4,'#542b48')
 // Curtain folds
 for(let i=0;i<2;i++){
   c.save()
   if(i){c.translate(677,0);c.scale(-1,1)}
   p('#22142f',[174,-92,252,-92,245,3,235,49,224,79,210,110,220,164,215,176,193,180,171,174])
   p('#73213f',[177,-85,248,-85,242,2,232,49,220,79,206,109,216,164,211,172,193,176,174,170])
   p('#a73247',[227,-50,241,-50,232,39,218,76,206,103,216,57])
   p('#4f1b3b',[187,-50,213,-50,213,32,200,104,194,107])
   p('#501933',[222,-50,236,-50,223,42,210,82])
   p('#872442',[180,-40,199,-40,194,75,188,102])
   p('#b23544',[203,116,214,161,207,169])
   p('#481832',[197,110,201,166,194,173,186,170])
   line('#ed6556',[246,-10,241,23,235,49,226,72,212,103],2)
   line('#ed6556',[207,114,217,158])
   line('#411732',[176,105,192,114,208,109],5)
   line(gold,[176,105,192,114,208,109],3)
   c.restore()
 }
}
function evergreen(c,x,y,h,seed){
 const {p,e,r,l,d,line,glow}=ink(c),rand=rng(seed)
 for(let k=0;k<8;k++){
   const w=Math.round((.12+k*.036)*h),t=y-h+Math.round(h*k*.11),b=t+Math.floor(h*.26)
   p('#0d1629',[x,t,x+w,b-6,x+w-18,b-9,x+w-7,b-2,x+12,b-5,x,b+3,x-12,b-3,x-w+4,b,x-w+17,b-8,x-w,b-4])
   for(let j=-5;j<=5;j++){
     const edge=Math.round(x+w*j/5),mid=Math.round(x+w*j/8),cut=Math.round(b-10-rand()*8)
     p('#123144',[x,t,edge,b-10,mid,b-7,mid,b-4,mid-12,cut])
     for(let i=0;i<8;i++){
       let a=Math.round(mid+rand()*12-6)
       l(a,cut-10,a+Math.floor(j*1.1),cut-Math.round(rand()*6),'#205149',2)
     }
   }
   for(let j=0;j<5;j++){
     let ox=Math.floor(x+w*(rand()*1.85-.92)),oy=b-10+Math.floor(rand()*7)
     let col=['#ff6363','#ffbd34','#59cbd4','#f65d87'][Math.floor(rand()*4)]
     if(j===0||j===2){
       e(ox,oy,5,6,dark);e(ox,oy,4,5,col);e(ox+1,oy+2,3,3,'#650e5259')
       d(ox-2,oy-3,'#ffefac',2);r(ox-1,oy-7,3,2,gold)
     } else {
       glow(ox,oy,10,col+'88');d(ox,oy,'#fff7ae',2);lights.push([ox,oy,col,0])
     }
   }
 }
}
function garland(c,bulbs=lights){
 const {p,l,d,e,line,r,glow}=ink(c),rand=rng(733)
 function cord(x){return Math.round(-2+Math.cos((x-86)/39)*16)}
 for(let x=-130;x<640;x+=3) {
   const y=cord(x)-9
   l(x,y-120,x,y,'#0f172b',4)
   for(let j=0;j<18;j++){
     let col=['#0e2133','#133541','#184745','#224951','#235948'][Math.floor(rand()*5)]
     let a=Math.floor(rand()*15-7),b=Math.floor(rand()*16-9)
     l(x,y-15,x+a,y+b,col,rand()>.6?2:1)
   }
 }
 const cols=['#ff4541','#ffb825','#22deb2','#61bbff']
 for(let x=-140;x<660;x++){
   r(x,cord(x),1,2,dark)
   if((x+20)%22===0){
     let y=cord(x)+6,col=cols[((x+20)/22+40)%4]
     r(x-1,y-5,3,5,'#14142a');e(x,y+2,3,4,dark);e(x,y+2,2,3,col);d(x-1,y+1,'#fffbcc',2)
     glow(x,y+2,12,col+'65')
     bulbs.push([x,y+2,col,1])
   }
 }
}
function parcel(c,x,y,w,h,[edge,side,main,top],tape='#ffbd3a',lit='#ffeb82'){
 const {r,e,d,l,p,line}=ink(c)
 e(x+w/2,y+h+1,Math.round(w*.65),3,'#1a0d2877')
 r(x,y,w,h,dark);r(x+2,y+2,w-4,h-4,edge);r(x+2,y+2,w-10,h-6,main);r(x+w-8,y+1,6,h-5,side)
 for(let i=5;i<w-10;i+=7)for(let j=11;j<h-4;j+=8){d(x+i,y+j,top);d(x+i+2,y+j+3,top)}
 r(x+1,y+5,w-2,4,side)
 r(x-2,y-2,w+4,9,dark);r(x,y,w,5,top);r(x,y+3,w,3,main);r(x+w-8,y+1,8,5,side)
 const a=x+Math.round(w*.42)
 r(a-3,y,6,h-2,tape);r(a-2,y,2,h-3,lit);r(a-3,y+6,6,2,edge)
 for(let s of [1,-1]) {
   line(dark,[a,y-3,a+6*s,y-10,a+10*s,y-9,a+10*s,y-5,a,y-1],4)
   line(tape,[a,y-3,a+6*s,y-10,a+10*s,y-9,a+10*s,y-5,a,y-1],3)
   l(a,y-4,a+6*s,y-10,lit)
 }
 r(a-2,y-6,5,5,lit);r(a-1,y-4,4,4,tape)
}
export function yarn(c,x,y){
 const {e,l,line,r}=ink(c)
 e(x,y,14,14,dark);e(x,y,12,12,'#901734');e(x-1,y-2,11,10,'#d42440')
 for(let a=-7;a<=6;a+=3){
   line('#ff5d51',[x-11,y+a+3,x-3,y+a+2,x+6,y+a-3,x+8,y+a-5])
 }
 for(let a=-5;a<=7;a+=3){
   line('#9f1c3e',[x-6+a,y-9,x+a,y-4,x+4+a,y+5],3)
   line('#f13d4a',[x-6+a,y-9,x+a,y-4,x+4+a,y+5],2)
   l(x-6+a,y-9,x-3+a,y-7,'#ff8959')
 }
 line('#ff7355',[x-11,y-2,x-9,y-7,x-4,y-11,x+2,y-12],2)
 line('#6f1b36',[x-3,y+11,x+5,y+9,x+10,y+4],2)
}
function foreground(c){
 const {r,l,e,p,line,glow}=ink(c)
 const red=['#781737','#aa2039','#e23446','#ff7660'],teal=['#14415a','#17636c','#18a588','#62dfad'],violet=['#44237c','#673a8b','#9965c7','#eb94cd']
 evergreen(c,-34,206,170,269)
 evergreen(c,508,205,203,445)
 parcel(c,457,177,46,40,red)
 parcel(c,468,191,29,33,teal)
 parcel(c,494,198,29,28,violet)
 parcel(c,1,184,39,36,teal)
 parcel(c,-21,199,45,43,red)
 parcel(c,23,211,24,24,violet)
 garland(c)
 e(361,235,104,13,'#30122b66')
 e(357,234,88,9,'#361128aa')
 for(let [a,b] of [[306,241],[358,242],[409,236]])e(a,b,20,4,'#210e28bb')
 e(282,252,24,5,'#320b2166')
 let twine=[285,249,301,251,317,256,326,256,336,252,334,249,329,249,322,253,320,258,324,262,341,265,386,258,402,260,422,270,443,271,462,268,484,270,505,279]
 line('#561334',twine,3);line('#ef3341',twine,2);line('#fd7051',twine)
 yarn(c,281,239)
}
let raccoon,topper
export function headerArt(c,w,bottom){
 if(!topper){
    topper=surface(800,260);topper.translate(160,90)
    wood(topper);garland(topper,[])
 }
 const top=Math.max(0,bottom-161)
 c.save();c.beginPath();c.rect(0,0,w,bottom);c.clip()
 c.drawImage(topper.canvas,Math.round(w/2-400),top-90);c.restore()
}
function peeker(c,t) {
 c.save();c.beginPath();c.rect(214,82,67,73);c.clip()
 c.translate(247,Math.round(135+(Math.max(0,Math.sin(t*.75-2))**6)*40))
 if(!raccoon){
   raccoon=surface(60,85)
   raccoon.translate(30,38)
   paintRaccoon(raccoon)
 }
 c.drawImage(raccoon.canvas,-26,-33,52,74)
 c.restore()
}
function paintRaccoon(c){
 const {e,p,line,r,d,l}=ink(c)
 e(0,25,17,15,'#292344')
 e(0,24,10,14,'#989aba')
 for(let i of [-1,1]){
   c.save();c.scale(i,1)
   p('#151531',[6,-14,22,-22,22,-12,19,-4]);p('#92a1c5',[9,-14,20,-19,19,-11,16,-8]);p('#423659',[11,-12,18,-16,18,-10,16,-6])
   c.restore()
 }
 p('#131431',[-23,5,-19,-10,-10,-15,10,-15,19,-10,23,4,25,10,18,11,10,19,-10,19,-19,12,-26,10])
 e(0,1,21,16,'#7787af')
 p('#bdc9e3',[-22,9,-15,3,0,5,15,3,22,9,13,13,6,16,-6,16,-14,13])
 for(let i of [-1,1]){
  c.save();c.scale(i,1)
  p('#1f1d41',[1,-1,9,-7,18,-6,22,5,15,11,3,6])
  e(9,1,4,4,'#ffe8a6');r(9-i,0,3,4,'#1e1c3d')
  l(4,-1,14,-5,'#1e1c3d',2)
  c.restore()
 }
 e(0,9,7,5,'#d9e6ee');e(0,7,4,3,dark);d(-2,6,'#8890b0')
 p(dark,[-17,-10,-16,-19,-10,-26,3,-29,11,-26,17,-19,18,-9])
 p('#b6294c',[-15,-11,-14,-19,-8,-25,3,-27,10,-24,15,-18,16,-10])
 line('#ef5265',[-13,-18,-8,-24,3,-26],2)
 e(1,-29,5,5,'#252041');e(0,-29,4,4,'#d8e3fb')
 r(-18,-17,36,8,dark);r(-16,-15,32,5,'#e4485a')
 for(let x=-15;x<16;x+=4)r(x,-14,1,4,'#932047')
}
let bg,fg
function layers(){
 if(bg)return
 bg=surface(800,460);bg.translate(160,90);wood(bg);winter(bg)
 fg=surface(800,460);fg.translate(160,90);foreground(fg)
}
const snow=Array.from({length:136},(_,i)=>[i*177.1%267,Math.sin(i*1.8)*100+105,7+i%17])
export function room(c,t,hero=0,pet=false) {
 layers()
 c.drawImage(bg.canvas,-160,-90)
 peeker(c,t)
 const {d,glow,star,e}=ink(c)
 for(let [x,y,v] of snow){
   let px=Math.round(213+x+Math.sin(t+v)*5),py=Math.round((y+t*v)%216)-61
   if(px<244-Math.max(py,0)*.24||px>433+Math.max(py,0)*.24||(px>321&&px<332)||(px>417&&px<429)||(py>=73&&py<=81))continue
   d(px,py,v>15?'#e4f6ff':'#aec9f7',v>19?2:1)
 }
 if(Math.sin(t*.75-2)<.84){
   for(let a of [235,259]){
     e(a,154,5,3,'#19162f');e(a,154,4,2,'#464464');d(a-2,154,'#8785a5',2)
   }
 }
 c.drawImage(fg.canvas,-160,-90)
 for(let [x,y,color,size] of lights) {
   let intensity=Math.sin(x+y+t*2)
   if(intensity>0){
     glow(x,y,size?14:7,color+Math.round(intensity*80+16).toString(16))
     if(intensity>.965)star(x,y,'#fffad4',2)
   }
 }
 if(hero>=0)drawHero(c,262,55,t,hero,pet)
}
// Build the logo from individually tilted pixel silhouettes. The layers below the
// cream face make up the thick outline and the orange 3-D edge.
function makeLogo(){
 const c=surface(250,128),{p,e,r,l,line,d,box,star}=ink(c)
 let shapes=[]
 function shape(x,y,w,h,a,paint){
   const src=surface(w,h)
   paint(ink(src),src)
   const mask=src.getImageData(0,0,w,h).data
   const pts=[]
   for(let j=-6;j<h+6;j++)for(let i=-6;i<w+6;i++){
     const X=i-w/2,Y=j-h/2
     const u=Math.round(X*Math.cos(a)+Y*Math.sin(a)+w/2),v=Math.round(-X*Math.sin(a)+Y*Math.cos(a)+h/2)
     if(u>=0&&v>=0&&u<w&&v<h&&mask[(u+v*w)*4+3])pts.push([x+i,y+j,v])
   }
   shapes.push(pts)
 }
 shape(24,17,62,60,-.105,({p})=>p('#fff',[0,4,4,0,18,0,22,3,31,22,41,3,44,0,58,0,61,4,61,56,58,59,46,59,43,56,43,29,36,45,26,45,19,29,19,56,16,59,4,59,0,56]))
 shape(93,13,27,60,-.035,({p})=>p('#fff',[0,4,3,1,23,1,26,4,26,14,23,16,22,16,22,44,25,44,26,46,26,56,23,59,3,59,0,56,0,46,3,44,4,44,4,16,2,16,0,14]))
 shape(126,13,43,60,.04,({p})=>p('#fff',[0,4,3,1,17,1,20,4,20,41,39,41,42,44,42,56,39,59,3,59,0,56]))
 shape(171,17,58,60,.1,({p,e},src)=>{
    p('#fff',[0,18,3,10,9,4,17,0,40,0,48,4,54,10,57,18,57,41,54,49,48,55,40,59,17,59,9,55,3,49,0,41])
    src.globalCompositeOperation='destination-out'
    e(17,26,3,4,'#fff');e(24,21,3,5,'#fff');e(33,20,3,5,'#fff');e(40,25,3,4,'#fff')
    p('#fff',[18,37,23,31,26,29,32,29,35,31,40,37,40,41,37,44,29,42,21,44,18,41])
 })
 for(let pts of shapes) {
   for(let [x,y] of pts)r(x-5,y-4,11,19,dark)
 }
 for(let pts of shapes){
   for(let [x,y] of pts)r(x-3,y-2,7,13,'#782238')
   for(let [x,y] of pts)r(x-1,y+2,3,6,'#bd4629')
   for(let [x,y] of pts)r(x-1,y,3,5,'#ff882a')
 }
 for(let pts of shapes){
   for(let [x,y,v] of pts)d(x,y,v<31?'#ffefad':'#ffce61')
   for(let [x,y,v] of pts)d(x,y-2,v<34?'#fff7ce':'#ffdf83')
   for(let [x,y,v] of pts)if(v<30)d(x,y-2,'#fffbee')
 }
 // Keep the dark recesses of the paw legible over the beveled edges.
 for(let [u,v,w,h] of [[188,41,3,4],[196,37,3,5],[205,37,3,5],[213,42,3,4]])e(u,v,w,h,'#652034')
 p('#652034',[189,54,195,47,198,46,203,46,210,54,210,58,207,60,200,58,192,60,189,58])
 // banner with split tails and turned ends
 for(let i of [0,1]){
  c.save();if(i){c.translate(252,0);c.scale(-1,1)}
  p(dark,[40,79,42,113,15,120,3,119,14,101,1,84,23,85])
  p('#8d1637',[38,83,39,111,9,117,18,101,7,87,23,88])
  p('#ed3940',[29,87,30,104,13,113,20,101,8,88,23,89])
  line('#ff9060',[10,89,19,90,28,88],2)
  p(dark,[26,106,40,112,40,99])
  p('#ad3540',[29,106,38,109,38,102])
  c.restore()
 }
 p(dark,[27,78,65,73,98,71,149,71,190,73,224,78,226,82,223,111,184,106,150,104,97,104,67,106,28,111,25,82])
 p('#a21e38',[29,81,66,76,99,74,148,74,190,76,222,81,220,108,188,104,147,101,94,101,69,103,30,108])
 p('#ec3036',[29,81,66,76,99,74,148,74,190,76,222,81,220,104,187,100,147,98,94,98,69,100,30,105])
 line('#ff7d4a',[29,81,66,76,99,74,148,74,190,76,221,81],2)
 line('#ff5545',[31,102,66,98,99,96,148,96,190,98,219,102])
 const face=surface(210,24)
 write(face,'ON GUARD!',105,5,2,'#951532','center',2,2)
 write(face,'ON GUARD!',105,3,2,'#fff5ce','center',2,2)
 for(let i=0;i<210;i++)c.drawImage(face.canvas,i,0,1,24,21+i,77+Math.round((i-105)**2*.00056),1,24)
 star(43,92,'#ffdc67',3);star(208,92,'#ffdc67',3)
 return c.canvas
}
let graphic
export function logo(c,x,y,t){
 graphic ||= makeLogo()
 const {star,glow}=ink(c)
 c.drawImage(graphic,x,y)
 for(let [u,v,k] of [[24,12,1],[151,7,3],[229,73,0],[84,65,2],[6,58,2]]) {
    const amount=Math.sin(t*2+k*2)
    const color=amount>0?'#fffbd8':'#ffcd51'
    star(x+u,y+v,color,Math.round(2.8+amount*1.6))
    glow(x+u,y+v,10,'#ffaf2955')
 }
}
