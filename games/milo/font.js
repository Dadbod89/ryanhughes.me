// The compact face is cut on a 5-by-7 grid. A second pass thickens large text.
const glyph={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'07020202020207',J:'1f02020202120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'1e01010e10101f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010102040808',8:'0e11110e11110e',9:'0e11110f01010e',
 '%':'18190204081303','!':'01010101010001','?':'0e110102040004','.':'00000000000001',',':'00000000000102',':':'00010000000100',"'":'01010000000000','-':'00000007000000','+':'0004041f040400','/':'01020204080810',' ':'00000000000000','<':'01020408040201','>':'08040201020408','&':'0c12140815120d','(':'01020202020201',')':'02010101010102','=':'00001f001f0000'
}
const font={}
for(let [ch,code] of Object.entries(glyph)){
 const w="!:.'".includes(ch)?1:',()'.includes(ch)?2:'I- '.includes(ch)?3:'<>'.includes(ch)?4:5
 const pts=[]
 for(let y=0;y<7;y++){
   const bits=parseInt(code.slice(y*2,y*2+2),16)
   for(let x=0;x<w;x++)if(bits&(1<<(w-x-1)))pts.push([x,y])
 }
 font[ch]={w,pts}
}
export function width(txt,size=1,bold=0,space=1){
 let w=0
 for(let ch of String(txt).toUpperCase())w+=((font[ch]||font[' ']).w+space)*size+bold
 return Math.round(w-size*space)
}
export function write(c,txt,x,y,size=1,col='#fff8d6',align='center',bold=0,space=1) {
 txt=String(txt).toUpperCase()
 let w=width(txt,size,bold,space)
 x=Math.round(x-(align==='center'?w/2:align==='right'?w:0));y=Math.round(y)
 c.fillStyle=col
 for(let ch of txt){
   const {w,pts}=font[ch]||font[' ']
   for(let [a,b] of pts)c.fillRect(Math.round(x+a*size),y+Math.round(b*size),Math.round(x+(a+1)*size)-Math.round(x+a*size)+bold,Math.round((b+1)*size)-Math.round(b*size))
   x+=(w+space)*size+bold
 }
}
