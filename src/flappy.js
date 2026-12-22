// Hidden DB-themed Arcade Easter Egg triggered by clicking the Santa chick (Frame 1007) in the sidebar logo.
// Games: Flappy Chick, 2048 (NF evolution), SQL Snake, Dino Runner, DROP-Minesweeper + 13 unlockable chick skins.
let arcadeRaf=0,arcadeTimer=0,arcadeKey=null,arcadeTab='flappy'
const SKIN_LIST=[
 ['1557','Базовый',()=>true,'Сразу'],
 ['863','Читатель',()=>true,'Сразу'],
 ['862','Сосредоточенный',()=>done('topic-1'),'Тема 1'],
 ['1395','На чилле',()=>done('topic-2'),'Тема 2'],
 ['931','Учёный',()=>done('topic-3'),'Тема 3'],
 ['1625','Дзен',()=>done('topic-4'),'Тема 4'],
 ['993','Замёрзший',()=>done('topic-5'),'Тема 5'],
 ['1643','Суровый',()=>done('topic-6'),'Тема 6'],
 ['1651','Драма',()=>done('topic-7'),'Тема 7'],
 ['984','Попкорн',()=>done('topic-8'),'Тема 8'],
 ['1007','Санта',()=>done('topic-9'),'Тема 9'],
 ['815','Сердечки',()=>done('topic-10'),'Тема 10'],
 ['1658','Очки',()=>done('topic-11')||getNum('db-prep-flappy-best')>=10,'Тема 11 / 10 в Flappy']
]
function getNum(k){try{return +localStorage.getItem(k)||0}catch{return 0}}
function setNum(k,v){try{localStorage.setItem(k,String(v))}catch{}}
function getSkin(){
 let s='1557'
 try{s=localStorage.getItem('db-prep-chick-skin')||'1557'}catch{}
 const found=SKIN_LIST.find(([id,,ok])=>id===s&&ok())
 return found?found[0]:'1557'
}
function setSkin(id){try{localStorage.setItem('db-prep-chick-skin',id)}catch{}}
function loadSkinImg(id){const img=new Image();if(A.chiks?.[id])img.src='data:image/svg+xml;base64,'+A.chiks[id];return img}
function stopFlappy(){
 if(arcadeRaf){cancelAnimationFrame(arcadeRaf);arcadeRaf=0}
 if(arcadeTimer){clearInterval(arcadeTimer);arcadeTimer=0}
 if(arcadeKey){document.removeEventListener('keydown',arcadeKey);arcadeKey=null}
}
function openFlappy(tab){
 if(tab)arcadeTab=tab
 const dlg=$('#modal')
 if(!dlg)return
 stopFlappy()
 dlg.classList.add('flappy-modal','arcade-modal')
 const unlocked=SKIN_LIST.filter(([,,ok])=>ok()).length
 const tabs=[['flappy','Flappy'],['g2048','2048'],['snake','SQL Snake'],['dino','Dino'],['mine','DROP-Сапёр']]
 const curSkin=getSkin()
 const showSkins=arcadeTab==='flappy'||arcadeTab==='dino'||arcadeTab==='snake'
 dlg.innerHTML=`<div class="split mb"><div class="row" style="gap:10px"><span class="eyebrow" style="color:#F5A6F0">Перерыв</span><span class="sm muted">Скины: ${unlocked}/${SKIN_LIST.length}</span></div>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="arcade-tabs mb">${tabs.map(([k,t])=>`<button class="chip${arcadeTab===k?' sel':''}" data-arcade-tab="${k}">${t}</button>`).join('')}</div>
 <div id="arcadeStage"></div>
 ${showSkins?`<div class="skin-bar mt">${SKIN_LIST.map(([id,name,ok,req])=>{
  const isOk=ok()
  return `<button class="skin-item${id===curSkin?' sel':''}${isOk?'':' locked'}" data-skin="${id}" ${isOk?'':'disabled'} title="${esc(name+' — '+(isOk?'выбрать':req))}"><img src="data:image/svg+xml;base64,${A.chiks?.[id]||''}" alt="${esc(name)}"></button>`
 }).join('')}</div>`:''}`
 dlg.onclose=()=>{stopFlappy();dlg.classList.remove('flappy-modal','arcade-modal');dlg.onclose=null}
 if(!dlg.open)dlg.showModal()

 dlg.querySelectorAll('[data-arcade-tab]').forEach(b=>b.onclick=()=>openFlappy(b.dataset.arcadeTab))
 dlg.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{setSkin(b.dataset.skin);openFlappy(arcadeTab)})

 const stage=$('#arcadeStage')
 if(arcadeTab==='flappy')mountFlappy(stage)
 else if(arcadeTab==='g2048')mount2048(stage)
 else if(arcadeTab==='snake')mountSnake(stage)
 else if(arcadeTab==='dino')mountDino(stage)
 else mountMine(stage)
}

