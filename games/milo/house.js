// The sixteen-bit house. Coordinates are in floor pixels, with the actors' origins at their feet.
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

export function paintHouse(ctx) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  let state = 31877;
  function rnd(n) {
    state = (state * 16807) % 2147483647;
    return Math.floor(state / 2147483647 * n);
  }
  const choose = a => a[rnd(a.length)];
  const ink = '#201931', black = '#151630', oak = '#75404a', light = '#dc835b';
  const cream = '#ffe6ae', gold = '#ffbe59', ruby = '#ed4152', teal = '#58b1a7';
  const shade = '#180e343f', deep = '#160a354d';
  function r(x,y,w,h,c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  const dot = (x,y,c) => r(x,y,1,1,c);
  function box(x,y,w,h,c,edge=ink) {
    r(x,y,w,h,edge);
    r(x+1,y+1,w-2,h-2,c);
  }
  function oval(x,y,a,b,c) {
    for (let i=-b; i<=b; i++) {
      const v = Math.round(a*Math.sqrt(1-i*i/((b+.18)*(b+.18))));
      r(x-v,y+i,2*v+1,1,c);
    }
  }
  function glow(x,y,radius,c) {
    const g = ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,c);
    g.addColorStop(1,c.slice(0,7)+'00');
    r(x-radius,y-radius,radius*2,radius*2,g);
  }
  function diamond(x,y,a,c) {
    for(let i=-a;i<=a;i++) r(x-a+Math.abs(i),y+i,2*(a-Math.abs(i))+1,1,c);
  }
  function star(x,y,c) {
    r(x-2,y,5,1,c); r(x,y-2,1,5,c);
  }
  function planks(l,t,w,h,palette,line,shine) {
    for (let y=t;y<t+h;y+=7) {
      let x=l;
      while (x<l+w) {
        const len = Math.min(w+l-x,rnd(20)+(x===l?11:24));
        const height=Math.min(7,t+h-y);
        r(x,y,len,height,line);
        if(len>1 && height>1) {
          r(x+1,y,len-1,height-1,choose(palette));
          if (len>5) {
            r(x+2,y,len-4,1,shine);
            for(let i=0;i<3;i++) r(x+2+rnd(len-5),y+rnd(height-1),2+rnd(2),1,choose(['#ffe59914','#35132c1b']));
            if (rnd(4)===0) dot(x+2,y+1,line);
          }
        }
        x+=len;
      }
    }
  }

  // Floorboards, kitchen tile, and the two wide paths through the house.
  r(0,0,480,270,black);
  const walnut=['#844e50','#8c5452','#834c50','#915959','#8c5052'];
  planks(8,24,464,239,walnut,'#653c46','#ffc89227');
  planks(8,26,201,84,['#a96054','#b06a56','#ac6453','#ad6857','#b66e58'],'#82484c','#ffcc882c');
  planks(8,165,201,98,['#805363','#845566','#78505e','#815461'],'#653c56','#ffd5b02b');
  planks(273,165,199,98,['#71495a','#79505d','#71465a','#7e5159'],'#54364d','#feb7852e');
  for (let i=0; i<20; i++) for (let j=0;j<8;j++) {
    const x=272+i*10,y=26+j*10;
    r(x,y,10,10,'#564359');
    r(x+1,y+1,9,9,(i+j)%2?'#97808a':'#738091');
    r(x+2,y+1,8,1,'#ffebcc2a');
    r(x+1,y+9,9,1,'#4a2d4924');
    if (rnd(3)===0) r(x+1+rnd(6),y+1+rnd(6),3,1,'#ffe2c218');
  }
  function carpet(x,y,w,h,colors) {
    const [border,edge,field,pattern] = colors;
    r(x,y+2,w+1,h,shade);
    for (let k=2; k<h-2;k+=2) {
      r(x-2,y+k,3+ rnd(2),1,edge);
      r(x+w-1,y+k,2+rnd(2),1,edge);
    }
    box(x,y,w,h,edge,border);
    box(x+2,y+2,w-4,h-4,field,border);
    box(x+5,y+5,w-10,h-10,field,pattern);
    for(let i=8;i<w-5;i+=8) for(const yy of [y+3,y+h-4]) {
      diamond(x+i,yy,1,pattern);
      dot(x+i,yy,edge);
    }
    for(const xx of [x+6,x+w-7]) for (const yy of [y+6,y+h-7]) {
      diamond(xx,yy,3,border); diamond(xx,yy,2,pattern); dot(xx,yy,edge);
    }
    for(let i=11;i<w-6;i+=9) for(let j=10;j<h-8;j+=8) dot(x+i,y+j,pattern);
  }
  carpet(50,45,117,52,['#733348','#d18b5f','#a4484e','#bd5953']);
  carpet(298,44,146,48,['#3f4e64','#b79072','#51797a','#6a9390']);
  carpet(60,184,105,65,['#473456','#cf8a88','#704776','#955779']);
  carpet(301,188,108,58,['#2b3453','#b88b63','#37526b','#456a7d']);
  for (const [x,y,a,b] of [[112,216,'#8c567e','#704776'],[355,216,'#44697e','#37526b']]) {
    for (const k of [-1,1]) {
      diamond(x+k*26,y,8,a); diamond(x+k*26,y,6,b); star(x+k*26,y,a);
      diamond(x+k*14,y,5,a);
    }
    diamond(x,y,19,a); diamond(x,y,17,b); diamond(x,y,13,a);
    diamond(x,y,9,b); diamond(x,y,6,a);
  }
  // The runner has a paw print at the intersection.
  function runner(x,y,w,h) {
    box(x,y,w,h,'#b57350','#4f2840');
    box(x+2,y+2,w-4,h-4,'#823446','#692742');
    box(x+4,y+4,w-8,h-8,'#8f3848','#ad4f4b');
  }
  runner(222,23,36,241);
  runner(4,120,472,29);
  r(227,120,26,29,'#8f3848');
  for(let i=28;i<462;i+=14) if(Math.abs(i-240)>18) {
    diamond(i,134,3,'#a34549'); diamond(i,134,1,'#c37557');
    for(const y of [123,145]) r(i-2,y,5,1,'#b46154');
  }
  for(let j=36;j<254;j+=14) if(Math.abs(j-134)>16) {
    diamond(240,j,4,'#a34549'); diamond(240,j,2,'#c37557');
    for(const x of [225,254]) r(x,j-2,1,5,'#b46154');
  }
  for (const [v,c] of [[21,'#60243a'],[20,'#c58058'],[18,'#642b41'],[16,'#a13f4b'],[12,'#873044']]) diamond(240,134,v,c);
  oval(240,138,5,2,'#dc8b61'); oval(240,136,3,2,'#dc8b61');
  for(const [i,j] of [[-6,0],[-2,-4],[2,-4],[6,0]]) oval(240+i,133+j,1,2,'#dc8b61');

  // Winter windows, paneling and decorative objects.
  function winter(x,y,w,h) {
    box(x-2,y-2,w+4,h+4,'#9a5050');
    box(x,y,w,h,'#28336d');
    r(x+1,y+4,w-2,h-5,'#3b5da4');
    r(x+1,y+9,w-2,h-10,'#608ccb');
    for (let i=1;i<w-1;i+=3) {
      const a=2+rnd(4);
      r(x+i,y+h-a-1,Math.min(3,w-i-1),a,'#354888');
      if (rnd(2)) dot(x+i+1,y+h-a,'#ffca71');
    }
    for (let i=0;i<12;i++) dot(x+rnd(w-3)+1,y+1+rnd(h-2),'#bfe5ff');
    r(x+1,y+h-3,w-2,2,'#c5e1ff');
    r(x+1,y+Math.floor(h/2),w-2,1,'#382548');
    r(x+Math.floor(w/2)-1,y+1,2,h-2,'#382548');
    r(x-3,y+h,w+6,1,ink); r(x-3,y+h+1,w+6,1,'#d78866');
    glow(x+w/2,y+h,24,'#599dff52');
  }
  function shelves(x,y,w,h) {
    r(x+1,y+3,w,h,deep);
    box(x,y,w,h,'#77404a');
    r(x+1,y+1,w-2,1,light);
    for(let j=y+3;j<y+h-6;j+=9) {
      r(x+2,j,w-4,7,'#321f37');
      r(x+2,j+7,w-4,1,'#ae5e4e');
      for(let i=x+3;i<x+w-4;) {
        const height=4+rnd(4),width=1+rnd(2);
        r(i,j+7-height,width,height,choose(['#53758a','#ce5263','#d8935d','#927098','#529685','#ab4151']));
        dot(i,j+8-height,'#ffcd85a8');
        i+=width+1;
      }
    }
    r(x-1,y,w+2,1,ink);
    r(x+1,y+h-2,w-2,1,'#4e3043');
  }
  function plant(x,y) {
    oval(x,y,8,2,shade);
    box(x-4,y-7,9,8,'#c96a4d'); r(x-3,y-5,2,4,'#ea8b5d');
    box(x-5,y-8,11,3,'#f29a61');
    for(const [i,j] of [[-5,-13],[4,-13],[0,-17],[0,-11],[-6,-10],[6,-9]]) {
      oval(x+i,y+j,3,3,'#232c38');
      oval(x+i,y+j,2,2,choose(['#34675a','#2c5d57','#488359']));
      r(x+i-1,y+j-2,2,1,'#7cb86a');
    }
  }
  function lamp(x,y) {
    oval(x,y,6,1,shade); oval(x,y-1,4,1,ink);
    r(x-2,y-2,5,1,gold); box(x-1,y-10,3,8,gold);
    for(let i=0; i<9;i++) {
      const a=4+Math.floor(i/3);
      r(x-a,y-15+i,a*2+1,1,ink);
      if (i>0 && i<8) {
        r(x-a+1,y-15+i,a*2-1,1,i>6?'#e7763e':'#ffac4c');
        r(x-2,y-15+i,4,1,cream);
      }
    }
    glow(x,y-8,28,'#ff993679');
    glow(x,y-10,13,'#ffe07977');
  }
  function lights(x,y,w) {
    const bulbs=['#ff5052','#ffd568','#58e1ba','#ff9c52','#65bfff'];
    for(let i=0;i<w;i++) {
      const yy=y+Math.round(Math.sin(Math.PI*(i%36)/36)*4);
      dot(x+i,yy,'#281c36');
      if(i%6===3) {
        const c=bulbs[(i/6|0)%bulbs.length];
        r(x+i,yy+1,2,2,c);
        dot(x+i,yy+1,cream);
        glow(x+i,yy+2,6,c+'77');
      }
    }
  }
  function door(x) {
    box(x-19,0,39,28,'#6f3645');
    box(x-17,1,35,27,'#b36a54');
    box(x-15,3,31,25,'#271c36');
    box(x-13,5,27,23,'#6b3740');
    for (let i=-11;i<=8;i+=5) r(x+i,6,1,20,'#472038');
    r(x-16,26,33,2,ink); r(x-16,26,33,1,'#ee9564');
    // Painted wreath, berries, bow, brass knob.
    oval(x,14,8,8,'#1c2b3a'); oval(x,14,7,7,'#286456');
    oval(x,14,5,5,'#458960'); oval(x,14,3,3,'#4a2938');
    for(const [i,j] of [[2,5],[-5,2],[4,-4],[-5,-4],[6,1]]) {
      r(x+i,14+j,2,2,ruby); dot(x+i,14+j,cream);
    }
    r(x-3,6,7,3,'#e3334a'); dot(x,7,gold);
    r(x+9,17,2,3,'#ee9653'); r(x+9,17,2,1,cream);
  }
  r(8,25,464,14,shade); r(8,25,464,8,shade);
  r(0,0,480,26,'#693347');
  for(let x=3;x<478;x+=8) {
    r(x,0,1,25,'#552941');
    r(x+1,0,1,23,'#784150');
  }
  r(0,0,480,3,ink); r(0,3,480,1,'#a55750');
  r(0,21,480,5,ink); r(0,22,480,2,'#8c504e');
  winter(108,5,30,16);
  shelves(151,2,26,24);
  winter(183,6,16,14);
  door(240);
  plant(190,40);
  lights(9,0,192); lights(212,0,56);

  // Living room. Each tier of the tree has its own scalloped branches.
  function christmasTree(x,y) {
    oval(x,y-1,18,4,deep); oval(x,y-3,13,4,deep);
    box(x-6,y-10,13,10,'#a24844');
    r(x-4,y-5,8,1,'#d1784d');
    for(let k=0;k<3;k++) {
      const a=18-k*4,b=y-8-k*10;
      for(let j=0;j<=a;j++) {
        const len=Math.floor(j*.73)+2;
        r(x-j,b-len,2*j+1,1,ink);
      }
      for(let i=-a;i<=a;i++) {
        const t=Math.floor((a-Math.abs(i))*.98);
        const bottom=b+Math.round(Math.cos((i+k)*.76)*1.3);
        r(x+i,b-t-2,1,4+t+bottom-b,black);
        r(x+i,b-t-1,1,2+t+bottom-b,'#215256');
        r(x+i,b-t-1,1,t+bottom-b,'#357556');
        if(t>=1) r(x+i,b-t-1,1,1+rnd(2),'#589456');
      }
      for(let i=0;i<2*a-3;i++) {
        const yy=b-1-Math.floor((i*.42)%4)-Math.floor(Math.min(i,2*a-i)*.24);
        if(i%4===2) {
          const c=choose(['#ffca56','#f54348','#93ecff','#f48b40']);
          r(x+i-a+2,yy,2,2,c); dot(x+i-a+2,yy,cream);
          glow(x+i-a+2,yy,6,c+'94');
        }
      }
    }
    for(const [i,j,c] of [[-8,12,ruby],[4,15,gold],[9,9,'#38c5cd'],[-2,21,'#629dfe'],[7,22,ruby],[-3,32,ruby]]) {
      oval(x+i,y-j,2,2,ink); oval(x+i,y-j,1,1,c);
      dot(x+i-1,y-j-1,cream); glow(x+i,y-j,5,c+'78');
    }
    const a=y-44;
    diamond(x,a,4,'#f8ae3f');
    r(x-5,a-1,11,1,'#ffbd49'); r(x,a-5,1,9,'#ffcf5d');
    diamond(x,a,2,cream); star(x,a,'#fffacb');
    glow(x,a,16,'#ffbf4585');
  }
  function fireplace(x) {
    r(x-3,30,54,9,shade); box(x-1,23,49,13,'#77404c');
    for(let i=0;i<5;i++) r(x+1+i*9,31,8,3,'#ac5b53');
    box(x+1,-2,45,33,'#54293e');
    for(let i=0;i<7;i++) for(let j=0;j<5;j++) {
      const bx=x+3+j*8+(i%2)*3;
      r(bx,1+i*4,7,3,choose(['#99454a','#9e5348','#984446','#763644']));
      r(bx,1+i*4,7,1,'#dd76556b');
    }
    box(x+9,10,29,21,'#e98952');
    box(x+10,11,27,20,'#643141');
    box(x+12,13,23,18,'#301933');
    for(let i=0;i<18;i++) {
      const h=3+rnd(5);
      r(x+15+i,29-h,1,h,'#f55229');
      r(x+15+i,30-rnd(3),1,2,gold);
    }
    for(const [i,j] of [[18,6],[23,10],[28,7]]) {
      for(let l=0;l<j;l++) {
        const a=Math.floor(l*.4);
        r(x+i-a+(l%3===0?1:0),29-j+l,a*2+1,1,'#ff9825');
        if(l>=j/3) r(x+i,29-j+l,a,1,'#fff493');
      }
    }
    r(x+13,29,21,1,'#9f3743');
    for(let j=0;j<5;j++) r(x+14+j*4,28,1,3,'#552537');
    box(x-2,5,51,5,'#b45243'); r(x-1,6,49,1,'#ffa951');
    for (let j=0;j<3;j++) {
      const xx=x+4+j*17;
      r(xx,9,4,8,ink); r(xx-2,14,6,4,ink);
      r(xx,10,3,6,ruby); r(xx-1,15,4,2,ruby);
      r(xx-1,9,5,2,cream); dot(xx-1,15,cream);
    }
    for(const i of [3,39,42]) {
      r(x+i,2,2,3,cream); dot(x+i,1,gold); glow(x+i,1,5,'#ffc83182');
    }
    glow(x+24,26,21,'#ff8b2573'); glow(x+24,32,52,'#ff882749');
  }
  fireplace(47);
  christmasTree(28,54);

  // Tufted jade couch, checked cushion, and a side table with a reading lamp.
  function table(x,y,w,h) {
    r(x-1,y+3,w+3,h,shade);
    box(x+1,y+h-7,4,8,'#865054'); box(x+w-5,y+h-7,4,8,'#865054');
    box(x+1,y+1,w-2,h-4,'#713448');
    box(x,y,w,h-6,'#b7634e');
    r(x+1,y+1,w-2,1,'#f6a268'); r(x+1,y+h-8,w-2,1,'#dd7956');
    r(x+1,y+h-5,w-2,1,'#873e40');
  }
  function pillow(x,y,w,h,a,b) {
    box(x,y+1,w,h-2,a,ink);
    r(x+1,y,w-2,h,ink); r(x+1,y+1,w-2,h-2,a);
    r(x+2,y+1,w-4,1,b);
    r(x+1,y+2,1,h-5,b);
    r(x+2,y+h-3,w-3,2,'#2b133d42');
    dot(x+2,y+2,'#2b133d39'); dot(x+w-3,y+h-3,shade);
  }
  function sofa(x,y) {
    r(x-3,y+7,54,18,deep); r(x+2,y+20,45,6,shade);
    box(x+2,y+3,45,20,'#26354b');
    box(x+3,y+21,5,4,oak); box(x+40,y+21,5,4,oak);
    for (let i=0;i<3;i++) {
      const a=x+4+i*14;
      pillow(a,y,13,12,'#34717a','#70bb9c');
      r(a+6,y+5,2,2,'#25516a'); dot(a+7,y+7,teal);
      pillow(a,y+11,13,10,'#40968b','#5cc6a0');
    }
    for(const a of [x,x+42]) pillow(a,y+8,7,14,'#347379','#6fc799');
    pillow(x+6,y+6,10,9,'#dd7642','#ffe076');
    diamond(x+11,y+10,2,'#fff393'); dot(x+11,y+10,'#cf7349');
    pillow(x+33,y+6,9,9,'#d75054','#ff9983');
    r(x+35,y+10,5,1,cream); r(x+37,y+8,1,5,cream);
  }
  sofa(89,48);
  table(139,55,18,17); lamp(148,61);
  glow(100,70,57,'#ffb84921');

  // Kitchen: tiled backsplash, glazed cabinets, snowy window and copper cookware.
  r(275,0,197,25,'#949398');
  for(let x=275;x<471;x+=6) {
    for(let y=2;y<24;y+=4) r(x,y,5,3,'#b0aca2');
  }
  function cupboard(x,y,w,h) {
    box(x,y,w,h,'#34616d');
    box(x+2,y+2,w-4,h-4,'#50878a','#2f4a64');
    r(x+3,y+3,w-6,1,'#80b3a3');
    r(x+w-3,y+5,1,3,gold);
    r(x+1,y+1,w-2,1,'#84baab');
  }
  r(275,31,197,8,deep); r(275,34,197,8,shade);
  for(let i=0;i<8;i++) cupboard(276+i*21,20,21,16);
  for (const i of [0,1,4,5,6,7]) cupboard(276+i*21,-2,21,16);
  box(274,17,175,8,'#e2b486'); r(275,18,173,1,'#fff4bc'); r(275,23,173,1,'#b07568');
  winter(324,2,30,13);
  box(326,18,27,6,'#677184'); r(328,20,23,3,'#8aafbf');
  r(335,15,2,6,'#40566b'); r(336,14,6,2,'#40566b');
  r(340,14,2,4,'#40566b'); r(336,14,5,1,'#d9fbff');
  for(const i of [0,1,2]) {
    const x=286+i*9;
    box(x,14-i%2*2,6,7+i%2*2,choose(['#cc5351','#d98b5f','#66967f']));
    r(x+1,14-i%2*2,4,1,cream); r(x+1,17,4,2,'#ffdfa7');
  }
  // Stove and kettle.
  box(370,17,32,19,'#48516c');
  box(371,18,30,7,'#6a7986');
  for (let i=0;i<4;i++) {
    oval(375+i*7,21,2,1,'#2d2b46'); r(374+i*7,26,2,1,cream);
  }
  box(373,28,26,6,'#28203e'); r(376,29,19,1,'#b0bec7');
  box(389,11,6,7,'#5e3e47'); oval(392,18,5,3,ink); oval(392,18,4,2,ruby);
  r(386,16,3,2,ruby); r(390,16,4,1,'#ffb160');
  // Refrigerator, note and magnets.
  box(442,-1,28,38,'#95b5bd');
  box(443,1,26,14,'#c2d7cc'); box(443,14,26,22,'#bccfc6');
  r(445,2,22,1,'#fbf1ca'); r(446,16,1,17,'#ecf5dd');
  r(446,8,2,4,'#4d5068'); r(446,17,2,6,'#4d5068');
  r(455,20,8,9,cream); r(456,23,5,1,'#9e7266'); r(456,25,4,1,'#9e7266');
  r(458,19,2,2,ruby); r(454,6,3,2,'#ee9354'); diamond(462,10,1,'#dd3048');
  plant(428,20);
  lights(278,0,161);
  glow(340,21,45,'#5084f534');
  glow(393,18,37,'#ffbe533f');

  // Christmas table, with a checked cloth, settings, and a bowl of fruit.
  function seat(x,y) {
    box(x,y+1,3,8,oak); box(x+9,y+1,3,8,oak);
    box(x,y,12,6,'#8c4848');
    r(x+1,y+1,10,1,'#e9935b'); r(x+2,y+2,8,2,'#b45d47');
    r(x+1,y+4,10,1,'#ce835d');
  }
  for(let i=0;i<3;i++) seat(344+i*20,51);
  r(333,65,74,15,shade);
  table(335,55,70,22);
  box(339,55,62,18,'#a54048');
  for (let j=0;j<4;j++) for(let i=0;i<15;i++) {
    if((i+j)%2===0) r(340+i*4,56+j*4,4,4,'#ef885f');
  }
  r(340,69,60,3,'#6225426e');
  for (let i=0;i<3;i++) {
    seat(344+i*20,69);
    const x=349+i*20;
    oval(x,65,5,3,'#653a4b'); oval(x,64,5,3,cream); oval(x,64,3,1,'#d99d74');
    r(x+7,62,1,5,'#eee3b1');
  }
  oval(379,61,6,3,'#412843'); oval(379,61,5,2,'#7babc0');
  for (const [x,y,c] of [[376,58,'#be3340'],[379,56,'#67ac59'],[382,58,'#ffa431'],[378,59,ruby]]) {
    oval(x,y,2,2,c); dot(x-1,y-1,cream);
  }
  glow(370,57,53,'#ffc45c39');


  // Cutaway timber walls. A continuous dark cap follows every solid partition.
  function wall(x,y,w) {
    r(x-3,y+2,w+6,19,shade); r(x-1,y+1,w+2,17,deep);
    box(x,y,w,15,'#6b364b');
    for(let i=2;i<w-5;i+=7) {
      r(x+i,y+5,6,8,'#4e2941');
      r(x+i+1,y+6,4,6,'#743d4b');
      r(x+i+1,y+6,4,1,'#99534d');
    }
    r(x+1,y+13,w-2,1,'#b86250');
    box(x-1,y-2,w+2,7,'#2f1e39');
    r(x,y+3,w,1,'#c96f56'); r(x,y+1,w,1,'#532b43');
    r(x,y-1,w,1,'#41233e');
    for(const i of [x-1,x+w-6]) {
      box(i,y-2,7,17,'#622f44');
      r(i+1,y+5,2,8,'#90464b');
      r(i+1,y+12,5,1,'#ae584f');
      box(i,y-2,7,7,'#3a223c');
      r(i+1,y+3,5,1,'#d98258'); r(i+1,y-1,5,1,'#773b4a');
    }
  }
  function timber(x,y,w,h) {
    r(x-3,y,w+6,h,shade); r(x-1,y,w+2,h+2,deep);
    box(x,y-1,w,h+1,'#4c2840');
    r(x+2,y,w-4,h-1,'#271b33'); r(x+1,y,1,h-1,'#925053');
    r(x+w-2,y,1,h-1,'#a35954');
    for(let j=y+8;j<y+h-2;j+=16) {
      r(x+1,j,w-2,1,ink); r(x+1,j+1,w-2,1,'#713849');
    }
  }
  function sconce(x,y) {
    oval(x,y+1,4,5,ink);
    r(x-2,y-3,5,6,'#cc6e45'); r(x-1,y-3,3,5,'#ffe891');
    r(x-3,y-4,7,1,'#af5c48'); r(x-3,y+3,7,1,'#e48740');
    r(x,y+2,1,3,'#6e3544'); r(x,y-2,1,3,'#ffffde');
    glow(x,y,21,'#ff823980'); glow(x,y,8,'#ffcf4973');
  }
  function holly(x,y,w) {
    for(let i=0;i<w;i++) {
      const a=Math.floor(3*Math.sin(Math.PI*i/w));
      r(x+i,y+a,1,4,ink); r(x+i,y+a,1,2+rnd(2),'#236052');
      dot(x+i,y+a+rnd(2),'#6c9a61');
      if(i%5===1) r(x+i,y+a+2,2,2,choose([ruby,'#ea8c47','#ffc964']));
    }
  }
  for (const [x,y,w,h] of sides) {
    timber(x,y-5,w,h+5);
    if(y===26 || y===164) {
      wall(x,y+h-15,8); sconce(x+3,y+h-7);
    } else {
      box(x-1,y-4,10,7,'#482740'); r(x,y+1,w,1,'#bd6852');
    }
    if(y===26) timber(x,0,w,24);
  }
  for (const [x,y,w] of partitions) wall(x,y,w);
  for(const [x,w] of [[9,38],[102,39],[339,39],[433,38]]) holly(x,103,w);
  for(const x of [27,121,203,276,358,451]) sconce(x,109);
  sconce(203,160); sconce(380,160);
  for (const x of [0,472]) {
    timber(x,0,8,120); timber(x,149,8,120);
    wall(x,106,8); sconce(x+4,113); sconce(x+4,155);
    // Blue light seeping through the two side doors.
    r(x,120,8,29,ink);
    r(x+1,121,6,27,'#375594');
    for(let i=0;i<9;i++) r(x,121+i*3,8,1,'#263362');
    r(x===0?6:472,121,2,27,'#7fadd2');
    glow(x+4,134,31,'#619dff88');
  }
  // The bed is piled with a patchwork quilt and a folded fleece.
  function bed(x,y) {
    r(x-2,y+4,47,57,shade); r(x+1,y+2,43,56,deep);
    box(x+2,y+2,39,52,'#8f4a53');
    box(x+2,y-1,39,15,'#924350'); box(x+5,y+1,33,10,'#663146');
    r(x+3,y,37,1,'#dd8460');
    for(const i of [x,x+38]) {
      box(i,y,5,13,'#94404c');
      oval(i+2,y-1,3,3,ink); oval(i+2,y-1,2,2,'#cf6953');
      dot(i+1,y-2,cream);
    }
    pillow(x+2,y+9,39,44,'#b88b98','#ffe3b1');
    pillow(x+5,y+8,16,12,'#ebc8ad','#fff1ce');
    pillow(x+22,y+8,16,12,'#ebc8ad','#fff1ce');
    box(x+1,y+19,41,32,'#49335d');
    for(let i=0;i<5;i++) for(let j=0;j<4;j++) {
      const a=x+2+i*8,b=y+20+j*7;
      r(a,b,i===4?7:8,7,(i+j)%2?'#6851a0':'#4c448c');
      if ((i+j)%2) {
        r(a+1,b,5,1,'#8263ae'); diamond(a+3,b+3,1,'#e6a3bc');
      } else {
        dot(a+5,b+3,'#ffcc91');
      }
    }
    r(x+2,y+20,2,29,shade); r(x+37,y+20,4,29,shade);
    oval(x+20,y+34,8,7,'#fff0ad'); oval(x+23,y+32,7,6,'#524689');
    star(x+25,y+32,gold);
    pillow(x,y+17,43,7,'#d57c94','#ffbf95');
    r(x+4,y+20,34,1,'#fff2c4');
    r(x+4,y+47,34,1,'#d38f9f');
    box(x+1,y+49,41,7,'#86454c'); r(x+2,y+50,39,1,'#db7652');
    for(const i of [x,x+38]) {
      box(i,y+47,5,10,oak); r(i+1,y+48,3,1,'#f9a357');
    }
  }
  bed(15,161);
  table(59,163,17,21); box(60,176,15,6,'#94424b'); r(66,177,3,1,gold);
  lamp(67,171);
  shelves(122,152,27,23);
  lights(123,151,25);
  // A plush bear propped up in the reading chair.
  function bear(x,y) {
    for (const i of [-4,4]) {
      oval(x+i,y-4,2,2,ink); oval(x+i,y-4,1,1,'#cf7956');
      oval(x+i,y+7,2,3,ink); oval(x+i,y+7,1,2,'#b7624e');
    }
    oval(x,y+7,4,5,ink); oval(x,y+7,3,4,'#d38758');
    oval(x,y+8,2,2,'#ffbd7d');
    oval(x,y,6,5,ink); oval(x,y,5,4,'#dc8953');
    r(x-2,y-1,1,2,ink); r(x+2,y-1,1,2,ink);
    oval(x,y+2,2,1,'#ffe097'); dot(x,y+1,ink); r(x-3,y+5,7,2,ruby);
    oval(x-3,y+11,2,2,'#f5af73'); oval(x+3,y+11,2,2,'#f5af73');
  }
  oval(175,239,18,10,deep);
  pillow(162,221,27,24,'#912d5c','#ea5875');
  pillow(164,228,23,15,'#ba425d','#fa7d78');
  for(const x of [160,184]) pillow(x,229,7,14,'#d45065','#ff8e7c');
  bear(175,227);
  glow(56,185,61,'#ffb44530');
  glow(131,222,80,'#8256ef21');

  // Music room. Brass lamp, mahogany upright, sheet music and bench.
  function book(x,y) {
    box(x,y,18,9,'#874648');
    for(const i of [1,9]) {
      r(x+i,y-1,8,8,'#e8b67d'); r(x+i,y-1,7,7,cream);
      for(let k=0;k<3;k++) r(x+i+1,y+k*2,4+rnd(2),1,'#b2775b');
    }
  }
  function piano(x,y) {
    r(x-3,y+6,66,31,shade); r(x,y+16,60,19,deep);
    box(x+1,y,58,32,'#683044');
    box(x+3,y+2,54,13,'#38223c');
    r(x+5,y+4,50,1,'#97504c'); r(x+5,y+13,50,1,'#b05f51');
    box(x,y-2,60,6,'#5f384b'); r(x+1,y-1,58,1,'#ae6554');
    for (const i of [3,49]) box(x+i,y+7,8,5,'#70394a');
    book(x+21,y+7);
    box(x,y+15,60,11,'#8e4345');
    r(x+2,y+16,56,8,ink);
    for(let i=0;i<18;i++) {
      const a=x+3+3*i;
      r(a,y+17,3,6,'#ffedc7');
      r(a+2,y+17,1,6,'#aa7f77');
      if(i%7!==2 && i%7!==6) r(a+2,y+17,2,3,ink);
    }
    box(x+5,y+26,50,6,'#563043'); r(x+6,y+27,48,1,'#84474e');
    for(const i of [2,53]) box(x+i,y+25,5,8,'#71404b');
    for(let i=0;i<3;i++) r(x+25+i*4,y+30,2,3,gold);
    oval(x+30,y+41,13,3,shade);
    for(const i of [21,35]) box(x+i,y+36,4,6,'#663045');
    pillow(x+19,y+32,22,8,'#ac4252','#f17762');
  }
  shelves(275,152,44,25); lights(276,151,42);
  piano(399,154);
  holly(437,154,20);
  // Writing desk with a lamp, stacked journals and ink bottle.
  table(329,208,46,23);
  for (let i=0;i<3;i++) {
    box(361+i%2,217-3*i,11,4,['#427294','#ba3c52','#698756'][i]);
    r(362+i%2,218-3*i,8,1,cream);
  }
  book(345,213);
  box(342,214,3,4,'#312c55'); r(343,212,1,3,'#b1dafb');
  lamp(337,215);
  glow(344,222,58,'#ffbc4528');
  glow(441,208,77,'#3c52c135');

  // Front threshold. The frosty blue edge is the opposite of the wreath door.
  for(const x of [1,257]) {
    const w=222;
    r(x,258,w,5,shade);
    r(x,263,w,7,ink); r(x,264,w,1,'#8c474c'); r(x,265,w,1,'#553248');
  }
  box(222,261,36,9,ink);
  r(224,262,32,1,'#b8967c'); r(224,263,32,1,'#78525c');
  r(224,265,32,5,'#263563'); r(224,265,32,1,'#679ac9');
  for(const x of [219,255]) {
    box(x,258,6,12,'#683749'); r(x+1,259,4,1,light);
  }
  glow(240,266,31,'#4ba0ff72');

  // Moonlight spilling in from the front windows, and a little falloff at the edges.
  for(const x of [81,369]) {
    box(x-1,259,31,11,ink);
    r(x,260,29,1,'#bf7461'); r(x+1,262,27,7,'#3b5291');
    r(x+1,262,27,2,'#849ce5');
    for(const i of [0,9,18,27]) r(x+i,261,2,9,'#2c213e');
    for(let i=0;i<12;i++) dot(x+rnd(28),264+rnd(5),'#a4c6fb');
    glow(x+14,265,43,'#6788fa68');
    glow(x+14,264,16,'#85b7ff47');
  }
  for(const [x,y,d,c] of [
    [4,256,93,'#22144387'], [456,262,122,'#17134c80'],
    [480,29,83,'#19154047'], [16,4,80,'#16173e2a'],
    [239,75,64,'#1e17432d'], [233,208,63,'#180f3627'],
    [235,128,44,'#ffb45321'], [71,37,52,'#ffab423b'],
    [65,183,41,'#ffbb5335'], [364,69,60,'#fba5511c']
  ]) glow(x,y,d,c);
  for(const [x,y,w] of [[9,258,52],[129,258,76],[275,258,68],[407,258,64]]) {
    lights(x,y,w);
  }

  ctx.restore();
}
