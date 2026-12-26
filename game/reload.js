// Pre-rendered pixel frames, in the same local coordinates as the seated pose.
function loadFrame(angle,x,y,tilt,cartridge){
 const frame=document.createElement('canvas');frame.width=frame.height=224;
 const c=frame.getContext('2d');
 function rect(color,...r){c.fillStyle=color;c.fillRect(...r)}
 function poly(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
 function sleeve(a,b,u,v){
  c.save();c.translate(a,b);c.rotate(Math.atan2(v-b,u-a));let l=Math.hypot(u-a,v-b);
  poly('#130d0a',-12,-19,l,-12,l,13,0,20,-16,10);
  c.save();c.clip();rect('#69462f',-16,-19,l+20,29);
  for(let i=-16;i<l;i+=16){rect('#241812',i,-20,8,40);rect('#9b6845',i+11,-18,1,37)}
  for(let i=-16;i<19;i+=15){rect('#100b09b8',-16,i,l+16,8);rect('#efb16a4a',-16,i+10,l+16,1)}
  rect('#09050399',-17,4,l+19,16);rect('#bd4020',-16,-18,l+12,2);
  rect('#211710',l-9,-14,10,30);rect('#ab8051',l-3,-12,4,25);c.restore();c.restore()
 }
 function hand(a,b,r,left){
  c.save();c.translate(a,b);c.rotate(r);if(left)c.scale(-1,1);
  poly('#34170e',-14,4,-10,-9,2,-13,13,-8,14,4,8,11,-8,10);
  poly('#995332',-13,1,-9,-8,2,-10,11,-6,9,4,1,8,-11,5);
  for(let i=0;i<4;i++){let px=-6+i*5,py=-10+Math.abs(i-1)*2;
   rect('#4c2417',px,py,5,13);rect('#b16a41',px,py,4,10);rect('#f3b77b',px,py,4,3);rect('#754126',px,py+6,3,1)}
  poly('#cb8050',-12,-6,-6,-11,4,-6,3,-2,-5,-4,-10,2);rect('#f3b579',-7,-10,5,2);c.restore()
 }
 sleeve(190,182,156,161+angle*48);
 c.save();c.translate(103,150);c.rotate(tilt);
 poly('#100a08',-87,4,-36,-3,-9,-7,4,6,-34,11,-82,28);
 poly('#602611',-84,6,-35,-1,-9,-5,-9,5,-36,8,-80,24);
 poly('#aa5424',-83,6,-23,-2,-44,4,-82,11);
 rect('#e59153',-84,5,8,2);rect('#170d09',-87,5,4,23);
 rect('#140e0b',-30,-9,32,20);rect('#73614e',-29,-8,30,11);rect('#d6ae78',-28,-8,30,2);rect('#32261f',-26,-4,23,6);
 c.rotate(angle);rect('#070506',0,-14,111,21);rect('#6f5a46',0,-13,109,6);rect('#e3bb84',0,-13,109,1);rect('#29211e',0,-10,109,3);rect('#937d68',0,-5,109,2);rect('#3d312a',0,-3,109,5);
 rect('#180c07',20,1,55,10);rect('#823816',21,2,52,5);rect('#cd7336',22,2,50,1);rect('#110906',102,-15,6,20);
 rect('#aa7f51',1,-13,3,17);rect('#20130c',4,-12,4,15);c.restore();
 hand(154,154+angle*49+tilt*48,.3,true);
 sleeve(34,184,x-5,y+6);
 if(cartridge){c.save();c.translate(x+7,y+6);c.rotate(.48);for(let n of [0,8]){
 rect('#520b04',n,0,8,21);rect('#c8290e',n+1,0,6,19);rect('#ff7643',n+2,1,2,17);rect('#b77629',n,-2,8,6);rect('#ffd584',n,-2,7,2)
 }c.restore()}
 hand(x,y,.45,false);
 const pixels=c.getImageData(0,0,224,224);
 let seed=23;
 for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]){
 seed=seed*16807%2147483647;
 for(let j=0;j<3;j++)pixels.data[i+j]*=.7+seed/3600000000
 }
 c.putImageData(pixels,0,0);return frame
}
const poses=[
 [0,67,156,-.14],[.21,70,152,-.08],[.48,73,146,-.04],
 [.48,66,119,-.04,1],[.48,80,109,-.04,1],[.48,93,115,-.04,1],
 [.48,100,124,-.04,1],[.48,103,135,-.04],[.48,97,139,-.04],
 [.44,77,151,-.04],[.17,71,157,-.1],[0,70,157,-.15],[0,70,157,-.09]
];
const loadFrames=[];
let preparing;
function prepareReload(){
 return preparing??=(async()=>{
  for(const args of poses){
   await new Promise(resolve=>setTimeout(resolve,16));
   loadFrames.push(loadFrame(...args))
  }
 })()
}
async function reloadGun(){
 message(round?'ПЕРЕЗАРЯДКА':'ЗАРЯДКА');
 pose(2);cock();await wait(320);
 await prepareReload();pose(1);man.classList.add('loading');
 const sprite=$('loadSprite'),c=sprite.getContext('2d');sprite.hidden=false;
 for(let i=0;i<loadFrames.length;i++){
  c.clearRect(0,0,224,224);c.drawImage(loadFrames[i],0,0);
  if(i===2||i===11)cock();
  if(i===6||i===8)noise(.105,3900,.45);
  await wait([140,90,200,120,240,125,155,140,175,120,90,110,220][i])
 }
 man.classList.remove('loading');sprite.hidden=true;pose(2);await wait(280);pose(1)
}
