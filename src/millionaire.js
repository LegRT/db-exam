// "Кто хочет сдать БД?" — 12-step exam game show with 3 lifelines, safe havens & Web Audio SFX.
const MILL_LADDER=[
 [1,100,''],
 [2,200,''],
 [3,500,''],
 [4,1000,'Допуск'],
 [5,2500,''],
 [6,5000,''],
 [7,10000,''],
 [8,25000,'Зачёт'],
 [9,50000,''],
 [10,100000,''],
 [11,250000,''],
 [12,1000000,'Автомат']
]
const MILL_BANK=[
 // Tier 1: Easy (1–4)
 {t:1,q:'В пирамиде DIKW какой уровень следует сразу после «Данных» (Data)?',opts:['Знания (Knowledge)','Информация (Information)','Мудрость (Wisdom)','Схема (Schema)'],a:1,ex:'Данные — сырые факты (например, «15»). В контексте («температура 15°C») они становятся информацией.',drun:'Сначала просто число, потом ему прикручивают смысл. На «И» начинается!',note:'DIKW: Data → Information → Knowledge → Wisdom.'},
 {t:1,q:'Что вернёт SQL-выражение `1 = NULL` в PostgreSQL?',opts:['TRUE','FALSE','NULL (UNKNOWN)','Ошибку деления'],a:2,ex:'Любое сравнение с NULL через `=` или `<>` даёт UNKNOWN (NULL). Для проверки используют `IS NULL` / `IS NOT NULL`.',drun:'NULL — это «неизвестно». Нельзя сказать, равно ли 1 чему-то неизвестному!',note:'В трёхзначной логике SQL сравнения с NULL возвращают UNKNOWN.'},
 {t:1,q:'Какое ограничение автоматически объединяет `NOT NULL` и `UNIQUE`?',opts:['FOREIGN KEY','CHECK','PRIMARY KEY','DEFAULT'],a:2,ex:'PRIMARY KEY гарантирует уникальность и запрещает NULL в ключевых столбцах (и автоматически создаёт индекс).',drun:'Главный ключ таблицы — не может повторяться и не может быть пустым.',note:'PRIMARY KEY логически эквивалентен UNIQUE NOT NULL (один на таблицу).'},
 {t:1,q:'Какой тип индекса стоит в PostgreSQL по умолчанию при `CREATE INDEX`?',opts:['Hash','GIN','B-tree','BRIN'],a:2,ex:'B-tree универсален: поддерживает равенство, неравенство, диапазоны, сортировку и уникальность.',drun:'Старое доброе сбалансированное дерево — работает почти везде.',note:'Без указания USING PostgreSQL всегда создаёт B-tree.'},
 {t:1,q:'Что делает команда `ROLLBACK` внутри транзакции?',opts:['Фиксирует изменения на диск','Отменяет все изменения текущей транзакции','Удаляет таблицу целиком','Обновляет статистику планировщика'],a:1,ex:'ROLLBACK откатывает транзакцию целиком, обеспечивая атомарность (Atomicity в ACID).',drun:'«Стоп, передумал, верни как было» — вот это оно.',note:'Atomicity гарантирует: либо выполнится всё (COMMIT), либо ничего (ROLLBACK).'},
 {t:1,q:'В каком порядке SQL логически обрабатывает запрос?',opts:['SELECT → FROM → WHERE','FROM → WHERE → GROUP BY → HAVING → SELECT','WHERE → SELECT → FROM','GROUP BY → FROM → SELECT'],a:1,ex:'Сначала выбираются источники (FROM/JOIN), потом фильтр строк (WHERE), группировка, фильтр групп (HAVING), и только затем проекция (SELECT).',drun:'Как можно отфильтровать строки раньше, чем ты вообще выбрал таблицу? Начинай с FROM.',note:'Алиасы из SELECT ещё недоступны в WHERE, потому что WHERE выполняется раньше.'},

 // Tier 2: Medium (5–8)
 {t:2,q:'Какая нормальная форма устраняет частичную зависимость неключевых атрибутов от составного ключа?',opts:['1НФ','2НФ','3НФ','НФБК (BCNF)'],a:1,ex:'2НФ требует 1НФ и того, чтобы каждый неключевой атрибут зависел от всего потенциального ключа целиком.',drun:'Половина ключа не должна решать за всю строку — это лечится именно на втором шаге.',note:'Если потенциальный ключ состоит из одного столбца, отношение в 1НФ автоматически в 2НФ.'},
 {t:2,q:'Зачем нужен фильтр правой таблицы в `ON`, а не в `WHERE` при `LEFT JOIN`?',opts:['Чтобы ускорить ORDER BY','Иначе строки без пары отфильтруются по NULL и LEFT JOIN превратится в INNER JOIN','В WHERE запрещены текстовые строки','Разницы нет, это просто стиль'],a:1,ex:'У строк без совпадения правые поля заполнены NULL. Условие `r.status = \'paid\'` в WHERE выбросит их все.',drun:'Положишь условие в WHERE — и все «гостевые» строки с NULL молча улетят в помойку.',note:'ON фильтрует пары до дополнения NULL; WHERE фильтрует уже готовый результат соединения.'},
 {t:2,q:'Какая аномалия НЕ возможна в PostgreSQL на уровне `READ UNCOMMITTED`?',opts:['Неповторяющееся чтение','Грязное чтение (Dirty Read)','Фантомное чтение','Перекос записи (Write Skew)'],a:1,ex:'PostgreSQL трактует READ UNCOMMITTED как READ COMMITTED, поэтому незафиксированные данные никогда не видны другим транзакциям.',drun:'В Постгресе даже самый «дырявый» уровень не читает чужие незакоммиченные черновики.',note:'По стандарту SQL в RU возможен Dirty Read, но в PostgreSQL он запрещён.'},
 {t:2,q:'Какой индекс лучше всего подходит для полнотекстового поиска (`tsvector`) и вложенного `JSONB @>`?',opts:['Hash','BRIN','GIN','Обычный B-tree'],a:2,ex:'GIN (Generalized Inverted Index) хранит отсортированные лексемы/ключи и списки TID (posting lists), идеально подходя для коллекций.',drun:'Помни демку с бурмалдой и друном! Инвертированный индекс для слов и массивов.',note:'GIN эффективен для массивов, JSONB и полнотекстового поиска (tsvector).'},
 {t:2,q:'Что гарантирует протокол WAL (Write-Ahead Logging)?',opts:['Полное отсутствие индексов','Сначала запись изменений в журнал, затем применение к файлам данных','Хранение всей БД в оперативной памяти','Синхронизацию двух дата-центров без задержек'],a:1,ex:'WAL обеспечивает долговечность (Durability): после сбоя СУБД восстановит зафиксированные изменения из журнала.',drun:'Главное правило: сначала черкани в журнал, потом меняй саму страницу.',note:'WAL позволяет выполнять COMMIT последовательной записью без немедленного сброса случайных страниц.'},
 {t:2,q:'Чем `MATERIALIZED VIEW` отличается от обычного `VIEW`?',opts:['VIEW нельзя использовать в SELECT','MATERIALIZED VIEW физически хранит снимок результата до команды REFRESH','Обычный VIEW быстрее на миллиардах строк','MATERIALIZED VIEW автоматически обновляется при каждом INSERT'],a:1,ex:'Обычный VIEW — сохранённый запрос, пересчитываемый каждый раз; MATERIALIZED VIEW хранит данные на диске и требует `REFRESH MATERIALIZED VIEW`.',drun:'Обычная вьюшка считает на лету, а материализованная — как скриншот, пока не нажмёшь REFRESH.',note:'На MATERIALIZED VIEW можно даже создавать индексы, но данные устаревают без REFRESH.'},

 // Tier 3: Hard (9–12)
 {t:3,q:'Какая аномалия остаётся возможной в PostgreSQL под `REPEATABLE READ` (в отличие от `SERIALIZABLE`)?',opts:['Грязное чтение','Потерянное обновление (Lost Update)','Перекос записи (Write Skew)','Нарушение PRIMARY KEY'],a:2,ex:'При write skew две транзакции читают общий снимок и обновляют РАЗНЫЕ строки, ломая общий инвариант (пример с двумя дежурными врачами).',drun:'Когда два врача одновременно уходят со смены, каждый меняет свою строку — блокировки молчат!',note:'В PostgreSQL RR запрещает Dirty, Nonrepeatable и Phantom Read, но не Write Skew (его ловит SSI).'},
 {t:3,q:'Какой главный недостаток протокола двухфазной фиксации `2PC` (Two-Phase Commit)?',opts:['Он не работает с числовыми ключами','Он блокирует участников, если координатор падает после фазы PREPARE','Он запрещает SELECT-запросы навсегда','Он работает только на одной машине'],a:1,ex:'После ответа YES в фазе PREPARE участники держат блокировки и обязаны ждать решения координатора (COMMIT/ABORT).',drun:'Координатор лёг после «все готовы?» — и вся шайка сидит в блокировках и ждёт.',note:'2PC является блокирующим протоколом: координатор — единая точка отказа (SPOF).'},
 {t:3,q:'Что утверждает расширение `PACELC` сверх классической теоремы CAP?',opts:['CAP неверна для SQLite','При отсутствии разрыва сети (Else) система всё равно выбирает между задержкой (Latency) и согласованностью (Consistency)','Все системы должны быть CA','Нужно всегда выбирать AP'],a:1,ex:'If Partition → A vs C; Else → L vs C. Даже когда сеть идеальна, строгая синхронная согласованность стоит задержки (Latency).',drun:'Буква E — это Else! Когда сеть НЕ порвалась, ты всё равно платишь либо временем, либо свежестью данных.',note:'PACELC: P → (A | C), E → (L | C).'},
 {t:3,q:'Когда `owner` (владелец таблицы) в PostgreSQL всё-таки обязан подчиняться политикам RLS?',opts:['Всегда по умолчанию','Никогда','Только если включён FORCE ROW LEVEL SECURITY','Только при уровне SERIALIZABLE'],a:2,ex:'По умолчанию владелец таблицы обходит политики RLS. Чтобы политики действовали и на него, нужно `ALTER TABLE ... FORCE ROW LEVEL SECURITY`.',drun:'Босс по умолчанию проходит сквозь охрану, пока не врубишь FORCE!',note:'Суперпользователь и роли с BYPASSRLS обходят RLS даже при включённом FORCE.'},
 {t:3,q:'В чём ключевое отличие `НФБК` (BCNF) от `3НФ`?',opts:['В НФБК запрещены внешние ключи','В НФБК детерминант любой нетривиальной ФЗ обязан быть суперключом (даже для ключевых атрибутов)','НФБК разрешает повторяющиеся группы','Между ними нет разницы даже при составных ключах'],a:1,ex:'3НФ допускает зависимость `X → A`, если `A` входит в потенциальный ключ. НФБК требует, чтобы сам `X` был суперключом.',drun:'На третьей форме ключевые атрибуты ещё прощаются, а Бойс и Кодд вообще никому не делают скидок.',note:'Если все потенциальные ключи простые (1 столбец), таблица в 3НФ автоматически в НФБК.'},
 {t:3,q:'Что означает `FOR EACH STATEMENT` у триггера в PostgreSQL, если `UPDATE` затронул 0 строк?',opts:['Триггер не сработает','Триггер всё равно сработает один раз, но NEW/OLD ему недоступны','СУБД выдаст ошибку','Откатится вся сессия'],a:1,ex:'STATEMENT-триггер привязан к факту выполнения запроса, поэтому срабатывает ровно 1 раз даже при 0 изменённых строк.',drun:'Запрос был? Был! Значит statement-триггер дёрнется ровно раз, даже если никого не задел.',note:'ROW-триггер запускается на каждую затронутую строку (0 строк → 0 запусков).'}
]
const MILL_SAFE=new Set([4,8])
const fmtRub=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'
let millState=null,millMute=false
function millBest(){try{return +(localStorage.getItem('db-prep-mill-best')||0)}catch{return 0}}
function setMillBest(v){if(v>millBest())try{localStorage.setItem('db-prep-mill-best',String(v))}catch{}}
function millSfx(kind){
 if(millMute||typeof AudioContext==='undefined')return
 try{
  const ac=new (window.AudioContext||window.webkitAudioContext)()
  const play=(freq,start,dur,type='sine',vol=0.06)=>{
   const o=ac.createOscillator(),g=ac.createGain()
   o.type=type;o.frequency.value=freq
   g.gain.setValueAtTime(vol,ac.currentTime+start)
   g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+start+dur)
   o.connect(g);g.connect(ac.destination)
   o.start(ac.currentTime+start);o.stop(ac.currentTime+start+dur)
  }
  if(kind==='ok'){play(523,0,0.12,'triangle');play(659,0.09,0.14,'triangle');play(784,0.18,0.22,'triangle')}
  else if(kind==='bad'){play(220,0,0.18,'sawtooth',0.05);play(165,0.14,0.32,'sawtooth',0.05)}
  else if(kind==='win'){[523,659,784,1046].forEach((f,i)=>play(f,i*0.1,0.32,'triangle',0.07))}
  else if(kind==='lock'){play(330,0,0.09,'sine',0.04)}
 }catch{}
}
function pickMillDeck(){
 const pick4=t=>shuffle(MILL_BANK.filter(q=>q.t===t)).slice(0,4)
 return [...pick4(1),...pick4(2),...pick4(3)]
}
function openMillionaire(){
 millState={deck:pickMillDeck(),i:0,sel:null,locked:false,revealed:false,hidden:[],hint:null,used:{f50:false,drun:false,note:false},over:null,prize:0}
 renderMillionaire()
}
function millSafePrize(stepDone){
 if(stepDone>=8)return 25000
 if(stepDone>=4)return 1000
 return 0
}
function millSelect(idx){
 const s=millState
 if(!s||s.locked||s.revealed||s.over||s.hidden.includes(idx))return
 s.sel=idx
 renderMillionaire()
}
function millLock(){
 const s=millState
 if(!s||s.sel===null||s.locked||s.revealed||s.over)return
 s.locked=true
 millSfx('lock')
 renderMillionaire()
 setTimeout(()=>{
  if(!millState||millState!==s)return
  s.locked=false;s.revealed=true
  const q=s.deck[s.i],ok=s.sel===q.a
  if(ok){
   s.prize=MILL_LADDER[s.i][1]
   setMillBest(s.prize)
   if(s.i===11){millSfx('win');s.over='win'}
   else millSfx('ok')
  }else{
   millSfx('bad')
   s.prize=millSafePrize(s.i)
   setMillBest(s.prize)
   s.over='lose'
  }
  renderMillionaire()
  if(ok&&typeof sparkBurst==='function'){
   const btn=document.querySelector('.mill-opt.ok')
   if(btn)sparkBurst(btn)
  }
 },520)
}
function millNext(){
 const s=millState
 if(!s||!s.revealed||s.over)return
 s.i++;s.sel=null;s.revealed=false;s.hidden=[];s.hint=null
 renderMillionaire()
}
function millTake(){
 const s=millState
 if(!s||s.locked||s.over||s.i===0)return
 s.over='take'
 s.prize=MILL_LADDER[s.i-1][1]
 setMillBest(s.prize)
 millSfx('ok')
 renderMillionaire()
}
function millLife(kind){
 const s=millState
 if(!s||s.locked||s.revealed||s.over||s.used[kind])return
 s.used[kind]=true
 const q=s.deck[s.i]
 if(kind==='f50'){
  const wrongs=shuffle([0,1,2,3].filter(i=>i!==q.a)).slice(0,2)
  s.hidden=wrongs
  if(wrongs.includes(s.sel))s.sel=null
 }else if(kind==='drun'){
  s.hint={who:'Друн на проводе',txt:q.drun}
 }else if(kind==='note'){
  s.hint={who:'Вырезка из конспекта',txt:q.note}
 }
 renderMillionaire()
}
function renderMillionaire(){
 const dlg=$('#modal'),s=millState
 if(!dlg||!s)return
 dlg.classList.add('mill-dlg')
 dlg.onclose=()=>{dlg.classList.remove('mill-dlg');dlg.onclose=null}
 const best=millBest()
 const ladder=`<aside class="mill-ladder" aria-label="Шкала выигрыша">${[...MILL_LADDER].reverse().map(([step,amt,badge])=>{
  const cur=step-1===s.i&&!s.over,done=step-1<s.i||(s.over==='win'&&step===12),safe=MILL_SAFE.has(step)
  return `<div class="mill-step${cur?' cur':''}${done?' done':''}${safe?' safe':''}"><span>${pad(step)}</span><b>${fmtRub(amt)}</b>${badge?`<i>${badge}</i>`:''}</div>`
 }).join('')}</aside>`
 let main
 if(s.over){
  const title=s.over==='win'?'Абсолютный автомат!':s.over==='take'?'Забрал баллы вовремя':'Несгораемая сумма'
  const q=s.deck[s.i]
  const chick=s.over==='win'?'815':s.over==='take'?'1658':'1643'
  const sub=s.over==='win'?'Все 12 ступеней пройдены. Препод официально в шоке.':s.over==='take'?'Нормалдаки! Лучше синица в руке, чем пересдача.':`Правильный ответ: ${['A','B','C','D'][q.a]} — ${q.opts[q.a]}. ${q.ex}`
  main=`<div class="mill-end">${typeof mascot==='function'&&!isLight()?mascot(chick,'chick-md',''):''}<div class="eyebrow">${title}</div><div class="neon-num mill-win">${fmtRub(s.prize)}</div><p class="mill-end-sub">${esc(sub)}</p><p class="sm muted">Лучший результат: ${fmtRub(best)}</p><div class="actions" style="justify-content:center">${btn('mill:start','Сыграть ещё','btn primary','RotateCcw')}${btn('close','Закрыть','btn')}</div></div>`
 }else{
  const q=s.deck[s.i],letters=['A','B','C','D'],stepInfo=MILL_LADDER[s.i]
  const tierLbl=q.t===1?'База':q.t===2?'Средне':'Хардкор'
  main=`<div class="mill-life" role="group" aria-label="Подсказки">
   <button type="button" class="mill-lbtn${s.used.f50?' used':''}" data-act="mill:life:f50" ${s.used.f50||s.locked||s.revealed?'disabled':''}>50 / 50</button>
   <button type="button" class="mill-lbtn${s.used.drun?' used':''}" data-act="mill:life:drun" ${s.used.drun||s.locked||s.revealed?'disabled':''}>Звонок Друну</button>
   <button type="button" class="mill-lbtn${s.used.note?' used':''}" data-act="mill:life:note" ${s.used.note||s.locked||s.revealed?'disabled':''}>Конспект</button>
   <button type="button" class="mill-lbtn mill-mute" data-act="mill:mute" title="Звук">${millMute?'Без звука':'Звук вкл'}</button>
  </div>
  <div class="mill-meta"><span class="eyebrow">Вопрос ${stepInfo[0]} / 12 · ${tierLbl}</span><b class="mill-cur-amt">${fmtRub(stepInfo[1])}</b></div>
  <div class="mill-q">${esc(q.q).replace(/`([^`]+)`/g,'<code>$1</code>')}</div>
  ${s.hint?`<div class="mill-hint"><b>${esc(s.hint.who)}:</b> ${esc(s.hint.txt)}</div>`:''}
  <div class="mill-opts">${q.opts.map((o,idx)=>{
   const hid=s.hidden.includes(idx)
   let cls='mill-opt'
   if(hid)cls+=' hid'
   else if(s.revealed){if(idx===q.a)cls+=' ok';else if(idx===s.sel)cls+=' bad'}
   else if(s.sel===idx)cls+=s.locked?' lock':' sel'
   return `<button type="button" class="${cls}" data-act="mill:sel:${idx}" ${hid||s.locked||s.revealed?'disabled':''}><span>${letters[idx]}</span><b>${esc(o).replace(/`([^`]+)`/g,'<code>$1</code>')}</b></button>`
  }).join('')}</div>
  ${s.revealed&&s.sel===q.a?`<div class="mill-ex ok"><b>Верно!</b> ${esc(q.ex)}</div>`:''}
  <div class="mill-actions">
   ${s.revealed&&!s.over?`<button type="button" class="btn primary" data-act="mill:next">Дальше →</button>`
   :`<button type="button" class="btn primary" data-act="mill:lock" ${s.sel===null||s.locked?'disabled':''}>${s.locked?'Проверяем…':'Зафиксировать ответ'}</button>`}
   ${s.i>0&&!s.revealed&&!s.locked?`<button type="button" class="btn" data-act="mill:take">Забрать ${fmtRub(MILL_LADDER[s.i-1][1])}</button>`:''}
   <span class="sm muted mill-best">Рекорд: ${fmtRub(best)}</span>
  </div>`
 }
 dlg.innerHTML=`<div class="split mill-top"><span class="eyebrow" style="color:var(--mill-gold,#FBBF24)">Кто хочет сдать БД?</span>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div><div class="mill-layout"><div class="mill-main">${main}</div>${ladder}</div>`
 if(!dlg.open)dlg.showModal()
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
 document.addEventListener('keydown',e=>{
  const dlg=$('#modal')
  if(!dlg?.open||!dlg.classList.contains('mill-dlg')||!millState||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  const idx={1:0,2:1,3:2,4:3,a:0,b:1,c:2,d:3,'ф':0,'и':1,'с':2,'в':3}[k]
  if(idx!==undefined&&!millState.revealed&&!millState.over){e.preventDefault();millSelect(idx)}
  else if(e.key==='Enter'){
   if(millState.revealed&&!millState.over){e.preventDefault();millNext()}
   else if(millState.sel!==null&&!millState.locked&&!millState.over){e.preventDefault();millLock()}
  }
 })
}
