'use strict'
const $=id=>document.getElementById(id)
function surface(w,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d',{alpha:true,willReadFrequently:true})
 g.imageSmoothingEnabled=false
 return g
}
function tools(g){
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 // Integer scanlines give sprites hard pixel edges even on high DPI displays.
 function poly(c,...p){
  let low=999,high=-999
  for(let i=1;i<p.length;i+=2){low=Math.min(low,p[i]);high=Math.max(high,p[i])}
  for(let y=low;y<high;y++){
   let hits=[]
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[i+1],b=p[j+1]
    if((a<=y)!==(b<=y))hits.push(Math.round(p[i]+(y+.5-a)*(p[j]-p[i])/(b-a)))
   }
   hits.sort((a,b)=>a-b)
   for(let i=0;i<hits.length;i+=2)r(c,hits[i],y,hits[i+1]-hits[i],1)
  }
 }
 return [r,poly]
}
function logo(){
 const chars={R:'111110100011100011111110101100100110100011',O:'011110110011110011110011110011110011011110',L:'110000110000110000110000110000110000111111',B:'111110110011110011111110110011110011111110',A:'011110110011110011111111110011110011110011',C:'011111110000110000110000110000110000011111',K:'110011110011110110111100110110110011110011'}
 const c=$('logo');c.width=233;c.height=56
 const g=c.getContext('2d'),[r]=tools(g)
 const blocks=[]
 Array.from('ROLLBACK').forEach((ch,i)=>Array.from(chars[ch]).forEach((v,j)=>{
  if(v==='1')blocks.push([i*28+(j%6)*4,Math.floor(j/6)*6])
 }))
 for(const [dy,border,fill] of [[7,2,'#090a0d'],[5,2,'#35141b'],[4,1,'#79251a'],[2,1,'#be3c12'],[0,1,'#260f0c'],[0,0,'']]){
  for(const [x,y] of blocks)for(let k=-border;k<6+border;k++){
   const j=y+k
   const color=j<2?'#fffade':j<10?'#ffe397':j<19?'#ffcd5e':j<22?'#f09934':j<30?'#ffac29':j<38?'#ff8b18':'#f25a15'
   r(fill||color,3+x+Math.floor((44-j)/5)-border,3+j+dy,4+2*border,1)
  }
 }
}
logo()
function glow(hex){
 const g=surface(96),c=g.createRadialGradient(48,48,1,48,48,48)
 for(const [f,a] of [[0,'c0'],[.29,'66'],[.63,'20'],[1,'00']])c.addColorStop(f,hex+a)
 g.fillStyle=c;g.fillRect(0,0,96,96)
 return g.canvas
}
const dark='#100e20',bone='#fff3c1'
const palettes=[
 ['#172634','#204232','#358435','#87c934','#cbff5e','#f42b35'],
 ['#321128','#732332','#c74620','#ff801f','#ffd96c','#40ffff'],
 ['#191437','#382781','#633cca','#b074ff','#e1baff','#43f4ff'],
 ['#2e112c','#711338','#bb1f40','#f33e46','#ff9664','#ffcb23']
]
function monster(kind,f){
 const g=surface(84,84),[r,p]=tools(g),[a,b,c,d,e,eye]=palettes[kind]
 const mirror=fn=>{fn();g.save();g.translate(84,0);g.scale(-1,1);fn();g.restore()}
 function fang(x,y,w,h){
  p('#996452',x,y,x+w,y,x+1,y+h)
  p(bone,x,y,x+w-1,y,x+1,y+h-2)
 }
 function horn(x,y){
  p(dark,x+5,y+4,x-9,y+7,x-16,y-8,x-13,y-22,x-7,y-9,x+5,y-6)
  p('#794338',x+3,y+1,x-8,y+5,x-14,y-8,x-13,y-19,x-8,y-7,x+4,y-4)
  p('#d6935a',x+4,y-4,x-5,y+1,x-12,y-7,x-13,y-19,x-8,y-7)
  p(bone,x-12,y-18,x-8,y-8,x-12,y-10)
  r('#4d2633',x-11,y-5,6,2);r('#351927',x-7,y,6,2)
 }
 function mouth(y,w,h){
  p(b,42-w-2,y-2,42+w+2,y-2,42+w-5,y+h+2,42-w+5,y+h+2)
  p(dark,42-w,y,42+w,y,42+w-6,y+h,42-w+6,y+h)
  r('#872343',36,y+h-4,12,4)
  for(let i=0;i<6;i++)fang(42-w+1+i*Math.floor(w/3),y,Math.floor(w/3),i===0||i===5?9:5)
  for(let i=-1;i<2;i++)p(bone,40+i*5,y+h,42+i*5,y+h-5,44+i*5,y+h)
 }
 function pupil(x,y){
  r(dark,x-6,y-3,13,9);r(eye,x-5,y-2,10,6);r('#ffffd9',x-3,y-2,6,4);r(dark,x,y-2,2,6)
 }
 if(kind===3){
  for(const side of [-1,1]){
   g.save();g.translate(side<0?-1:85,9+(side<0?f:2-f)*2);g.scale(side<0?1:-1,1)
   horn(19,19)
   p(dark,3,26,17,9,37,11,45,21,44,55,34,65,21,55)
   p(c,6,26,18,11,36,13,43,23,41,53,33,60,21,49)
   p(b,7,28,21,31,34,45,42,37,41,53,33,60,21,49)
   p(d,6,24,17,12,38,15,28,21,17,20)
   p(e,7,23,17,12,26,13,15,17)
   pupil(21,27);pupil(36,29)
   p(dark,16,34,41,38,38,54,30,51)
   fang(20,35,7,9);fang(28,37,6,7);fang(35,38,5,11)
   p(e,9,27,22,47,19,45);g.restore()
  }
  // An electrical arc jumps between the two heads.
  let x=42
  for(let i=0;i<8;i++){
   const next=37+((i*7+f*5)%11),y=18+i*6
   p(eye,x-2,y,x+2,y,next+2,y+6,next-2,y+6)
   p('#fffbd4',x-1,y,x+1,y,next+1,y+6,next-1,y+6)
   x=next
  }
  return g.canvas
 }
 if(kind===2){
  for(let i=0;i<5;i++){
   const x=16+i*10,y=64+((i+f)%3)*6
   p(b,x,44,x+13,42,x+9,y-7,x-3,y)
   p(d,x+1,48,x+6,53,x-3,y)
  }
 }else mirror(()=>{
  // Moving talons.
  g.save();g.translate(0,f*2)
  p(dark,6,53,13,43,28,51,25,66,8,68)
  p(c,8,54,14,46,26,51,22,64,10,65)
  r(d,12,52,10,4)
  fang(8,59,6,14);fang(15,61,6,14);fang(21,60,5,10)
  g.restore()
 })
 mirror(()=>{
  p(dark,12,29,25,14,42,10,42,70,30,69,18,57,9,41)
  p(b,14,30,26,16,42,12,42,68,31,67,20,55,11,41)
  p(c,14,30,26,16,42,12,42,58,22,51,11,41)
  p(d,14,30,26,16,42,12,42,24,26,31,12,40)
  p(e,14,29,26,16,42,12,35,16,25,21)
  p(a,11,39,23,45,19,50,5,44,2,35)
  p(d,4,38,19,43,15,46)
  p(d,27,56,35,64,29,63)
  if(kind!==2)horn(22,25)
  else p(e,9,41,17,17,42,9,26,21,18,25)
 })
 if(kind===0){
  r(a,25,26,34,15);r(dark,31,22,22,22);r(dark,27,25,30,16)
  r('#dcbd82',29,28,26,11);r(bone,31,26,22,13);r(eye,35,25,14,16);r('#861432',37,27,10,13)
  r('#140e13',36+f*3,25,6,14);r('white',36,27,5,4);r('#ffc284',45,35,3,3)
  mirror(()=>p(b,20,23,30,24,37,30,26,28))
  mouth(46,16,13+f)
  r(e,21,47,2,8+f*2);r(d,57,53,2,11-f)
 }else{
  mirror(()=>{
   pupil(30,33)
   p(dark,19,24,39,32,38,36,23,30)
   p(e,21,22,37,30,25,27)
  })
  if(kind===1){mouth(41,17,6+f*3);mouth(50+f*3,13,13-f*3)}
  else{
   p(dark,27,43,41,40,56,43,45,63,38,60)
   p(eye,31,45,52,45,43,52+f*3,40,49)
   for(let i=0;i<6;i++)r(eye,(i*17+f*8)%66+6,12+i*10,8,1)
  }
 }
 return g.canvas
}
const enemies=demons.map((t,i)=>({frames:[0,1,2].map(f=>monster(i,f)),glow:glow(t.color)}))
const lights=guns.map(g=>glow(g.color))
function ammoSprite(level){
 const g=surface(34,28),[r,p]=tools(g),t=guns[level].color
 r(dark,1,4,32,24);r('#425066',3,6,28,20);r('#192534',4,9,26,14)
 for(let x=6;x<28;x+=6){r(t,x,3,4,5);r('white',x,3,4,1)}
 r(t,4,11,26,11);g.font='bold 11px monospace';g.fillStyle=dark;g.textAlign='center';g.fillText(guns[level].short,17,20)
 return g.canvas
}
const crates=[null,ammoSprite(1),ammoSprite(2)]