function mountFlappy(stage){
 stage.innerHTML=`<div class="flappy-wrap">
  <canvas id="flappyCanvas" width="380" height="440" aria-label="Игра Flappy Chick"></canvas>
  <div class="flappy-hud"><span class="neon-num flappy-score" id="flappyScore">0</span><span class="sm muted" id="flappyBest">Рекорд: 0</span></div>
  <div class="flappy-overlay" id="flappyOverlay"><p id="flappyMsg">Пролети между колоннами SQL</p><button class="btn primary" id="flappyStart">Играть</button><small class="muted">Space / ↑ / клик</small></div>
 </div>`
 const canvas=$('#flappyCanvas'),ctx=canvas.getContext('2d')
 const scoreEl=$('#flappyScore'),bestEl=$('#flappyBest'),overlay=$('#flappyOverlay'),msgEl=$('#flappyMsg'),startBtn=$('#flappyStart')
 const W=380,H=440,dpr=Math.min(window.devicePixelRatio||1,2)
 canvas.width=W*dpr;canvas.height=H*dpr;ctx.scale(dpr,dpr)
 let best=getNum('db-prep-flappy-best');bestEl.textContent='Рекорд: '+best
 const img=loadSkinImg(getSkin())
 // Fair forgiving hitbox inset well inside the 40x40 visible chick silhouette
 const G=1260,JUMP=-395,SPEED=165,PIPE_W=54,GAP=146,SPAWN=1.55,HIT_R=11
 let state='ready',bird,pipes,score,spawnTimer,last=0,bob=0
 function reset(){bird={x:96,y:H/2-18,vy:0};pipes=[];score=0;spawnTimer=.5;scoreEl.textContent='0'}
 function start(){reset();state='playing';overlay.classList.add('hidden');flap()}
 function flap(){if(state==='ready'||state==='over'){start();return}bird.vy=JUMP}
 function gameOver(){
  state='over'
  if(score>best){best=score;setNum('db-prep-flappy-best',best)}
  bestEl.textContent='Рекорд: '+best
  msgEl.textContent=score>=10?'Ого, '+score+'! Проверь скины ниже':'Счёт: '+score
  startBtn.textContent='Ещё раз'
  overlay.classList.remove('hidden')
 }
 function step(now){
  const dt=Math.min(.033,last?(now-last)/1000:.016);last=now
  const grad=ctx.createRadialGradient(W*.5,H*.25,20,W*.5,H*.4,W*.9)
  grad.addColorStop(0,'#171021');grad.addColorStop(1,'#07070B')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='rgba(255,255,255,.035)';ctx.lineWidth=1
  for(let y=55;y<H;y+=55){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  if(state==='ready'){bob+=dt;bird.y=H/2-18+Math.sin(bob*3)*7}
  else if(state==='playing'){
   bird.vy+=G*dt;bird.y+=bird.vy*dt;spawnTimer-=dt
   if(spawnTimer<=0){spawnTimer=SPAWN;pipes.push({x:W+12,top:58+Math.random()*(H-GAP-128),scored:false})}
   for(const p of pipes){
    p.x-=SPEED*dt
    if(!p.scored&&p.x+PIPE_W<bird.x){p.scored=true;score++;scoreEl.textContent=String(score)}
    const nearX=Math.max(p.x,Math.min(bird.x,p.x+PIPE_W))
    const hitTop=(bird.x-nearX)**2+(bird.y-Math.min(bird.y,p.top))**2<HIT_R*HIT_R
    const hitBot=(bird.x-nearX)**2+(bird.y-Math.max(bird.y,p.top+GAP))**2<HIT_R*HIT_R
    if(hitTop||hitBot)gameOver()
   }
   pipes=pipes.filter(p=>p.x+PIPE_W>-16)
   if(bird.y+HIT_R<0||bird.y+HIT_R>H)gameOver()
  }
  for(const p of pipes){
   const drawP=(x,y,h,top)=>{
    ctx.fillStyle='#16161F';ctx.fillRect(x,y,PIPE_W,h)
    ctx.strokeStyle='rgba(255,46,241,.42)';ctx.lineWidth=1.5;ctx.strokeRect(x+.5,y+.5,PIPE_W-1,h-1)
    const cy=top?y+h-12:y
    ctx.fillStyle='#24142B';ctx.fillRect(x-3,cy,PIPE_W+6,12)
    ctx.strokeStyle='#FF2EF1';ctx.strokeRect(x-3,cy,PIPE_W+6,12)
   }
   drawP(p.x,0,p.top,true);drawP(p.x,p.top+GAP,H-(p.top+GAP),false)
  }
  ctx.save();ctx.translate(bird.x,bird.y)
  ctx.rotate(state==='ready'?Math.sin(bob*2.5)*.08:Math.max(-.42,Math.min(1.05,bird.vy/540)))
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,-20,-20,40,40)
  else{ctx.fillStyle='#FFD43B';ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill()}
  ctx.restore()
  arcadeRaf=requestAnimationFrame(step)
 }
 reset()
 canvas.addEventListener('pointerdown',e=>{e.preventDefault();flap()})
 startBtn.addEventListener('click',e=>{e.stopPropagation();start()})
 arcadeKey=e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();flap()}}
 document.addEventListener('keydown',arcadeKey)
 arcadeRaf=requestAnimationFrame(step)
}

