'use strict'
const screenCanvas=$('screen'),ctx=screenCanvas.getContext('2d',{alpha:false})
const radar=$('map').getContext('2d')
let W,H,F,pixels,frame,depth,mid
function resize(){
 const ratio=screenCanvas.clientWidth/Math.max(1,screenCanvas.clientHeight)
 W=screenCanvas.width=Math.min(850,Math.max(284,Math.round(390*ratio)))
 H=screenCanvas.height=Math.round(W/ratio)
 F=Math.max(H*.65,W*.59)
 ctx.imageSmoothingEnabled=false
 frame=ctx.createImageData(W,H)
 pixels=new Uint32Array(frame.data.buffer)
 depth=new Float32Array(W)
}
window.addEventListener('resize',resize)
resize()
function project(x,y){
 x-=player.x;y-=player.y
 const z=x*player.sin+y*player.cos
 return {x:Math.round(W/2+(x*player.cos-y*player.sin)*F/z),z}
}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
function tint(c,b){
 return 0xff000000|(((c&0xff00ff)*b>>8)&0xff00ff)|(((c&0xff00)*b>>8)&0xff00)
}
// Draw each patch on the ground plane before walls occlude the floor.
// In camera space a circle projects onto a short horizontal span at each depth.
function drawMud(p){
 const dx=p.x-player.x,dy=p.y-player.y
 const ahead=dx*player.sin+dy*player.cos,right=dx*player.cos-dy*player.sin
 const radius=p.radius*Math.min(1,p.life)
 if(ahead+radius<=0)return
 for(let row=mid+1;row<H;row++){
  const z=F*.5/(row-mid+.5),v=z-ahead
  if(Math.abs(v)>radius)continue
  const len=Math.sqrt(radius*radius-v*v)*F/z,cx=W*.5+right*F/z
  const x0=Math.max(0,Math.floor(cx-len)),x1=Math.min(W,Math.ceil(cx+len))
  for(let i=x0;i<x1;i++){
   const u=(i-cx)*z/F
   const d=(u*u+v*v)/(radius*radius)
   const speck=((Math.floor(u*17)*113^Math.floor(v*17)*197)&31)
   const edge=d+.08*Math.sin(u*17+v*9)+.035*Math.cos(v*24)
   if(edge>1)continue
   pixels[row*W+i]=edge>.91?0xff106aa2:edge>.82?0xff28bdca:
    speck===2?0xff75cbe4:speck<8?0xff134767:0xff185880
  }
 }
}
// Horizontal scanlines for the floor/ceiling, then one DDA ray per screen column.
function room(){
 const {x,y,sin,cos}=player
 for(let row=0;row<H;row++){
  const floor=row>=mid,z=F*.5/Math.abs(row-mid+.5),du=cos*z/F,dv=-sin*z/F
  let u=x+z*sin-W/2*du,v=y+z*cos-W/2*dv
  const b=Math.floor(245/(1+z*.10))
  for(let i=0,k=row*W;i<W;i++,k++,u+=du,v+=dv){
   if(z>22){pixels[k]=0xff100c09;continue}
   const tx=(u*128)&127,ty=(v*128)&127
   const lane=(u>6&&u<7)||(u>10&&u<11)
   if(floor){
    let c=tint(textures[0][tx+ty*128],b)
    if(lane){
     const dist=Math.abs(tx-64)
     if(dist<5)c=0xffeecc60
     else if(dist<9)c=0xff24201c
     else c+=((64-dist)>>2)*0x20100
    }
    if(v>10.55&&v<10.78&&u>7&&u<10)c=(tx+ty)&16?0xff133aac:0xff11111b
    pixels[k]=c
   }else{
    const panel=(Math.floor(u)+1)%3===0&&Math.floor(v)%3===1
    let c=tint(textures[panel?1:0][tx+128*ty],panel?Math.min(255,b+60):Math.floor(b*.63))
    if(lane){
     const dist=Math.abs(tx-64)
     if(dist<8)c=ty<7?0xff24170e:dist<4?0xff82ddff:0xff1344fc
     else c+=Math.floor((64-dist)*.72)*0x00103
    }
    pixels[k]=c
   }
  }
 }
 if(state!=='menu')for(const p of puddles)drawMud(p)
 for(let i=0;i<W;i++){
  const scale=(i-W/2)/F,dx=sin+cos*scale,dy=cos-sin*scale
  const stepX=dx<0?-1:1,stepY=dy<0?-1:1,ix=1/Math.abs(dx||1e-8),iy=1/Math.abs(dy||1e-8)
  let cx=Math.floor(x),cy=Math.floor(y),ax=(dx<0?x-cx:cx+1-x)*ix,ay=(dy<0?y-cy:cy+1-y)*iy,side,z
  do{
   side=ax<ay
   if(side){z=ax;cx+=stepX;ax+=ix}
   else{z=ay;cy+=stepY;ay+=iy}
  }while(plan[cy][cx]!== '#')
  depth[i]=z
  const tx=Math.floor((side?y+dy*z:x+dx*z)*128)&127
  const type=cx===8&&cy===11?3:cx===5||cx===11?4:(cx+cy)%4?2:5
  const t=textures[type],size=F/z,start=mid-size/2,end=Math.min(H,mid+size/2)
  const b=Math.floor((side?198:258)/(1+z*.082))
  for(let j=Math.max(0,Math.ceil(start));j<end;j++){
   const ty=Math.floor((j-start)*128/size)
   let c=t[tx+128*ty]
   if((c&255)>195||((c>>>16)&255)>184)pixels[i+j*W]=tint(c,245)
   else pixels[i+j*W]=tint(c,b)
  }
 }
 ctx.putImageData(frame,0,0)
}
// Screen-space drops stay within the same depth mask as the caster.
// Only the puddle left on defeat affects movement.
function dripMud(left,top,w,ground,time){
 const px=Math.max(1,Math.round(w/84))
 for(let i=0;i<3;i++){
  const t=(time*.92+i*.36)%1
  const x=left+Math.round(w*[.255,.51,.69][i])
  const lip=top+Math.round(w*(i===1?.71:.64))
  const y=Math.round(lip+(ground-lip)*Math.pow(t/.76,2))
  ctx.fillStyle='#653515'
  if(t<.76){
   const h=Math.round(px*(2+5*t))
   ctx.fillRect(x-px,y,4*px,h+px)
   ctx.fillStyle='#c38b26';ctx.fillRect(x,y,2*px,h)
   ctx.fillStyle='#f9de65';ctx.fillRect(x,y,px,px)
  }else{
   const u=(t-.76)/.24
   ctx.globalAlpha=1-u
   ctx.fillRect(x-5*px,ground,10*px,px*2)
   ctx.fillStyle='#e7b141'
   for(const side of [-1,1]){
    ctx.fillRect(x+Math.round(side*px*9*u),ground-Math.round(px*18*u*(1-u)),2*px,2*px)
   }
   ctx.globalAlpha=1
  }
 }
}
function sprite(obj,clock){
 const {x,z}=obj.proj
 if(z<.14)return
 const ammo=obj.ammo,def=demons[obj.kind]
 const lunge=!ammo&&obj.attack>0&&obj.attack<.22&&!reduce?1.09:1
 const sz=Math.min(F/z,H*1.04)*lunge
 const w=Math.floor(sz*(ammo ? .4 : obj.small ? .57 : obj.kind===3 ? 1.13 : .94)),h=ammo?Math.floor(w*.82):w
 const left=Math.round(x-w/2),base=Math.round(mid+sz*.5),y=Math.floor((ammo?base-h:mid-h*.5)+Math.sin(clock*3+obj.x)*sz*.035)
 if(left>W||left+w<0)return
 let start=Math.max(0,left-Math.ceil(w/2)),end=Math.min(W,left+Math.ceil(w*1.5))
 while(start<end&&depth[start]<z)start++
 while(end>start&&depth[end-1]<z)end--
 if(end<=start)return
 const art=ammo?null:enemies[obj.kind]
 ctx.save()
 // Clip each visible span, including the case where a pillar hides the middle.
 ctx.beginPath()
 for(let i=start;i<end;){
  const first=i
  while(i<end&&depth[i]>=z)i++
  if(first<i)ctx.rect(first,0,i-first,H)
  while(i<end&&depth[i]<z)i++
 }
 ctx.clip()
 ctx.fillStyle='#030010aa';ctx.beginPath();ctx.ellipse(x,base,sz*(ammo ? .22 : obj.small ? .23 : .37),sz*.047,0,0,7);ctx.fill()
 ctx.globalCompositeOperation='lighter'
 ctx.globalAlpha=ammo ? .8 : obj.phased ? .2 : .46
 ctx.drawImage(ammo?lights[ammo]:art.glow,x-w,y-h*.45,w*2,h*2)
 ctx.globalCompositeOperation='source-over'
 ctx.globalAlpha=obj.phased ? .32 : 1
 const time=reduce?0:clock+(obj.y-obj.x)*.13+4
 const beat=Math.floor(time*(obj.small||obj.rush>0?12:6))%4
 const img=ammo?crates[ammo]:art.frames[beat===3?1:beat]
 if(obj.flash>0)ctx.filter='brightness(210%)'
 if(obj.phased){
  ctx.fillStyle='#b687ff'
  for(let i=0;i<6;i++)ctx.fillRect(left,y+Math.round(h*((clock*.9+i/6)%1)),w,1)
  ctx.globalAlpha=.32
 }
 if(obj.kind===2&&!reduce){
  for(let row=0;row<84;row+=6){
   const offset=Math.round(w*(obj.phased ? .05 : .017)*Math.sin(time*8+row*.16))
   const start=Math.round(row*h/84),end=Math.round((row+6)*h/84)
   ctx.drawImage(img,0,row,84,6,left+offset,y+start,w,end-start)
  }
 }else ctx.drawImage(img,left,y,w,h)
 if(obj.kind===0&&!reduce)dripMud(left,y,w,base,time)
 ctx.restore()
 if(!ammo&&state==='play'&&z<7&&depth[x]>=z){
  const line=Math.max(2,Math.floor(y+h*.06))
  ctx.fillStyle='#100815';ctx.fillRect(x-14,line,28,3);ctx.fillStyle=def.color;ctx.fillRect(x-13,line+1,Math.ceil(26*obj.hp/(obj.small?1:def.hp)),1)
 }
}
function drawMap(){
 const g=radar
 g.setTransform(1,0,0,-1,0,102)
 g.clearRect(0,0,102,102);g.fillStyle='#485766'
 for(let i=0;i<N*N;i++)if(plan[Math.floor(i/N)][i%N]==='#')g.fillRect(i%N*6,Math.floor(i/N)*6,6,6)
 for(const o of drops)if(!(o.respawn>0)){g.fillStyle=guns[o.ammo].color;g.fillRect(o.x*6-2,o.y*6-2,4,4)}
 g.fillStyle='#b39228'
 for(const o of puddles){g.beginPath();g.arc(o.x*6,o.y*6,o.radius*6,0,7);g.fill()}
 g.fillStyle='#ff4757'
 for(const o of mobs){g.beginPath();g.arc(o.x*6,o.y*6,2.4,0,7);g.fill()}
 g.save();g.translate(player.x*6,player.y*6);g.rotate(-player.a)
 g.fillStyle='#fff';g.beginPath();g.moveTo(-4,-4);g.lineTo(4,-4);g.lineTo(0,6);g.fill();g.restore()
}
function render(clock){
 const menu=state==='menu'
 mid=Math.round(H*(menu&&W<=H ? .63 : .5))
 player.sin=Math.sin(player.a);player.cos=Math.cos(player.a)
 room()
 const list=menu?[...preview]:[...drops.filter(o=>!(o.respawn>0)),...mobs]
 for(const o of list)o.proj=project(o.x,o.y)
 list.sort((a,b)=>b.proj.z-a.proj.z)
 for(const o of list)sprite(o,clock)
 if(menu){
  ctx.fillStyle='#ffad45'
  for(let i=0;i<48;i++){
   const x=(W*(i*.618%1)+Math.sin(i+clock)*5),y=(i*173+H*13-clock*8*(1+i%3))%H
   ctx.globalAlpha=.5+Math.sin(i+clock*2)*.5;ctx.fillRect(x,y,1,1+i%2)
  }
  ctx.globalAlpha=1
  return
 }
 for(const s of sparks){
  const pt=project(s.x,s.y)
  if(pt.z<.15||depth[pt.x]<pt.z)continue
  ctx.fillStyle=s.color
  ctx.fillRect(pt.x,mid+(s.height*F/pt.z),Math.ceil(4/pt.z),Math.ceil(5/pt.z))
 }
 const w=Math.min(W*.66,H*.58),h=w*.605,x=Math.round(W/2-w/2+Math.sin(bob)*4)
 const y=Math.round(H-h+Math.cos(bob*2)*2+kick*14)
 if(kick>.48){
  ctx.globalCompositeOperation='lighter'
  ctx.drawImage(lights[mode],W/2-w/2,y-w/2,w,w)
  ctx.globalCompositeOperation='source-over'
  const [r,p]=tools(ctx),a=Math.floor(W/2)
  p(guns[mode].color,a-11,y+10,a-21,y-20,a-5,y-11,a,y-34,a+8,y-10,a+19,y-22,a+11,y+10)
  r('#ffffff',a-5,y-13,11,24)
 }
 ctx.drawImage(weapons[mode],x,y,w,h)
 if(hurt>0){
  ctx.save()
  ctx.translate(W/2,H/2);ctx.rotate(hitBearing-player.a)
  ctx.fillStyle='#ff5440';ctx.beginPath()
  ctx.moveTo(-12,-37);ctx.lineTo(0,-45);ctx.lineTo(12,-37);ctx.lineTo(0,-40);ctx.fill()
  ctx.restore()
  ctx.fillStyle='rgba(234,18,27,'+hurt*.35+')';ctx.fillRect(0,0,W,H)
 }
 drawMap()
}