// Texture atlas generated once. Each panel is one map cell wide.
function texture(type){
 const g=surface(128),[r,p]=tools(g)
 let seed=381
 const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n)}
 function plate(x,y,w,h,top='#586574',mid='#313c4b'){
  r('#080e1a',x,y,w,h);r(top,x+1,y+1,w-2,h-3);r(mid,x+2,y+3,w-3,h-5)
  r('#18202d',x+2,y+h-5,w-3,3)
 }
 function light(x,y,w,h,orange=false){
  r('#060911',x-3,y-3,w+6,h+6);r(orange?'#fa5014':'#38bfde',x,y,w,h)
  r(orange?'#ffeb88':'#ccffff',x+1,y+1,w-2,h-2)
 }
 function stripes(x,y,w,h){
  r('#131a22',x,y,w,h)
  for(let i=0;i<w-10;i+=16)p('#ee911b',x+i,y,x+i+8,y,x+i+16,y+h,x+i+8,y+h)
 }
 plate(0,0,128,128)
 if(type===0||type===1){
  for(let i=0;i<128;i+=64)for(let j=0;j<128;j+=64){
   plate(i,j,64,64,'#3a4855','#283547')
   for(let x of [i+4,i+58])for(let y of [j+5,j+56])r('#101a27',x,y,2,2)
   for(let k=0;k<8;k++)r('#192330',i+11+k*5,j+9,3,7)
   if(type===0)r('#38445a',i+7,j+49,38,1)
  }
  if(type===1)for(let i of [6,110]){
   plate(i-4,5,20,118);light(i,11,11,49);light(i,68,11,49)
  }
 }else{
  plate(0,0,128,21);plate(0,110,128,18)
  for(let i=0;i<6;i++)r('#101a29',8,3+2*i,111,1)
  if(type===2){
   for(let i of [4,65]){
    plate(i,20,59,94);r('#09111e',i+4,23,51,86)
    for(let j=24;j<106;j+=12){
     plate(i+5,j,49,11,'#394251','#162132')
     for(let k=0;k<11;k++)r('#080e19',i+8+k*2,j+3,1,6)
     for(let k=0;k<4;k++)r(['#0d495d','#1b7b96','#3ceaf8','#ffaa36','#101425'][rand(5)],i+32+k*5,j+4,3,2)
    }
    light(i+10,15,37,3);light(i+6,117,43,3)
   }
  }else if(type===3){
   plate(10,12,108,104,'#515967','#232635')
   stripes(16,16,96,7);stripes(16,93,96,7)
   r('#a23f20',17,26,94,64)
   r('#cb5020',20,29,88,58)
   g.font='900 65px monospace';g.fillStyle='#ffdaa0';g.fillText('01',25,78)
   light(33,110,62,5,true)
  }else{
   for(let i of [0,98]){plate(i,0,30,128);light(i+11,19,7,78,type===4);r('#0b1018',i+2,101,26,12)}
   for(let i of [32,56,80]){
    r('#111b2c',i,19,17,95)
    r('#485565',i+2,19,10,95)
    r('#778290',i+4,19,3,95)
    for(let j of [24,66,100])plate(i-1,j,20,8)
   }
   stripes(32,113,64,7)
  }
 }
 for(let i=0;i<3600;i++)r(rand(2)?'#0000001c':'#ffffff09',rand(128),rand(128),rand(3)+1,1)
 return new Uint32Array(g.getImageData(0,0,128,128).data.buffer)
}
const textures=[0,1,2,3,4,5].map(texture)

