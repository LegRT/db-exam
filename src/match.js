// Timed 6-pair memory match game ("Найди пару", Quizlet Match style).
const matchPairs=[
 ['GIN','JSONB, массивы, полнотекстовый поиск'],
 ['BRIN','Большие отсортированные логи'],
 ['GiST','Геоданные, диапазоны, k-NN'],
 ['B-tree','Равенство и диапазоны по умолчанию'],
 ['НФБК','Каждый детерминант — суперключ'],
 ['4НФ','Убирает независимые ↠ зависимости'],
 ['5НФ','Убирает ложные тройные JOIN'],
 ['Write skew','Общий инвариант ломается в RR'],
 ['Lost update','Вторая запись перезатирает первую'],
 ['Filter Bloom','Никогда не даёт ложного «НЕТ»'],
 ['2PC','Блокируется при сбое координатора'],
 ['TDE','Шифрует файлы диска, не инъекции'],
 ['TIMESTAMPTZ','Хранит момент времени в UTC'],
 ['UPSERT','INSERT … ON CONFLICT DO UPDATE'],
 ['MATERIALIZED VIEW','Снимок, нужен REFRESH'],
 ['NO ACTION','Можно отложить через DEFERRABLE']
]
let matchState=null,matchTick=0
function stopMatch(){if(matchTick){clearInterval(matchTick);matchTick=0}}
function openMatch(){
 stopMatch()
 const chosen=shuffle(matchPairs).slice(0,6)
 const tiles=shuffle(chosen.flatMap(([a,b],i)=>[{id:'a'+i,pair:i,text:a,kind:'term'},{id:'b'+i,pair:i,text:b,kind:'def'}]))
 matchState={tiles,pick:null,matched:new Set(),startAt:performance.now(),elapsed:0,misses:0,lock:false}
 renderMatch()
 matchTick=setInterval(()=>{
  if(!matchState||matchState.matched.size===6){stopMatch();return}
  matchState.elapsed=(performance.now()-matchState.startAt)/1000
  const t=$('#matchTime');if(t)t.textContent=matchState.elapsed.toFixed(1)+' с'
 },100)
}
function renderMatch(){
 const dlg=$('#modal'),s=matchState
 if(!dlg||!s)return
 dlg.classList.add('match-dlg')
 dlg.onclose=()=>{stopMatch();dlg.classList.remove('match-dlg');dlg.onclose=null}
 const bestKey='db-prep-match-best'
 let best=0;try{best=parseFloat(localStorage.getItem(bestKey))||0}catch{}
 if(s.matched.size===6){
  stopMatch()
  const final=+((performance.now()-s.startAt)/1000).toFixed(1)
  const isNew=!best||final<best
  if(isNew){best=final;try{localStorage.setItem(bestKey,String(best))}catch{}}
  const chick=isNew?'815':final<20?'1658':'1557'
  dlg.innerHTML=`<div class="split mb"><span class="eyebrow" style="color:#F5A6F0">Найди пару</span>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
  <div class="result-head">${mascot(chick,'chick-md','')}<div><div class="neon-num neon-score">${final}s</div><p class="desc">${isNew?'Новый рекорд! ':'Лучшее: '+best.toFixed(1)+' с · '}Ошибок: ${s.misses}</p></div></div>
  <div class="actions">${btn('match:start','Ещё раз','btn primary','Shuffle')}${btn('close','Закрыть','btn')}</div>`
  if(!dlg.open)dlg.showModal()
  return
 }
 dlg.innerHTML=`<div class="split mb"><div class="row" style="gap:12px"><span class="eyebrow" style="color:#F5A6F0">Найди пару</span><span class="tag" id="matchTime">${s.elapsed.toFixed(1)} с</span>${best?`<span class="sm muted">Рекорд: ${best.toFixed(1)} с</span>`:''}</div>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="match-grid">${s.tiles.map((t,idx)=>`<button class="match-tile ${t.kind}${s.matched.has(t.pair)?' done':''}${s.pick===idx?' sel':''}" data-match="${idx}" ${s.matched.has(t.pair)?'disabled':''}>${esc(t.text)}</button>`).join('')}</div>`
 if(!dlg.open)dlg.showModal()
}
function pickMatch(idx,el){
 const s=matchState
 if(!s||s.lock)return
 const tile=s.tiles[idx]
 if(!tile||s.matched.has(tile.pair))return
 if(s.pick===idx){s.pick=null;el.classList.remove('sel');return}
 if(s.pick==null){s.pick=idx;el.classList.add('sel');return}
 const prevIdx=s.pick,prev=s.tiles[prevIdx],prevEl=$('[data-match="'+prevIdx+'"]')
 s.pick=null
 if(prev.pair===tile.pair&&prev.id!==tile.id){
  s.matched.add(tile.pair)
  prevEl?.classList.remove('sel');prevEl?.classList.add('done')
  el.classList.add('done')
  if(typeof sparkBurst==='function')sparkBurst(el)
  if(s.matched.size===6)setTimeout(renderMatch,260)
 }else{
  s.misses++;s.lock=true
  prevEl?.classList.add('miss');el.classList.add('miss')
  setTimeout(()=>{
   prevEl?.classList.remove('sel','miss');el.classList.remove('sel','miss')
   s.lock=false
  },360)
 }
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
 document.addEventListener('click',e=>{
  const mt=e.target?.closest?.('[data-match]')
  if(!mt)return
  pickMatch(+mt.dataset.match,mt)
 })
}
