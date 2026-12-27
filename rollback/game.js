'use strict'
let hitBearing=0,puddles=[],mudTime=0,music=true
const track=$('track')
track.volume=.37
function syncMusic(){
 if(state!=='play'||!music){track.pause();return}
 track.play().catch(error=>{
  if(error.name==='AbortError')return
  music=false
  $('music').setAttribute('aria-pressed','false')
  notice('Музыка недоступна')
 })
}
function toggleMusic(){
 music=!music
 $('music').setAttribute('aria-pressed',String(music))
 syncMusic()
}
let state='menu',player,mobs,drops,sparks,wave,score,hp,mode,ammo,cooldown,kick,bob,hurt,flow,flowTime
let preview=[],queue,spawnTimer,breakTime,clock=0,quipTime,noticeTime,hintTime,sound=true,audio
let best=0,manualFrom,turn=0,stickX=0,stickY=0,touchFire=false,mouseFire=false
const keys=new Set(),mobile=matchMedia('(pointer:coarse)'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
try{best=Number(localStorage.getItem('rollback-best'))||0}catch{}
const scoreText=n=>String(n).padStart(6,'0')
const text=(id,value)=>{const el=$(id);if(el.textContent!==String(value))el.textContent=value}
function beep(from,to,length,volume=.07,type='square'){
 if(!sound||!audio)return
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
 osc.type=type;osc.frequency.value=from;osc.frequency.exponentialRampToValueAtTime(to,now+length)
 gain.gain.value=volume;gain.gain.exponentialRampToValueAtTime(.0001,now+length)
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now+length)
}
function enableAudio(){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function toggleSound(){
 sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));enableAudio();beep(480,690,.16)
}
function say(line,seconds=4){
 text('quip',line);quipTime=seconds
 $('talk').hidden=false
 if(!reduce){$('talk').classList.remove('pop');void $('talk').offsetWidth;$('talk').classList.add('pop')}
}
function notice(s,time=1.6){
 text('notice',s);noticeTime=time
}
const hudButtons=guns.map((gun,i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--t',gun.color)
 b.title=b.ariaLabel=(i+1)+' · '+gun.name
 b.innerHTML='<b>'+(i+1)+'</b><span>'+gun.short+'</span><em></em>'
 b.onclick=()=>equip(i)
 b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){e.preventDefault();equip(i)}})
 $('modes').appendChild(b)
 return b
})
function animatePortrait(){
 const t=clock%7
 const pose=reduce?'center':t>=1.6&&t<2.6?'left':t>=4.7&&t<5.9?'right':'center'
 const el=$('portrait')
 if(el.dataset.pose!==pose)el.dataset.pose=pose
}
function updateHUD(){
 text('round',wave+'/'+waves.length);text('score',scoreText(score))
 text('life',hp+'%');text('supply',mode?ammo[mode]:'∞')
 $('supply').classList.toggle('unlimited',!mode)
 $('hp').classList.toggle('low',hp<=30)
 hudButtons.forEach((b,i)=>{
  b.lastChild.textContent=i?ammo[i]+'/'+guns[i].max:'∞'
  b.classList.toggle('dry',ammo[i]===0)
  b.classList.toggle('active',mode===i);b.setAttribute('aria-pressed',String(mode===i))
 })
}
function equip(i){
 if(state!=='play'||!guns[i])return
 mode=i;updateHUD();beep(250,500,.08)
 if(ammo[i])notice(guns[i].name,.75)
 else notice('Нет зарядов · ищи '+guns[i].short+' на радаре')
}
function clearInput(){
 keys.clear();stickX=stickY=turn=0;mouseFire=touchFire=false
 $('stick').firstChild.style.transform=''
}
function change(next){
 state=next;document.body.dataset.state=next
 const playing=state==='play',home=state==='menu'
 const arena=!home&&!(state==='help'&&manualFrom==='menu')
 if(document.body.hasAttribute('data-arena')!==arena){
  document.body.toggleAttribute('data-arena',arena);resize()
 }
 syncMusic()
 $('home').hidden=$('back').hidden=!home
 $('hud').hidden=$('pause').hidden=!playing
 $('modal').hidden=home||playing
 $('talk').hidden=!home&&(!playing||quipTime<=0)
 if(!playing&&document.pointerLockElement)document.exitPointerLock()
 if(!playing)showMud(false)
 else showMud(mudTime>0)
 clearInput();document.activeElement?.blur()
}
function menu(){
 change('menu');text('best',scoreText(best))
 preview=[{kind:1},{kind:0},{kind:2}]
 player={x:8.5,y:4.3,a:0}
 positionTitle()
 say('Я просил убрать аномалии. Про пушку ничего не говорил.',Infinity)
}
function positionTitle(){
 if(state!=='menu')return
 titleDrawn=false
 const narrow=W<=H
 player.a=narrow?0:-.29
 // Arrange the title tableau by projected size so it clears the logo at any aspect ratio.
 const places=narrow?[[.18,.34],[.5,.51],[.82,.34]]:[[.568,.146],[.736,.285],[.914,.162]]
 preview.forEach((o,i)=>{
  const [u,size]=places[i],z=F*.94/(size*W),dx=(u-.5)*W*z/F
  o.x=player.x+Math.sin(player.a)*z+Math.cos(player.a)*dx
  o.y=player.y+Math.cos(player.a)*z-Math.sin(player.a)*dx
 })
}
window.addEventListener('resize',()=>{
 if(state==='menu')positionTitle()
 else if(state!=='play'&&mobs&&!(state==='help'&&manualFrom==='menu'))render(clock)
})
const comments=[
 'Я выдал доступ на чтение. Откуда у них зубы?!',
 'Вторая волна. Да, эту тоже надо сдать.',
 'Два дежурных врача ушли домой. Вот тебе и Write skew.',
 'Фантомов в ведомость не вписывай. Они уже отчислены.',
 'Последняя волна. Автомат только у тебя.'
]
function beginWave(){
 wave++;breakTime=0
 queue=waves[wave-1].slice();spawnTimer=.45
 say(comments[wave-1]);notice('Волна '+wave+' / '+waves.length)
 if(wave>1)hp=Math.min(100,hp+20)
 updateHUD()
}
function start(){
 enableAudio();track.currentTime=0;change('play')
 puddles=[];mudTime=0;showMud(false)
 player={x:8.5,y:4.3,a:0}
 wave=score=mode=flowTime=cooldown=kick=hurt=bob=0;animatePortrait()
 mobs=[];sparks=[];hp=100;hintTime=6
 ammo=guns.map(g=>g.start)
 drops=pickups.map(([x,y,a])=>({x,y,ammo:a,respawn:0}))
 text('target','');beginWave()
 beep(120,500,.38)
}
function modal(next,title,html,label){
 change(next)
 text('heading',title);$('desc').innerHTML=html;text('resume',label)
 $('manual').hidden=$('leave').hidden=state==='help'
 $('modal').firstElementChild.scrollTop=0
 $('resume').focus({preventScroll:true})
}
function help(){
 manualFrom=state==='menu'?'menu':{state,title:$('heading').textContent,html:$('desc').innerHTML,label:$('resume').textContent}
 modal('help','Как играть',
 '<b>Останови пять волн.</b> Красные точки на радаре — демоны. Подбери жёлтые и фиолетовые ящики, пройдя по ним. Заряды выпадают и из врагов.'+
 demons.map((d,i)=>'<div class="row"><canvas width="84" height="84"></canvas><div><b style="color:'+d.color+'">'+d.name+'</b> · '+d.ru+'<br>Минимум — '+guns[d.level].name+'<small>'+d.ability+'</small></div></div>').join('')+
 '<small>Уровни по стандарту SQL. В PostgreSQL Repeatable Read блокирует и фантомы, но допускает Write skew. Serializable может прервать транзакцию, тогда её нужно повторить.</small>'+
 '<b>Точный выбор даёт +50 очков.</b> Сильное оружие работает и против слабых демонов, но запас ограничен. После волны восстанавливается 20 здоровья.<p>'+
 (mobile.matches||innerWidth<=820?'Слева движение, справа огонь. Веди пальцем по арене для поворота. Касайся режима для смены оружия.':'WASD — движение, ← → или мышь — поворот. Щёлкни по арене для захвата мыши. Пробел или ЛКМ — огонь. 1–3 или колесо — оружие. B — музыка, M — эффекты. Esc или P — пауза.')+'</p>','Назад')
 $('desc').querySelectorAll('canvas').forEach((el,i)=>el.getContext('2d').drawImage(enemies[i].frames[0],0,0))
}
function pause(){
 if(state!=='play')return
 modal('paused','Пауза','Волна '+wave+' из 5 · '+score+' очков.','Продолжить')
}
function finish(win){
 const record=score>best
 if(record){best=score;try{localStorage.setItem('rollback-best',String(best))}catch{}}
 beep(win?240:120,win?1050:29,.8)
 modal(win?'win':'lost',win?'COMMIT · База спасена':'ROLLBACK · Сбой',
 '<b>'+score+' очков</b> · Волна '+wave+' / 5'+(record?' · Новый рекорд!':'')+
 '<p>Никита — «'+(win?'Сериализуемость доказал. Теперь объясни без оружия.':'Откат засчитан. А вот попытка — нет.')+'»</p>','Ещё раз')
}
function resume(){
 if(state==='help'){
  if(manualFrom==='menu')menu()
  else{
   const last=manualFrom
   modal(last.state,last.title,last.html,last.label)
  }
 }else if(state==='paused'){change('play');enableAudio()}
 else start()
}
function canSee(a,b,wide=false){
 const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*10)
 for(let i=1;i<n;i++){
  const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n
  if(wide?!free(x,y):wall(x,y))return false
 }
 return true
}
const free=(x,y)=>!wall(x-.19,y-.19)&&!wall(x+.19,y-.19)&&!wall(x-.19,y+.19)&&!wall(x+.19,y+.19)
function move(o,dx,dy){
 if(free(o.x+dx,o.y))o.x+=dx
 if(free(o.x,o.y+dy))o.y+=dy
}
const distance=o=>Math.hypot(o.x-player.x,o.y-player.y)
function spawn(kind){
 const pts=portals.map(([x,y])=>({x,y})).filter(p=>distance(p)>3&&!mobs.some(m=>Math.hypot(m.x-p.x,m.y-p.y)<.8))
 const front=pts.filter(o=>Math.abs(project(o.x,o.y).x-W/2)<W*.41&&project(o.x,o.y).z>0&&canSee(player,o))
 const pool=front.length&&Math.random()<.78?front:pts
 const o=wave===1&&queue.length===4?{x:8.5,y:9}:pool[Math.floor(Math.random()*pool.length)]||{x:8.5,y:9}
 mobs.push({...o,kind,hp:demons[kind].hp,attack:.55,flash:0,age:0})
 beep(67,49,.36,.04,'triangle')
}
function target(){
 let best=null,near=Infinity
 for(const o of mobs){
  const pt=project(o.x,o.y)
  if(pt.z<.14||pt.z>=near||Math.abs(pt.x-W/2)>Math.min(F/pt.z,H*1.04)*(o.small ? .24:.38)||!canSee(player,o))continue
  best=o;near=pt.z
 }
 return best
}
function showMud(value){
 document.body.classList.toggle('muddy',value)
 $('condition').hidden=!value
}
function updateMud(dt){
 puddles=puddles.filter(p=>(p.life-=dt)>0)
 const prev=mudTime
 mudTime=puddles.some(p=>distance(p)<p.radius&&canSee(player,p)) ? .85:Math.max(0,mudTime-dt)
 if(!!prev!==!!mudTime)showMud(mudTime>0)
}
function split(o){
 for(const sign of [-1,1]){
  const child={...o,hp:1,small:true,attack:.7,flash:0}
  move(child,sign*player.cos*.42,-sign*player.sin*.42)
  mobs.push(child)
 }
}
function kill(o,exact){
 mobs.splice(mobs.indexOf(o),1)
 score+=exact?150:100
 beep(750,100,.21,.045)
 if(o.kind===0){
  puddles.push({x:o.x,y:o.y,life:7,radius:1.04})
  notice('Грязь на полу · обойди лужу',1.25)
 }else if(o.kind===1&&!o.small){
  split(o);notice('Раздвоение · ещё двое!',1.25)
 }else if(exact)notice('+150 · Точная изоляция',.78)
 // The split costs three shots. One charge always drops from the parent.
 const parent=o.kind===1&&!o.small
 if(parent||Math.random()<(o.small ? .18:.48)){
  const type=demons[o.kind].level||(Math.random()<.54?1:2)
  drops.push({x:o.x,y:o.y,ammo:type,loot:true,life:22})
 }
}
function shoot(o){
 if(state!=='play'||cooldown>0)return
 if(!ammo[mode]){
  cooldown=.3;beep(95,65,.06);notice('Нужны заряды '+guns[mode].short+' · смотри радар',1);return
 }
 cooldown=guns[mode].wait;ammo[mode]--;kick=1
 beep([370,220,150][mode],36,.16+mode*.06,.1,'sawtooth')
 beep(92,30,.19,.15,'triangle')
 if(o){
  if(o.phased){
   notice('Фантом неуязвим · дождись вспышки',1)
   beep(1000,430,.18,.04);updateHUD();return
  }
  const hit=damage(mode,o.kind),d=demons[o.kind]
  if(hit){
   o.hp-=hit;o.flash=.09
   for(let i=0;i<14;i++)sparks.push({x:o.x,y:o.y,height:0,vx:Math.random()*2-1,vy:Math.random()*2-1,vh:Math.random()*2-1,life:Math.random()*.32,color:d.color})
   if(o.hp<=0)kill(o,mode===d.level)
   else if(o.kind===3){
    o.rush=.88
    notice('Рывок · уходи в сторону!',.85)
   }
  }else{
   beep(740,710,.13,.06)
   notice('Иммунитет · нужен '+guns[d.level].name,1)
  }
 }
 updateHUD()
}
function collect(dt){
 for(let i=drops.length-1;i>=0;i--){
  const o=drops[i],a=o.ammo
  if(o.loot&&(o.life-=dt)<=0){drops.splice(i,1);continue}
  if(o.respawn>0){o.respawn-=dt;continue}
  if(distance(o)>.7||ammo[a]>=guns[a].max)continue
  const n=Math.min(guns[a].max-ammo[a],(o.loot||a===2)?1:2)
  ammo[a]+=n
  if(!reduce)hudButtons[a].animate([{filter:'brightness(2.4)'},{filter:'brightness(1)'}],{duration:380,easing:'steps(5)'})
  if(o.loot)drops.splice(i,1)
  else o.respawn=15
  notice('+'+n+' · '+guns[a].name,1);beep(590,1300,.16);updateHUD()
 }
}
function chase(o,dt){
 const dist=distance(o),d=demons[o.kind]
 o.flash-=dt
 o.age=(o.age||0)+dt
 if(o.kind===2){
  const was=o.phased
  o.phased=o.age%6>=1.8&&o.age%6<3.8
  if(was&&!o.phased){o.flash=.15;beep(370,870,.12,.04)}
 }
 if(o.rush>0)o.rush-=dt
 if(dist<.79&&canSee(o,player)){
  if(o.phased)return
  o.attack-=dt
  if(o.attack<=0){
   hitBearing=Math.atan2(o.x-player.x,o.y-player.y)
   o.attack=1.1;hp=Math.max(0,hp-(o.kind===3?19:12));hurt=1
   beep(130,25,.32,.13,'sawtooth');updateHUD()
  }
  return
 }
 o.attack=.45
 let dest=player
 if(!canSee(o,player,true)){
  const k=Math.floor(o.x)+Math.floor(o.y)*N
  const next=[k+1,k-1,k+N,k-N].find(j=>flow[j]>=0&&flow[j]<flow[k])
  if(next!==undefined){
   dest={x:next%N+.5,y:Math.floor(next/N)+.5}
   if(!canSee(o,dest,true))dest={x:k%N+.5,y:Math.floor(k/N)+.5}
  }
 }
 let dx=dest.x-o.x,dy=dest.y-o.y
 const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len
 for(const other of mobs)if(other!==o){
  const x=o.x-other.x,y=o.y-other.y,l=Math.hypot(x,y)
  if(l<.68&&l>.01){dx+=x/l*(.68-l)*2;dy+=y/l*(.68-l)*2}
 }
 const factor=o.small ? 1.38 : o.rush>0 ? 2.75 : o.phased ? .65 : 1
 const speed=d.speed*dt*(1+.07*wave)*factor
 move(o,dx*speed,dy*speed)
}
function step(dt){
 if((quipTime-=dt)<=0)$('talk').hidden=true
 if((noticeTime-=dt)<=0)text('notice','')
 $('hint').hidden=(hintTime-=dt)<=0||W<600
 cooldown-=dt;kick=Math.max(0,kick-dt*7);hurt=Math.max(0,hurt-dt*5)
 const down=k=>keys.has(k)?1:0
 player.a+=turn+dt*(down('ArrowRight')-down('ArrowLeft'))*2.35;turn=0
 player.cos=Math.cos(player.a);player.sin=Math.sin(player.a)
 const y=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')-stickY,x=down('KeyD')-down('KeyA')+stickX
 updateMud(dt)
 animatePortrait()
 const speed=dt*3.6*(mudTime>0 ? .45:1)/Math.max(1,Math.hypot(x,y))
 if(x||y){
  move(player,(x*player.cos+y*player.sin)*speed,(y*player.cos-x*player.sin)*speed)
  if(!reduce)bob+=dt*9
 }
 if((flowTime-=dt)<=0){flow=distances(player.x,player.y);flowTime=.19}
 if(queue.length&&(spawnTimer-=dt)<=0){
  spawn(queue.shift());spawnTimer=wave===1?2.45:2.05-wave*.16
 }
 for(const o of mobs)chase(o,dt)
 if(hp<=0){finish(false);return}
 collect(dt)
 const o=target()
 if(o){
  const d=demons[o.kind]
  text('target',d.name+(o.phased?' · ИММУНИТЕТ':(o.small?' ×½':'')+' · '+(d.level+1)+' '+guns[d.level].short))
  $('target').style.color=mode>=d.level?d.color:'#ff647c'
 }else text('target','')
 if(mouseFire||touchFire||down('Space'))shoot(o)
 sparks=sparks.filter(s=>(s.life-=dt)>0)
 for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.height+=s.vh*dt;s.vh+=2*dt}
 if(!queue.length&&!mobs.length){
  if(wave===waves.length){finish(true);return}
  if(!breakTime){breakTime=4;notice('Волна пройдена · Собери заряды',3.3);beep(365,870,.4)}
  if((breakTime-=dt)<=0)beginWave()
 }
}
$('start').onclick=start;$('help').onclick=$('manual').onclick=help
$('leave').onclick=menu;$('pause').onclick=pause;$('resume').onclick=resume
$('sound').onclick=toggleSound;$('music').onclick=toggleMusic
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
window.addEventListener('keydown',e=>{
 const k=e.code
 if(e.repeat)return
 if(k==='Escape'&&document.pointerLockElement)return
 if(k==='Escape'||k==='KeyP'){
  if(state==='play')pause()
  else if(state==='paused'||state==='help')resume()
  return
 }
 if(k==='KeyB'){toggleMusic();return}
 if(k==='KeyM'){toggleSound();return}
 if(state!=='play')return
 if(k.startsWith('Arrow')||k==='Space')e.preventDefault()
 if(/^Digit[123]$/.test(k))equip(+k.at(-1)-1)
 keys.add(k)
 if(k==='Space')shoot(target())
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{if(state==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)pause()})
screenCanvas.addEventListener('wheel',e=>{if(state==='play')equip((mode+(e.deltaY>0?1:2))%3)})
let drag=null
screenCanvas.onpointerdown=e=>{
 if(state!=='play'||e.button!==0)return
 if(e.pointerType==='mouse'){
  mouseFire=true;shoot(target())
  if(!document.pointerLockElement&&screenCanvas.requestPointerLock){
   try{screenCanvas.requestPointerLock()?.catch(()=>{})}catch{}
  }
 }
 drag={id:e.pointerId,x:e.clientX}
}
document.addEventListener('pointermove',e=>{
 if(state!=='play')return
 if(document.pointerLockElement===screenCanvas){turn+=e.movementX*.003;return}
 if(drag?.id===e.pointerId){
  turn+=(e.clientX-drag.x)*3.9/innerWidth;drag.x=e.clientX
 }
})
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{
 if(e.pointerType==='mouse')mouseFire=false
 if(drag?.id===e.pointerId)drag=null
})
const stick=$('stick'),fire=$('fire')
function steer(e){
 const b=stick.getBoundingClientRect()
 const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const r=Math.max(b.width*.35,Math.hypot(x,y))
 stickX=x/r;stickY=y/r
 stick.firstChild.style.transform='translate('+stickX*62+'%,'+stickY*62+'%)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
stick.onlostpointercapture=()=>{stickX=stickY=0;stick.firstChild.style.transform=''}
fire.onpointerdown=e=>{fire.setPointerCapture(e.pointerId);touchFire=true;shoot(target())}
fire.onlostpointercapture=()=>touchFire=false
let previous=-100,titleDrawn=false
function animate(now){
 requestAnimationFrame(animate)
 if(document.hidden||now-previous<(state==='play'?12:40)||state==='menu'&&reduce&&titleDrawn)return
 const dt=Math.min(.06,(now-previous)/1000);previous=now
 if(state==='menu'||state==='play'){
  if(state==='play')step(dt)
  if(!reduce||state==='play')clock+=dt
  render(clock)
  titleDrawn=state==='menu'
 }
}
menu();requestAnimationFrame(animate)