function weapon(level){
 const g=surface(200,121),[r,p]=tools(g),t=guns[level].color
 const iron='#263143',black='#080f1c',steel='#667382',white='#a9bdc6'
 function both(fn){fn();g.save();g.translate(200,0);g.scale(-1,1);fn();g.restore()}
 both(()=>{
  p(black,0,121,15,101,40,87,56,54,76,43,76,17,88,6,100,6,100,121)
  p('#54312b',0,121,26,98,51,85,72,121)
  for(let i=0;i<4;i++)p('#ae5b25',9+10*i,121-6*i,19+10*i,112-6*i,30+10*i,121)
  p(steel,77,47,78,18,89,8,100,8,100,44)
  p(iron,80,48,80,20,89,12,100,12,100,48)
  r(black,91,5,9,13);r(t,94,7,4,6)
  // Barrel rings, capacitors and the outer shroud.
  for(let i=0;i<4;i++){
   const x=76-i*3,y=24+i*8
   p(black,x-2,y+18,x-2,y+6,x+6,y,100,y,100,y+18)
   r(i===1?t:steel,x+5,y+1,19+i*3,3);r(steel,x,y+6,3,6)
  }
  const x=level===0?48:level===1?38:29
  p(black,x-9,115,x-9,84,x+12,39,x+33,39,x+36,121)
  p(steel,x-6,86,x+13,42,x+30,42,x+13,86)
  p(iron,x-5,83,x+14,47,x+30,47,x+22,80)
  for(let i=0;i<4;i++){
   r(black,x+12-3*i,48+8*i,14,7)
   r(t,x+13-3*i,49+8*i,12,4)
  }
  p('#465566',x-7,121,x-7,84,x+20,78,x+29,97,x+29,121)
  r(black,x,91,24,30)
  r(t,x+4,94,6,23);r(white,x+5,95,2,16)
  p(black,49,121,50,91,69,55,77,46,100,46,100,121)
  p(steel,52,119,53,92,72,56,79,49,100,49,100,121)
  p(white,54,98,55,89,75,53,83,49,100,49,100,51,79,52)
  p(iron,54,121,54,98,75,63,100,63,100,121)
  p('#141b29',65,121,67,86,78,72,100,72,100,121)
  p(black,71,121,71,90,81,79,100,79,100,121)
  p(t,57,96,73,68,77,68,61,96)
  for(let i=0;i<3;i++)r(black,80,53+i*4,20,2)
  r('#38495a',54,105,14,12);r('#0d131e',57,107,7,7);r(white,58,108,5,2)
 })
 r('#253c46',76,87,48,25);r('#08151d',78,89,44,21)
 g.font='bold 17px monospace';g.textAlign='center';g.fillStyle=t;g.fillText(guns[level].short,100,105)
 return g.canvas
}
const weapons=guns.map((_,i)=>weapon(i))

// Tile the console with grain, casting seams and small scratches.
function consoleMetal(){
 const g=surface(128,96),[rect]=tools(g)
 let seed=4771
 function noise(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let y=0;y<96;y++){
  const band=119-y*.45+10*noise()
  for(let x=0;x<128;x++){
   const l=Math.round(band+noise()*33)
   rect('rgb('+l+','+(l-2)+','+(l-7)+')',x,y,1,1)
  }
 }
 for(let i=0;i<50;i++){
  const x=noise()*128|0,y=noise()*96|0,w=noise()*12|0
  rect('#1a13132a',x,y,w,1);rect('#fff7df1c',x,y+1,w,1)
 }
 $('status').style.setProperty('--metal','url('+g.canvas.toDataURL()+') repeat-x center/auto 100%')
}
consoleMetal()
