// Lightweight ADHD-friendly study tools (Pomodoro, Focus mode, Reading ruler, Bionic text).
// Completely inactive in light mode so the original site stays untouched.
let pomoTimer=0,pomoLeft=25*60,pomoRun=false,pomoPreset=25
let focusMode=false,rulerOn=false,bionicOn=false
const pomoFmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function stopPomo(){if(pomoTimer){clearInterval(pomoTimer);pomoTimer=0}pomoRun=false}
function togglePomo(){
 if(pomoRun){stopPomo();syncFocusUI();return}
 pomoRun=true
 pomoTimer=setInterval(()=>{
  pomoLeft--
  if(pomoLeft<=0){
   stopPomo()
   pomoLeft=(pomoPreset===5?25:5)*60
   if(typeof toast==='function')toast(pomoPreset===5?'Перерыв окончен — возвращаемся':'Таймер вышел — сделай паузу 5 мин')
  }
  syncFocusUI()
 },1000)
 syncFocusUI()
}
function setPomo(mins){stopPomo();pomoPreset=mins;pomoLeft=mins*60;syncFocusUI()}
function toggleFocusMode(){
 focusMode=!focusMode
 document.body?.classList?.toggle?.('focus-mode',focusMode)
 syncFocusUI()
}
function toggleRuler(){
 rulerOn=!rulerOn
 let el=document.getElementById?.('readRuler')
 if(rulerOn&&!el&&document.body?.appendChild){
  el=document.createElement('div');el.id='readRuler';document.body.appendChild(el)
 }
 if(el)el.style.display=rulerOn?'block':'none'
 syncFocusUI()
}
function applyBionic(){
 if(typeof $$!=='function'||typeof document.createTreeWalker!=='function')return
 for(const p of $$('#root .reading p, #root .reading li, #root .gloss p')){
  if(bionicOn){
   if(p.dataset.origHtml!=null)continue
   p.dataset.origHtml=p.innerHTML
   const walker=document.createTreeWalker(p,4)
   const nodes=[];let n;while((n=walker.nextNode()))nodes.push(n)
   for(const t of nodes){
    if(t.parentElement?.closest('code,pre,a,b,strong,summary'))continue
    if(!/[а-яёa-z]{3,}/i.test(t.nodeValue))continue
    const span=document.createElement('span')
    span.innerHTML=esc(t.nodeValue).replace(/([а-яёa-zA-ZА-ЯЁ]{3,})/g,w=>{
     const k=Math.max(1,Math.ceil(w.length*0.42))
     return '<b class="bio">'+w.slice(0,k)+'</b>'+w.slice(k)
    })
    t.replaceWith(...span.childNodes)
   }
  }else if(p.dataset.origHtml!=null){
   p.innerHTML=p.dataset.origHtml
   delete p.dataset.origHtml
  }
 }
}
function toggleBionic(){bionicOn=!bionicOn;applyBionic();syncFocusUI()}
function openFocusPanel(){
 const dlg=$('#modal')
 if(!dlg)return
 dlg.classList.add('focus-dlg')
 dlg.innerHTML=`<div class="split mb"><div class="row" style="gap:10px"><span class="eyebrow" style="color:#F5A6F0">Режим фокуса</span></div>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="focus-sec">
  <div class="split mb"><span class="sm muted">Таймер</span><span class="neon-num focus-time" id="pomoReadout">${pomoFmt(pomoLeft)}</span></div>
  <div class="wrap">
   <button class="btn ${pomoRun?'':'primary'}" data-focus="pomo-toggle" id="pomoToggle">${pomoRun?'Пауза':'Старт'}</button>
   <button class="chip ${pomoPreset===15?'sel':''}" data-focus="pomo:15">15 мин</button>
   <button class="chip ${pomoPreset===25?'sel':''}" data-focus="pomo:25">25 мин</button>
   <button class="chip ${pomoPreset===5?'sel':''}" data-focus="pomo:5">5 мин пауза</button>
  </div>
 </div>
 <div class="focus-sec">
  <button class="focus-row" data-focus="mode"><span><b>Без сайдбара</b><small class="muted">Скрывает меню и сужает колонку чтения (клавиша F)</small></span><span class="tag ${focusMode?'mint':''}" id="stMode">${focusMode?'Вкл':'Выкл'}</span></button>
  <button class="focus-row" data-focus="ruler"><span><b>Линейка фокуса</b><small class="muted">Подсвечивает строку под курсором на длинных конспектах</small></span><span class="tag ${rulerOn?'mint':''}" id="stRuler">${rulerOn?'Вкл':'Выкл'}</span></button>
  <button class="focus-row" data-focus="bionic"><span><b>Bionic Reading</b><small class="muted">Выделяет начало каждого слова для быстрого сканирования</small></span><span class="tag ${bionicOn?'mint':''}" id="stBionic">${bionicOn?'Вкл':'Выкл'}</span></button>
 </div>`
 dlg.onclose=()=>{dlg.classList.remove('focus-dlg');dlg.onclose=null}
 dlg.showModal()
}
function syncFocusUI(){
 const pill=$('[data-act="focus"]')
 if(pill){
  const active=pomoRun||focusMode||rulerOn||bionicOn
  pill.classList.toggle('on',active)
  const sp=pill.querySelector('span')
  if(sp)sp.textContent=pomoRun?pomoFmt(pomoLeft):'Фокус'
 }
 const r=$('#pomoReadout');if(r)r.textContent=pomoFmt(pomoLeft)
 const t=$('#pomoToggle');if(t){t.textContent=pomoRun?'Пауза':'Старт';t.className='btn '+(pomoRun?'':'primary')}
 const m=$('#stMode');if(m){m.textContent=focusMode?'Вкл':'Выкл';m.className='tag '+(focusMode?'mint':'')}
 const rl=$('#stRuler');if(rl){rl.textContent=rulerOn?'Вкл':'Выкл';rl.className='tag '+(rulerOn?'mint':'')}
 const b=$('#stBionic');if(b){b.textContent=bionicOn?'Вкл':'Выкл';b.className='tag '+(bionicOn?'mint':'')}
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
 document.addEventListener('pointermove',e=>{
  if(!rulerOn)return
  const el=document.getElementById?.('readRuler')
  if(el)el.style.top=(e.clientY-22)+'px'
 },{passive:true})
 document.addEventListener('click',e=>{
  const fb=e.target?.closest?.('[data-focus]')
  if(!fb)return
  const [act,arg]=fb.dataset.focus.split(':')
  if(act==='pomo-toggle')togglePomo()
  else if(act==='pomo'){setPomo(+arg);openFocusPanel()}
  else if(act==='mode')toggleFocusMode()
  else if(act==='ruler')toggleRuler()
  else if(act==='bionic')toggleBionic()
 })
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const tag=e.target?.tagName
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return
  if(e.key?.toLowerCase()==='f'){if($('#modal')?.open)return;e.preventDefault();toggleFocusMode()}
 })
}