function mount2048(stage){
 const META={
  2:['1НФ','1557'],4:['2НФ','863'],8:['3НФ','862'],16:['НФБК','931'],
  32:['4НФ','1625'],64:['5НФ','993'],128:['IDX','1643'],256:['MVCC','1395'],
  512:['WAL','984'],1024:['ACID','815'],2048:['PG19','1658']
 }
 let grid=Array(16).fill(0),score=0,best=getNum('db-prep-2048-best'),over=false
 const addTile=()=>{const empty=grid.map((v,i)=>v?-1:i).filter(i=>i>=0);if(empty.length)grid[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4}
 const slide=row=>{
  const a=row.filter(Boolean),out=[]
  for(let i=0;i<a.length;i++){
   if(a[i]===a[i+1]){const v=a[i]*2;out.push(v);score+=v;i++}
   else out.push(a[i])
  }
  while(out.length<4)out.push(0)
  return out
 }
 function move(dir){
  if(over)return
  const prev=grid.join(',')
  for(let i=0;i<4;i++){
   let line=[0,1,2,3].map(j=>dir==='l'?grid[i*4+j]:dir==='r'?grid[i*4+3-j]:dir==='u'?grid[j*4+i]:grid[(3-j)*4+i])
   line=slide(line)
   for(let j=0;j<4;j++){
    if(dir==='l')grid[i*4+j]=line[j]
    else if(dir==='r')grid[i*4+3-j]=line[j]
    else if(dir==='u')grid[j*4+i]=line[j]
    else grid[(3-j)*4+i]=line[j]
   }
  }
  if(grid.join(',')!==prev){
   addTile()
   if(score>best){best=score;setNum('db-prep-2048-best',best)}
   const hasMove=grid.includes(0)||grid.some((v,i)=>(i%4<3&&v===grid[i+1])||(i<12&&v===grid[i+4]))
   if(!hasMove)over=true
   draw()
  }
 }
 function draw(){
  stage.innerHTML=`<div class="split mb"><div class="row" style="gap:12px"><span class="tag">Счёт: ${score}</span><span class="sm muted">Рекорд: ${best}</span></div><button class="chip" id="r2048">Заново</button></div>
  <div class="g2048">${grid.map(v=>{
   if(!v)return '<div class="c2048"></div>'
   const [lbl,sk]=META[v]||[String(v),'1658']
   return `<div class="c2048 v${v}"><img class="c2048-ch" src="data:image/svg+xml;base64,${A.chiks?.[sk]||''}" alt=""><b>${lbl}</b><small>${v}</small></div>`
  }).join('')}</div>
  <p class="sm muted mt" style="text-align:center">${over?'Ходов больше нет — жми «Заново»':'Сливай 1НФ → 5НФ → PG19 · стрелки / WASD'}</p>`
  $('#r2048').onclick=()=>{grid=Array(16).fill(0);score=0;over=false;addTile();addTile();draw()}
 }
 addTile();addTile();draw()
 arcadeKey=e=>{
  const k=e.key.toLowerCase()
  const map={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'}
  if(map[k]){e.preventDefault();move(map[k])}
 }
 document.addEventListener('keydown',arcadeKey)
}

function mountSnake(stage){
 const N=13,CELL=26,W=N*CELL
 const TOKENS=['SELECT','JOIN','IDX','KEY','WAL','VIEW']
 stage.innerHTML=`<div class="split mb"><div class="row" style="gap:12px"><span class="tag" id="snScore">Строк: 0</span><span class="sm muted" id="snBest">Рекорд: ${getNum('db-prep-snake-best')}</span></div><button class="chip" id="snRestart">Заново</button></div>
 <div class="flappy-wrap" style="max-width:${W}px;margin:auto"><canvas id="snCanvas" width="${W}" height="${W}"></canvas></div>
 <p class="sm muted mt" style="text-align:center">Собирай SQL-токены птенчиком · стрелки / WASD</p>`
 const canvas=$('#snCanvas'),ctx=canvas.getContext('2d')
 const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=W*dpr;ctx.scale(dpr,dpr)
 const img=loadSkinImg(getSkin())
 let snake,dir,nextDir,food,score,best=getNum('db-prep-snake-best'),dead
 const spawn=()=>{do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N),lbl:TOKENS[Math.floor(Math.random()*TOKENS.length)]}}while(snake.some(s=>s.x===food.x&&s.y===food.y))}
 const reset=()=>{snake=[{x:6,y:6},{x:5,y:6},{x:4,y:6}];dir={x:1,y:0};nextDir=dir;score=0;dead=false;spawn();$('#snScore').textContent='Строк: 0'}
 const draw=()=>{
  ctx.fillStyle='#07070B';ctx.fillRect(0,0,W,W)
  ctx.strokeStyle='rgba(255,255,255,.03)';ctx.lineWidth=1
  for(let i=1;i<N;i++){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,W);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(W,i*CELL);ctx.stroke()}
  // Food = glowing DB token
  const fx=food.x*CELL+CELL/2,fy=food.y*CELL+CELL/2
  ctx.fillStyle='rgba(52,211,153,.16)';ctx.strokeStyle='#34D399';ctx.lineWidth=1.2
  ctx.beginPath();ctx.roundRect(fx-12,fy-10,24,20,5);ctx.fill();ctx.stroke()
  ctx.fillStyle='#6EE7B7';ctx.font='700 7px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(food.lbl.slice(0,4),fx,fy+2.5)
  // Body = dark tuple blocks; head = equipped chick skin!
  for(let i=snake.length-1;i>=1;i--){
   const s=snake[i],alpha=Math.max(.35,1-i*.035)
   ctx.fillStyle='rgba(255,46,241,'+(alpha*.24)+')'
   ctx.strokeStyle='rgba(255,166,240,'+alpha+')'
   ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(s.x*CELL+3,s.y*CELL+3,CELL-6,CELL-6,6);ctx.fill();ctx.stroke()
  }
  const h=snake[0],hx=h.x*CELL+CELL/2,hy=h.y*CELL+CELL/2
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,hx-13,hy-13,26,26)
  else{ctx.fillStyle='#FF2EF1';ctx.beginPath();ctx.arc(hx,hy,10,0,Math.PI*2);ctx.fill()}
  if(dead){ctx.fillStyle='rgba(7,7,11,.72)';ctx.fillRect(0,0,W,W);ctx.fillStyle='#FFFFFF';ctx.font='700 18px Manrope,sans-serif';ctx.textAlign='center';ctx.fillText('Счёт: '+score,W/2,W/2)}
 }
 reset();draw()
 arcadeTimer=setInterval(()=>{
  if(dead)return
  dir=nextDir
  const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y}
  if(head.x<0||head.y<0||head.x>=N||head.y>=N||snake.some(s=>s.x===head.x&&s.y===head.y)){dead=true;if(score>best){best=score;setNum('db-prep-snake-best',best);$('#snBest').textContent='Рекорд: '+best}draw();return}
  snake.unshift(head)
  if(head.x===food.x&&head.y===food.y){score++;$('#snScore').textContent='Строк: '+score;spawn()}
  else snake.pop()
  draw()
 },135)
 $('#snRestart').onclick=()=>{reset();draw()}
 arcadeKey=e=>{
  const k=e.key.toLowerCase()
  const cand=k==='arrowup'||k==='w'?{x:0,y:-1}:k==='arrowdown'||k==='s'?{x:0,y:1}:k==='arrowleft'||k==='a'?{x:-1,y:0}:k==='arrowright'||k==='d'?{x:1,y:0}:null
  if(cand){e.preventDefault();if(cand.x!==-dir.x||cand.y!==-dir.y)nextDir=cand}
 }
 document.addEventListener('keydown',arcadeKey)
}

