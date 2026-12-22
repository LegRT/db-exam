// Hidden Flappy Bird mini-game triggered by clicking the Santa chick in the sidebar logo.
let flappyRaf=0,flappyKey=null
function stopFlappy(){
 if(flappyRaf){cancelAnimationFrame(flappyRaf);flappyRaf=0}
 if(flappyKey){document.removeEventListener('keydown',flappyKey);flappyKey=null}
}
function openFlappy(){
 const dlg=$('#modal')
 if(!dlg)return
 stopFlappy()
 dlg.classList.add('flappy-modal')
 dlg.innerHTML=`<div class="split mb"><div class="row" style="gap:10px"><span class="eyebrow" style="color:#F5A6F0">Пасхалка</span><h3 style="margin:0">Flappy Chick</h3></div>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="flappy-wrap">
  <canvas id="flappyCanvas" width="380" height="480" aria-label="Игра Flappy Chick"></canvas>
  <div class="flappy-hud">
   <span class="neon-num flappy-score" id="flappyScore">0</span>
   <span class="sm muted" id="flappyBest">Рекорд: 0</span>
  </div>
  <div class="flappy-overlay" id="flappyOverlay">
   <p id="flappyMsg">Пролети между колоннами SQL</p>
   <button class="btn primary" id="flappyStart">Играть</button>
   <small class="muted">Space / ↑ / клик</small>
  </div>
 </div>`
 dlg.onclose=()=>{stopFlappy();dlg.classList.remove('flappy-modal');dlg.onclose=null}
 dlg.showModal()

 const canvas=$('#flappyCanvas'),ctx=canvas.getContext('2d')
 const scoreEl=$('#flappyScore'),bestEl=$('#flappyBest'),overlay=$('#flappyOverlay'),msgEl=$('#flappyMsg'),startBtn=$('#flappyStart')
 const W=380,H=480,dpr=Math.min(window.devicePixelRatio||1,2)
 canvas.width=W*dpr;canvas.height=H*dpr;ctx.scale(dpr,dpr)

 const bestKey='db-prep-flappy-best'
 let best=0
 try{best=+localStorage.getItem(bestKey)||0}catch{}
 bestEl.textContent='Рекорд: '+best

 const img=new Image()
 if(A.chiks?.['1557'])img.src='data:image/svg+xml;base64,'+A.chiks['1557']

 const G=1320,JUMP=-410,SPEED=165,PIPE_W=56,GAP=138,SPAWN=1.55
 let state='ready',bird,pipes,score,spawnTimer,last=0,bob=0

 function reset(){
  bird={x:96,y:H/2-18,vy:0,r:17}
  pipes=[];score=0;spawnTimer=0.45
  scoreEl.textContent='0'
 }
 function start(){
  reset();state='playing'
  overlay.classList.add('hidden')
  flap()
 }
 function flap(){
  if(state==='ready'){start();return}
  if(state==='playing'){bird.vy=JUMP;return}
  if(state==='over'){start()}
 }
 function gameOver(){
  state='over'
  if(score>best){best=score;try{localStorage.setItem(bestKey,String(best))}catch{}}
  bestEl.textContent='Рекорд: '+best
  msgEl.textContent=score>=10?'Ого, '+score+'! Неплохо перед экзаменом':'Счёт: '+score
  startBtn.textContent='Ещё раз'
  overlay.classList.remove('hidden')
 }

 function drawBg(){
  const grad=ctx.createRadialGradient(W*0.5,H*0.25,20,W*0.5,H*0.4,W*0.9)
  grad.addColorStop(0,'#171021');grad.addColorStop(1,'#07070B')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='rgba(255,255,255,0.035)';ctx.lineWidth=1
  for(let y=60;y<H;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 }
 function drawPipe(p){
  const drawBody=(x,y,h,isTop)=>{
   ctx.fillStyle='#16161F';ctx.fillRect(x,y,PIPE_W,h)
   ctx.strokeStyle='rgba(255,46,241,0.45)';ctx.lineWidth=1.5
   ctx.strokeRect(x+0.5,y+0.5,PIPE_W-1,h-1)
   const capY=isTop?y+h-12:y
   ctx.fillStyle='#24142B';ctx.fillRect(x-4,capY,PIPE_W+8,12)
   ctx.strokeStyle='#FF2EF1';ctx.lineWidth=1.5
   ctx.strokeRect(x-4,capY,PIPE_W+8,12)
  }
  drawBody(p.x,0,p.top,true)
  drawBody(p.x,p.top+GAP,H-(p.top+GAP),false)
 }
 function drawBird(){
  ctx.save()
  ctx.translate(bird.x,bird.y)
  const rot=state==='ready'?Math.sin(bob*2.5)*0.08:Math.max(-0.45,Math.min(1.1,bird.vy/520))
  ctx.rotate(rot)
  const s=42
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,-s/2,-s/2,s,s)
  else{ctx.fillStyle='#FFD43B';ctx.beginPath();ctx.arc(0,0,bird.r,0,Math.PI*2);ctx.fill()}
  ctx.restore()
 }

 function step(now){
  const dt=Math.min(0.033,last?(now-last)/1000:0.016);last=now
  drawBg()
  if(state==='ready'){
   bob+=dt
   bird.y=H/2-18+Math.sin(bob*3)*7
  }else if(state==='playing'){
   bird.vy+=G*dt;bird.y+=bird.vy*dt
   spawnTimer-=dt
   if(spawnTimer<=0){
    spawnTimer=SPAWN
    const top=64+Math.random()*(H-GAP-148)
    pipes.push({x:W+12,top,scored:false})
   }
   for(const p of pipes){
    p.x-=SPEED*dt
    if(!p.scored&&p.x+PIPE_W<bird.x){
     p.scored=true;score++;scoreEl.textContent=String(score)
    }
    const hitX=bird.x+bird.r-3>p.x&&bird.x-bird.r+3<p.x+PIPE_W
    const hitY=bird.y-bird.r+3<p.top||bird.y+bird.r-3>p.top+GAP
    if(hitX&&hitY)gameOver()
   }
   pipes=pipes.filter(p=>p.x+PIPE_W>-16)
   if(bird.y-bird.r<0||bird.y+bird.r>H)gameOver()
  }
  for(const p of pipes)drawPipe(p)
  drawBird()
  flappyRaf=requestAnimationFrame(step)
 }

 reset()
 canvas.addEventListener('pointerdown',e=>{e.preventDefault();flap()})
 startBtn.addEventListener('click',e=>{e.stopPropagation();start()})
 flappyKey=e=>{
  if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();flap()}
 }
 document.addEventListener('keydown',flappyKey)
 flappyRaf=requestAnimationFrame(step)
}
