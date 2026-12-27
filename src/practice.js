let worker=null,ready=false,dbState='',pending=null,kill,sqlOutput='',dbversion=''
const DB_THEMES={
 shop:{label:'Магазин',desc:'Базовая схема курса (по умолчанию)',map:null},
 cats:{label:'Котость',desc:'Барсик, Мурка, рыбка и игрушки',map:{
  'Ира':'Барсик','Макс':'Мурка','Лев':'Пушок','Майя':'Снежок','Лиза':'Рыжик',
  'Казань':'Мурзаград','Тула':'Кисляндия','Пермь':'Мяубург',
  'Магазин':'Котодом','Чай':'Вкусняшки','Посуда':'Игрушки','Кружки':'Мышки','Стекло':'Плюшевые','Зелёный':'Карась',
  'tea':'fish','cup':'milk'
 }},
 mell:{label:'Меллстройность',desc:'Босс, щавель, пчёлки и чекушка №67',map:{
  'Ира':'Босс','Макс':'Начальник','Лев':'Андрей','Майя':'Легенда','Лиза':'Пчёлка',
  'Казань':'Бэмград','Тула':'Пчёлкино','Пермь':'Нормалдаки',
  'Магазин':'Стримхата','Чай':'Мемы','Посуда':'Пчёлки','Кружки':'АбсолютСинема','Стекло':'МёдПоТелу','Зелёный':'ПлакиПлаки',
  'tea':'schavel','cup':'cheku67'
 }},
 food:{label:'Продуктовость',desc:'Пекарня: кофе, круассаны и завтраки',map:{
  'Ира':'Оля','Макс':'Дима','Лев':'Женя','Майя':'Катя','Лиза':'Аня',
  'Казань':'Пекарск','Тула':'Сырбург','Пермь':'Томск',
  'Магазин':'Продукты','Чай':'Напитки','Посуда':'Выпечка','Кружки':'Круассаны','Стекло':'Слоёное','Зелёный':'Матча',
  'tea':'coffee','cup':'croissant'
 }},
 matsnev:{label:'Мацневость',desc:'Концептуально: лекции, рубежка, индексы и WAL',map:{
  'Ира':'Никита','Макс':'Студент','Лев':'Декан','Майя':'Староста','Лиза':'Куратор',
  'Казань':'Концептуальноград','Тула':'Нормалформы','Пермь':'Шардинг',
  'Магазин':'КонцептуальноБД','Чай':'Лекции','Посуда':'Практика','Кружки':'Рубежка','Стекло':'Зачёт','Зелёный':'Автомат',
  'tea':'koncept_idx','cup':'wal'
 }}
}
let dbTheme='shop'
try{const saved=localStorage.getItem('db-prep-dataset');if(saved&&DB_THEMES[saved])dbTheme=saved}catch{}
function applyDbMap(s,th=dbTheme){
 const map=DB_THEMES[th]?.map
 if(!map||!s)return s
 let out=String(s)
 for(const [k,v] of Object.entries(map)){
  out=out.replaceAll(`'${k}'`,`'${v}'`)
 }
 return out
}
function applyDbText(s,th=dbTheme){
 const map=DB_THEMES[th]?.map
 if(!map||!s)return s
 let out=String(s)
 for(const [k,v] of Object.entries(map)){
  if(k==='tea'||k==='cup')out=out.replace(new RegExp(`\\b${k}\\b`,'g'),v)
  else out=out.replaceAll(k,v)
 }
 return out
}
const activeSchema=()=>applyDbMap(RAW.schema)
const activeExtra=()=>applyDbMap(RAW.extra)
const labAnswer=l=>applyDbMap(l.answer)
const labText=(l,k)=>applyDbText(l[k])
function setDbTheme(th){
 if(!DB_THEMES[th]||th===dbTheme)return
 dbTheme=th
 try{localStorage.setItem('db-prep-dataset',th)}catch{}
 stopDb();sqlOutput='';render();startDb()
 if(typeof toast==='function')toast('Набор данных: '+DB_THEMES[th].label)
}
function datasetSwitcher(){
 return `<div class="mb"><div class="sm strong mb" style="margin-bottom:6px">Тематика БД</div><div class="wrap" role="group" aria-label="Выбор тематики базы данных">${Object.entries(DB_THEMES).map(([k,v])=>`<button type="button" class="chip${dbTheme===k?' sel':''}" data-act="dataset:${k}" title="${esc(v.desc)}">${esc(v.label)}</button>`).join('')}</div><p class="desc">${esc(DB_THEMES[dbTheme].desc)}</p></div>`
}
const gavelBtn=(cls='btn')=>btn('obj:open','<svg aria-hidden="true" class="i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 12.5-8 8a2.12 2.12 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/></svg>ПРОТЕСТУЮ! (Суд по БД)',cls)
function labPanel(n){
 const l=labs[n-1]
 const curAns=labAnswer(l)
 const choices=t=>labs.filter(v=>v.jsn?t===3:v.from?t===2:v.demo===t).map(v=>`<option value="${v.id}" ${v.id===n?'selected':''}>${pad(v.id)} · ${esc(v.name)}${done('lab-'+v.id)?' ✓':''}</option>`).join('')
 return lead('SQL-редактор','Настоящий PostgreSQL 19 в памяти вкладки. Данные учебные, запросы выполняются локально.')+
 `<div class="wrap mb">${gavelBtn()}${btn('detective:start','SQL-детектив · 3 улики','btn','Search')}${btn('match:start','Найди пару','btn','Sparkles')}</div>`+
 `<div class="labgrid"><div class="stack">${panel(`<select aria-label="Задача" id="labpick">${[false,true,2,3].map(t=>'<optgroup label="'+(t===3?'JSONB с нуля':t===2?'Запросы из уроков':t?'Эксперименты':'Задачи с проверкой')+'">'+choices(t)+'</optgroup>').join('')}</select>
 <div class="split mt">${tag(l.from?'Пример из урока':l.demo?'Эксперимент':'Задача '+n+' из 16')}<span id="labgrade">${l.from?link(l.from,'К уроку','textlink','BookOpen'):done('lab-'+n)?tag(l.demo?'Выполнено':'Решено','mint'):link('topic/'+l.t,'Тема '+l.t,'textlink')}</span></div>
 <h2 class="mt">${esc(l.name)}</h2><p>${esc(labText(l,'task'))}</p>
 ${fold(l.from?'Сверить рассуждение':'Подсказка',esc(labText(l,'hint')))}
 <div class="split mt"><b>Редактор</b><span class="sm muted" id="dbstatus">${esc(dbState||'Запуск PostgreSQL…')}</span></div>
 <textarea id="editor" class="sql" aria-label="SQL-запрос" spellcheck="false" autocapitalize="off" placeholder="Напиши свой SELECT…">${esc(get('sql-'+n,l.demo?curAns:n===1?'SELECT * FROM clients;':''))}</textarea>
 <div class="wrap">${btn('run','Выполнить','btn '+(l.demo?'primary':''),'Play')}${l.demo?'':btn('verify','Проверить','btn primary','CheckCheck')}${btn('resetdb','Сбросить БД','btn','RefreshCw')}${btn('clearcode',l.demo?'Исходный код':'Очистить','textlink','RotateCcw')}</div>
 <p class="sm muted">Ctrl + Enter выполняет код. ${l.demo?'Измени параметры и повтори запуск.':'Проверка сравнивает значения и порядок строк на двух наборах. Алиасы не важны. Используй один SELECT или WITH. Проверь ORDER BY сам, он обязателен для гарантированного порядка.'}</p>
 <div id="output" aria-live="polite" class="output">${sqlOutput}</div>
 ${l.demo?'':fold('Разобрать решение',code(curAns)+btn('putanswer','Вставить в редактор','btn','Code2')+'<p class="sm muted">Сначала попробуй написать самостоятельно. Повторный запуск эталона тоже засчитывается.</p>')}
 <div class="split mt">${n>1?link('lab/'+(n-1),'Назад','textlink','ArrowLeft'):''}${n<labs.length?link('lab/'+(n+1),(n===jsonStart-1?'К урокам JSONB ':n===23?'К примерам из уроков ':l.from?'Следующий пример ':'Следующая практика ')+icon('ArrowRight'),'textlink'):''}</div>`)}</div>
 <div class="stack schema">${panel(`${datasetSwitcher()}<h3>Схема · ${esc(DB_THEMES[dbTheme].label)}</h3><p class="sm muted">Нажми на таблицу для просмотра. Текст в редакторе останется.</p>${Object.entries({clients:'id PK, name, city',orders:'id PK, client_id FK → clients, day, total, status, meta jsonb',items:'order_id FK → orders, sku, qty · PK (order_id, sku)',categories:'id PK, name, parent_id FK → categories'}).map(([k,v])=>`<div class="source">${btn('peek:'+k,k,'textlink','Table2')}<p class="desc">${v}</p></div>`).join('')}${fold('DDL и данные',code(activeSchema()))}`)}
 ${panel(`<h3>Мои решения</h3><p class="sm">${labScore()} из 16 задач</p>${indicator(labScore(),16)}<p class="desc">Команда «Выполнить» сохраняет изменения в памяти до сброса или перезагрузки. Проверка откатывает незавершённую транзакцию и использует две чистые копии таблиц.</p>${link('compare','JSONB и MongoDB','textlink','Layers')}`)}
 ${panel(`<h3>Две сессии</h3><p class="desc">PGlite использует один сеанс. Для двух подключений есть сценарий в теме 6.</p>${link('topic/6','Открыть симуляцию','textlink')}`)}</div></div>`
}
function showDb(){if($('#dbstatus'))$('#dbstatus').textContent=dbState;if($('#output'))$('#output').innerHTML=sqlOutput;for(const b of $$('[data-act="run"],[data-act="verify"],[data-act^="peek:"]'))b.disabled=!!pending||(!ready&&!!worker)}
function stopDb(message=''){
 clearTimeout(kill);worker?.terminate();worker=null;ready=false;pending=null;dbState=message||'База остановлена'
 if(message)sqlOutput=callout(esc(message),'warn');showDb()
}
function startDb(){
 if(worker){showDb();return}
 try{
 const u=URL.createObjectURL(new Blob([Uint8Array.from(atob(A.worker),c=>c.charCodeAt(0))],{type:'text/javascript'}))
 worker=new Worker(u)
 dbState='Запуск PostgreSQL…';showDb()
 worker.onerror=e=>{URL.revokeObjectURL(u);stopDb(e.message||'Браузер заблокировал запуск. Открой файл в Chrome или Edge.')}
 worker.onmessage=({data:r})=>{
   clearTimeout(kill)
   if(r.ready){URL.revokeObjectURL(u);ready=true;dbversion=r.version;dbState='PostgreSQL '+r.version+' · готов';showDb();return}
   if(!ready){stopDb('Не удалось запустить PostgreSQL. '+r.error);return}
   const op=pending;pending=null;dbState='PostgreSQL '+dbversion+' · готов'
   if(!op)return
   const l=labs[op.id-1], renderSet=r=>tab(r.cols,r.rows.slice(0,150),'mono')
   let html=''
   if(r.error){
    html=callout('<b>Проверь запрос</b><p>'+esc(r.error)+'</p>'+btn('rollback','Выполнить ROLLBACK','btn'),'warn')
   }else{
    if(r.test===true||l.demo&&!l.from&&op.kind==='run'){ 
      set('lab-'+l.id,true);set('err-lab-'+l.id,false)
      html=callout(r.test?'Верно на обоих наборах данных. Сравни свой подход с решением.':'Сценарий выполнен. Объясни результаты своими словами.','teal')
      if(route==='lab'&&id===op.id){$('#labgrade').innerHTML=tag(l.demo?'Выполнено':'Решено','mint');const o=$('#labpick')?.selectedOptions[0];if(o&&!o.textContent.endsWith('✓'))o.textContent+=' ✓'}
    }
    if(r.test===false){
     html=callout((r.second?'На первом наборе верно. Проверь дополнительные данные с совпадениями и пропусками.':'Результат отличается от ожидаемого. Проверь состав и порядок строк.')+'<br>'+esc(l.hint),'warn')+
     fold('Сравнить результаты','<b>Ожидалось</b>'+renderSet(r.expected)+'<b>Получилось</b>'+renderSet(r.got),true)
    }
    if(r.test!==false)html+=r.result.map(x=>x.cols.length?'<div class="mt sm strong">Строк в результате — '+(x.count??x.rows.length)+(x.count>150?' · показаны первые 150':'')+'</div>'+renderSet(x):x.changed?'<p>Изменено строк — '+x.changed+'</p>':'').join('')||'<p class="good">Готово</p>'
   }
   if((r.error||r.test===false)&&op.kind==='verify')set('err-lab-'+l.id,true)
   if(route==='lab'&&id===op.id)sqlOutput=html
   showDb();if(route==='lab'&&id===op.id){$('#output')?.scrollIntoView({block:'nearest'});if(done('lab-'+id)){const sc=$('.schema .meter');if(sc){sc.outerHTML=indicator(labScore(),16);$('.schema .panel:nth-child(2) p').textContent=labScore()+' из 16 задач'}}}
 }
 kill=setTimeout(()=>stopDb('Запуск занял больше минуты. Попробуй сбросить БД.'),60000)
 worker.postMessage({init:[...A.blobs,activeSchema(),activeExtra()]})
 }catch(e){stopDb(e.message)}
}
function query(kind,param){
 if(!ready){startDb();toast('Дождись запуска PostgreSQL и повтори запрос.');return}
 if(pending)return
 let sql=kind==='peek'?'SELECT * FROM '+param+' ORDER BY 1,2;':kind==='rollback'?'ROLLBACK;':$('#editor').value.trim()
 if(!sql)return toast('Сначала введи запрос')
 if(kind==='verify'&&!/^(select|with)\b/i.test(sql.replace(/^\s*(--[^\n]*\n\s*)*/,'').trim()))return toast('Для проверки нужен один запрос SELECT или WITH')
 pending={kind,id};dbState='Выполнение…';sqlOutput='';showDb()
 kill=setTimeout(()=>stopDb('Превышено 20 секунд. Сеанс остановлен, нажми «Сбросить БД».'),20000)
 worker.postMessage({sql,ref:kind==='verify'?labAnswer(labs[id-1]):null})
}
let drill=null,exam=null,examTick
const practiceBar=(key,n)=>`<select id="practicepick" aria-label="Выбери тему"><option value="0">${key==='bank'?'Все темы · '+oral.length+' вопросов':key==='exam'?'Все темы · выбрать режим':'На сегодня · повтор и новые'}</option>${topic.map(t=>`<option value="${t.id}" ${n===t.id?'selected':''}>${pad(t.id)}. ${t.short}</option>`).join('')}</select>`
function newDrill(n){
 const selected=practiceCards.filter(c=>n?c.t===n:days[today()-1].topics.includes(c.t))
 const review=due().filter(c=>!n||c.t===n)
 const fresh=selected.filter(c=>!get('due-'+c.id)&&!review.includes(c))
 const queue=[...review,...shuffle(fresh)]
 drill={queue:queue.length?queue:shuffle(selected),all:queue.length||selected.length,shown:false,seen:0,again:0}
}
function playCards(){
 const d=drill,c=d.queue[0]
 if(!c)return isLight()?panel('<h2>Круг завершён</h2><p>Ответов — '+d.seen+'. Повторных попыток — '+d.again+'. Проверь сложные места в журнале.</p><div class="wrap">'+btn('againcards','Новый круг','btn primary','RefreshCw')+link('errors','Журнал ошибок')+'</div>'):panel(`<div class="result-head">${mascot('815','chick-md','')}<div><div class="eyebrow">Круг завершён</div><div class="neon-num neon-score">${d.seen}</div><p class="desc">ответов · повторных попыток: ${d.again}</p></div></div><div class="wrap">${btn('againcards','Новый круг','btn primary','RefreshCw')+link('errors','Журнал ошибок')}</div>`,'neon-stat-panel')
 return `<div class="stack">${panel(`<div class="split">${tag('Тема '+pad(c.t)+' · '+topic[c.t-1].short)}<b class="sm">Осталось ${d.queue.length} из ${d.all}</b></div><div class="mt">${indicator(d.all-d.queue.length,d.all)}</div>
 <h2 class="question">${esc(c.name)}</h2>
 ${d.shown?`<div class="gloss">${flashPanel(c,true)}</div><p class="desc">Когда повторить эту карточку?</p><div class="wrap">${btn('grade:0','Снова в этом круге','btn')+btn('grade:1','Завтра','btn')+btn('grade:3','Через 3 дня','btn positive')}</div>`:
 `<p class="muted">Дай определение без подсказки, объясни простыми словами и приведи один пример.</p><div class="actions">${btn('flip','Показать ответ','btn primary','BookOpen')}${btn('skip','Отложить','btn')}</div>`}`)}<div class="split">${link('topic/'+c.t+'/c'+c.id,'Открыть тему','textlink','BookOpen')}<span class="sm muted">${due().length} к повторению во всех темах</span></div></div>`
}
function cardView(n){
 newDrill(n)
 return `<div class="study stack">${lead('Карточки','Сначала ответь вслух. После сверки сам выбери интервал. В общем круге сначала идут просроченные карточки, затем новые по плану дня.')}<div class="wrap">${practiceBar('cards',n)}${gavelBtn()+btn('mill:start','Кто хочет сдать БД?','btn','Trophy')+btn('sprint:start','Разминка','btn','Zap')+btn('match:start','Найди пару','btn','Sparkles')}</div><div id="round">${playCards()}</div><div class="split">${link('method','Как устроены повторения','textlink','Clock3')}<span class="sm muted kbd-hint"><kbd>Space</kbd> ответ · <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> оценка</span></div></div>`
}
function rateCard(n){
 const d=drill,c=d.queue.shift()
 d.shown=false;d.seen++
 if(!n){d.again++;d.queue.splice(Math.min(3,d.queue.length),0,c)}
 set('due-'+c.id,n?stamp()+n*86400000:stamp())
 set('err-card-'+c.id,n===0)
 $('#round').innerHTML=playCards()
}
function newExam(n){generateExam(n)}
function startTimer(secs){exam.deadline=stamp()+secs*1000;clearInterval(examTick);examTick=setInterval(updateTimer,400)}
function updateTimer(){let badge=$('#timer');if(!badge||!exam?.deadline)return;const s=Math.max(0,Math.ceil((exam.deadline-stamp())/1000));badge.textContent=s?Math.floor(s/60)+':'+pad(s%60):'Время вышло';badge.className='tag '+(s<20?'warm':'gray');if(!s)clearInterval(examTick)}
function examCard(){
 const e=exam,q=e.qs[e.i]
 if(!q){
 const score=e.scores.reduce((a,b)=>a+b,0), max=e.qs.length*2, ok=score>=Math.ceil(max*.8)&&!e.scores.includes(0)
 const msg=ok?'Цель достигнута. Повтори ответы с одним баллом.':'Разбери нули, затем ответы с одним баллом.'
 return isLight()?panel(`<div class="eyebrow">Итог самопроверки</div><h2 class="question">${score} из ${max} баллов</h2>${indicator(score,max)}<p>${msg}</p>${e.qs.map((q,i)=>`<div class="source split">${link(bankLink(q),esc(q.q),'textlink')}${tag(e.scores[i]+' / 2',e.scores[i]===2?'mint':'warm')}</div>`).join('')}<div class="actions">${(e.question?link(bankLink(e.question),'К разбору'):btn('ticket:'+e.mode,'Ещё вариант','btn primary','Shuffle'))+link('errors','Журнал')}</div>`):panel(`<div class="result-head">${mascot(ok?'1658':'1643','chick-md','')}<div><div class="eyebrow">Итог самопроверки</div><div class="neon-num neon-score">${score}/${max}</div></div></div>${indicator(score,max)}<p>${msg}</p>${e.qs.map((q,i)=>`<div class="source split">${link(bankLink(q),esc(q.q),'textlink')}${tag(e.scores[i]+' / 2',e.scores[i]===2?'mint':'warm')}</div>`).join('')}<div class="actions">${(e.question?link(bankLink(e.question),'К разбору'):btn('ticket:'+e.mode,'Ещё вариант','btn primary','Shuffle'))+link('errors','Журнал')}</div>`,'neon-stat-panel')
 }
 if(e.phase===0)return examIntro(e)
 return panel(`<div class="split">${tag('Вопрос '+(e.i+1)+' / '+e.qs.length)}${tag('Тема '+pad(q.t)+' · '+kind(q),'gray')}<span id="timer" class="tag gray">${e.phase===3?'Самооценка':''}</span></div><h2 class="question">${esc(q.q)}</h2>${e.phase>=2?callout('<b>Уточнение</b><p>'+esc(q.follow)+'</p>','warn'):''}<textarea id="draft" placeholder="Можно ответить устно или записать тезисы здесь" aria-label="Тезисы ответа">${esc(e.written)}</textarea>
 ${e.phase===3?`<div class="mt">${callout('<b>Основной ответ</b><p>'+esc(q.ans)+'</p><b>К уточнению</b><p>'+esc(q.more)+'</p>','teal')}</div><div class="actions">${[0,1,2].map((s,i)=>btn('examgrade:'+s,['0 · ошибка','1 · частично','2 · уверенно'][i],s===2?'btn positive':'btn')).join('')}</div>`:btn('advance',e.phase===1?'Получить уточнение':'Сверить ответ','btn primary','ArrowRight')}`)
}
function examView(n){
 newExam(n)
 return `<div class="study stack">${lead('Пробный экзамен','Определение → механизм → пример → граница применимости.',primaryPool.length+' вопросов в генераторе · '+cases.length+' практических задач')}<div class="wrap">${practiceBar('exam',n)}${gavelBtn('btn primary')+btn('mill:start','Кто хочет сдать БД?','btn','Trophy')+btn('sprint:start','Разминка','btn','Zap')+btn('match:start','Найди пару','btn','Sparkles')}</div><div id="round">${examSetup(n)}</div>${get('exam-'+n)?callout('Предыдущий результат — '+esc(get('exam-'+n))):''}</div>`
}
function redrawExam(){ $('#round').innerHTML=examCard();updateTimer();$('#round').scrollIntoView({block:'start'}) }
function rateExam(n){
 const e=exam,q=e.qs[e.i]
 set('qgrade-'+q.id,n);set('visit-'+q.t,q.id);set('err-oral-'+q.id,n<2)
 if($('#draft').value.trim())set('answer-'+q.id,$('#draft').value.trim())
 e.scores.push(n);e.i++;e.phase=1;e.written=''
 if(e.i===e.qs.length){set('exam-'+e.key,e.scores.reduce((x,y)=>x+y,0)+' / '+e.qs.length*2);clearInterval(examTick)}
 else startTimer(120)
 redrawExam()
}