function mountDino(stage){
 stage.innerHTML=`<div class="flappy-wrap"><canvas id="dinoCanvas" width="380" height="220"></canvas>
 <div class="flappy-hud" style="flex-direction:row;justify-content:space-between;padding:0 16px"><span class="tag" id="dnScore">0</span><span class="sm muted" id="dnBest">Рекорд: ${getNum('db-prep-dino-best')}</span></div>
 <div class="flappy-overlay" id="dnOverlay"><p id="dnMsg">Прыгай через NULL, LOCK и летящий DROP</p><button class="btn primary" id="dnStart">Старт</button></div></div>`
 const canvas=$('#dinoCanvas'),ctx=canvas.getContext('2d'),W=380,H=220,GY=178
 const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.scale(dpr,dpr)
 const img=loadSkinImg(getSkin())
 let state='ready',py=GY-36,vy=0,obs=[],score=0,speed=225,spawn=1.0,last=0,scrollX=0,best=getNum('db-prep-dino-best'),flash=0
 const stars=Array.from({length:16},(_,i)=>({x:(i*47)%W,y:24+(i*29)%90,r:(i%3)+1}))
 const spawnObs=()=>{
  const r=Math.random()
  if(score>15&&r<.28)obs.push({x:W+12,y:GY-74,w:42,h:22,label:'DROP',air:true})
  else if(r<.52)obs.push({x:W+12,y:GY-26,w:34,h:26,label:'NULL'})
  else if(r<.78)obs.push({x:W+12,y:GY-42,w:28,h:42,label:'LOCK'})
  else obs.push({x:W+12,y:GY-30,w:56,h:30,label:'JOIN'})
 }
 const jump=()=>{
  if(state!=='play'){state='play';py=GY-36;vy=0;obs=[];score=0;speed=225;spawn=.85;flash=0;$('#dnOverlay').classList.add('hidden');return}
  if(py>=GY-37)vy=-495
 }
 const step=now=>{
  const dt=Math.min(.033,last?(now-last)/1000:.016);last=now
  ctx.fillStyle=flash>0?'#150D1C':'#07070B';ctx.fillRect(0,0,W,H)
  if(flash>0)flash-=dt
  // Parallax dots
  ctx.fillStyle='rgba(255,255,255,.16)'
  for(const st of stars){const sx=(st.x-scrollX*.22)%W;ctx.fillRect(sx<0?sx+W:sx,st.y,st.r,st.r)}
  // Ground + scrolling ticks
  ctx.strokeStyle='rgba(255,46,241,.45)';ctx.beginPath();ctx.moveTo(0,GY);ctx.lineTo(W,GY);ctx.stroke()
  ctx.fillStyle='rgba(255,255,255,.18)'
  for(let gx=-(scrollX%28);gx<W;gx+=28)ctx.fillRect(gx,GY+8,10,2)
  if(state==='play'){
   const prev100=Math.floor(score/100)
   score+=dt*10;if(Math.floor(score/100)>prev100)flash=.18
   scrollX+=speed*dt;speed=Math.min(390,speed+dt*5.5)
   vy+=1480*dt;py+=vy*dt;if(py>GY-36){py=GY-36;vy=0}
   spawn-=dt;if(spawn<=0){const minGap=Math.max(.68,1.08-(speed-225)/480);spawn=minGap+Math.random()*.68;spawnObs()}
   for(const o of obs){
    o.x-=speed*dt
    // Fair inset hitbox inside chick and obstacle
    if(40+30>o.x+5&&40+8<o.x+o.w-5&&py+32>o.y+4&&py+8<o.y+o.h-4){
     state='over';const sc=Math.floor(score);if(sc>best){best=sc;setNum('db-prep-dino-best',best);$('#dnBest').textContent='Рекорд: '+best}
     $('#dnMsg').textContent='Счёт: '+sc;$('#dnStart').textContent='Ещё раз';$('#dnOverlay').classList.remove('hidden')
    }
   }
   obs=obs.filter(o=>o.x+o.w>-16)
   $('#dnScore').textContent=String(Math.floor(score))
  }
  for(const o of obs){
   ctx.fillStyle=o.air?'#1A1026':'#24142B';ctx.fillRect(o.x,o.y,o.w,o.h)
   ctx.strokeStyle=o.air?'#F5A6F0':'#FF2EF1';ctx.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1)
   ctx.fillStyle='#FFFFFF';ctx.font='700 9.5px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(o.label,o.x+o.w/2,o.y+o.h/2+3)
  }
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,40,py,38,38)
  else{ctx.fillStyle='#FFD43B';ctx.fillRect(40,py,34,34)}
  arcadeRaf=requestAnimationFrame(step)
 }
 canvas.addEventListener('pointerdown',e=>{e.preventDefault();jump()})
 $('#dnStart').addEventListener('click',e=>{e.stopPropagation();jump()})
 arcadeKey=e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();jump()}}
 document.addEventListener('keydown',arcadeKey)
 arcadeRaf=requestAnimationFrame(step)
}

function mountMine(stage){
 const N=8,M=10
 let mines=new Set(),open=new Set(),flags=new Set(),state='play',placed=false
 const adj=i=>{const r=Math.floor(i/N),c=i%N,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const nr=r+dr,nc=c+dc;if(nr>=0&&nr<N&&nc>=0&&nc<N)o.push(nr*N+nc)}return o}
 const place=safe=>{while(mines.size<M){const k=Math.floor(Math.random()*N*N);if(k!==safe)mines.add(k)}placed=true}
 const cnt=i=>adj(i).filter(k=>mines.has(k)).length
 const reveal=i=>{
  if(state!=='play'||flags.has(i)||open.has(i))return
  if(!placed)place(i)
  if(mines.has(i)){state='lose';open=new Set([...Array(N*N).keys()]);draw();return}
  const q=[i];while(q.length){const cur=q.pop();if(open.has(cur))continue;open.add(cur);if(cnt(cur)===0)for(const n of adj(cur))if(!open.has(n)&&!mines.has(n))q.push(n)}
  if(open.size===N*N-M)state='win'
  draw()
 }
 const draw=()=>{
  const chickId=state==='win'?'815':state==='lose'?'993':'862'
  stage.innerHTML=`<div class="split mb"><div class="row" style="gap:10px"><img class="mine-chick" src="data:image/svg+xml;base64,${A.chiks?.[chickId]||''}" alt=""><span class="tag">${state==='win'?'База спасена!':state==='lose'?'DROP TABLE!':'DROP: '+(M-flags.size)}</span></div><button class="chip" id="mReset">Заново</button></div>
  <div class="mine-grid">${Array.from({length:N*N},(_,i)=>{
   const o=open.has(i),f=flags.has(i),m=mines.has(i),n=o&&!m?cnt(i):0
   return `<button class="mine-cell${o?' open':''}${o&&m?' boom':''}${f&&!o?' flag':''}" data-m="${i}">${f&&!o?'PK':o&&m?'×':n||''}</button>`
  }).join('')}</div>
  <p class="sm muted mt" style="text-align:center">ЛКМ — открыть строку · ПКМ — защитить PK от DROP</p>`
  $('#mReset').onclick=()=>{mines=new Set();open=new Set();flags=new Set();state='play';placed=false;draw()}
  stage.querySelectorAll('[data-m]').forEach(b=>{
   const idx=+b.dataset.m
   b.onclick=()=>reveal(idx)
   b.oncontextmenu=e=>{e.preventDefault();if(state!=='play'||open.has(idx))return;if(flags.has(idx))flags.delete(idx);else flags.add(idx);draw()}
  })
 }
 draw()
}
