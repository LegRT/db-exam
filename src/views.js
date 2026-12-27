const nav=[['home','Главная','PanelsTopLeft'],['topics','Темы экзамена','BookOpen'],['algorithms','Алгоритмы','Workflow'],['courses','Курс SQLWars','Layers'],['compare','JSONB и MongoDB','Columns3'],['practicum','Практикум','FlaskConical'],['lab','SQL-практика','SquareTerminal'],['cards','Карточки','BookMarked'],['exam','Пробный экзамен','GraduationCap'],['errors','Журнал ошибок','NotebookPen'],['theory','Конспект и лекции','BookOpen'],['sources','Источники','Library'],['method','Как заниматься','Lightbulb'],['glossary','Словарь','BookMarked']]
function updateErrorCount(){
 const badge=$('#errorCount'),count=mistakes().length
 badge.textContent=count||''
 badge.hidden=!count
}
function updateSaveStatus(){
 $('.sidefoot .dot').hidden=!persist
 $('#saveStatus').textContent=persist?'Прогресс на устройстве':'Без автосохранения'
}
function shell(){
 const active=route==='bank'?'exam':route==='topic'?'topics':route
 const current=nav.find(a=>a[0]===active)
 const item=([k,t,ic])=>link(k,t+(k==='practicum'?'<span class="lab-new">NEW</span>':k==='topics'?'<span class="count">11</span>':k==='errors'?'<span class="count" id="errorCount"></span>':''),'nav '+(active===k?'sel':''),ic)
 const side=$('#side')
 if(!side.innerHTML.includes('class="logo"')){
  const logoMark=!A.chiks?.['1007']?`<span class="mark">${icon('Database')}</span>`:mascot('1007','logo-chick','Открыть мини-игру').replace('<img ','<img data-act="flappy" title="Нажми для сюрприза" ')
  const logo=isLight()?`<div class="logo"><button class="cat-logo" type="button" data-act="catparty" aria-label="Запустить марш котов" title="Запустить марш котов"><img src="${A.cats[0]}" alt=""></button><a href="#home" class="logo-title">Базы данных<small>Подготовка к экзамену</small></a></div>`:`<a href="#home" class="logo">${logoMark}<span>Базы данных<small>Подготовка к экзамену</small></span></a>`
  side.innerHTML=`${logo}${btn('menu',icon('X'),'close mobile','','aria-label="Закрыть меню"')}<div class="navlabel">Обучение</div>${nav.slice(0,5).map(item).join('')}<div class="navlabel">Тренировка</div><a class="nav" href="./game/index.html">${icon('Play')}Экзамен с Никитой</a>${nav.slice(5,10).map(item).join('')}<div class="navlabel">Материалы</div>${nav.slice(10).map(item).join('')}<div class="sidefoot"><div><i class="dot"></i><span id="saveStatus"></span></div></div>`
 }else{
  for(const a of $$('#side a.nav'))a.classList.toggle('sel',a.getAttribute('href')==='#'+active)
 }
 updateErrorCount();updateSaveStatus()
 const bar=$('#bar'),title=current?.[1]||(route==='plan'?'План на неделю':'Главная')
 if(!bar.innerHTML.includes('class="crumb"')){
  const focusBtn=btn('cheat',icon('Sparkles')+'<span>Шпаргалка</span>','theme-btn','','aria-label="Шпаргалка (S)"')+btn('focus',icon('Timer')+'<span>Фокус</span>','theme-btn focus-btn','','aria-label="Инструменты фокуса"')
  bar.innerHTML=`<div class="crumb">${btn('menu',icon('Menu'),'mobile close','','aria-label="Меню"')}<span class="muted">Подготовка</span>${icon('ChevronRight')}<span id="crumbTitle">${title}</span></div><div class="bar-actions">${focusBtn}${btn('theme',themeBtnInner(),'theme-btn','','aria-label="Переключить тему"')}${btn('search','Поиск по материалам <kbd>Ctrl K</kbd>','search','Search','aria-label="Поиск по материалам"')}</div>`
 }else if($('#crumbTitle'))$('#crumbTitle').textContent=title
}
const examMorning=()=>callout('<b>28 декабря · утро экзамена</b><p>25 минут. За 8 минут восстанови ключи, формы и различия RC/RR. За 7 минут объясни JOIN с NULL и один план. За 5 минут проговори CAP, RLS и порядок триггеров. Последние 5 минут — три свои ошибки. Новых тем не открывай.</p>','teal')
function backupPanel(){
 const actions=btn('export','Сохранить прогресс','btn','Download')+btn('import','Загрузить прогресс','btn','Upload')
 return fold('Резервная копия','<p class="desc">Отметки, записи и черновики SQL хранятся в этом браузере. Можно скачать их в JSON или загрузить из файла. Для каждой записи сохраняется более свежая версия.</p><div class="wrap">'+actions+'<input hidden type="file" id="backup" accept="application/json,.json"></div>')
}
function home(n){
 const d=days[n-1],checks=d.tasks.map((_,j)=>'task-'+n+'-'+j),next=d.tasks.find((_,j)=>!done(checks[j]))
 const num=numDone(allSteps),per=Math.round(100*num/allSteps.length)
 const stat=(l,v)=>`<div class="split"><span class="muted">${l}</span><b>${v}</b></div>`
 return `<div class="head split"><h1>План на неделю</h1>${tag('21–27 декабря 2026','gray')}</div>
 ${examToday()?'<div class="mb">'+examMorning()+'</div>':''}
 <div class="days">${days.map((dd,i)=>`<a aria-label="${dayNames[i]} ${21+i} декабря" href="#plan/${i+1}" class="day ${i+1===n?'sel':''}"><span>${shortDays[i]} ${dd.tasks.every((_,j)=>done('task-'+(i+1)+'-'+j))?icon('CircleCheck'):i+1===today()&&!examToday()?'<i class="today"></i>':''}</span><b>${21+i}<span class="mon" style="display:inline;color:inherit;font-weight:inherit;font-size:inherit"> дек</span></b></a>`).join('')}</div>
 <div class="hero"><div class="copy">${isLight()?`<div class="eyebrow">День ${n} из 7 &nbsp;·&nbsp; ${fmt(d.mins)}</div>`:`<div class="hero-kicker"><span class="neon-num hero-day" aria-hidden="true">${pad(n)}</span><div class="eyebrow">День ${n} из 7 &nbsp;·&nbsp; ${fmt(d.mins)}</div></div>`}<h1>${d.title}</h1><p>${d.goal}</p><div class="actions">
 ${link(next?.[3]||(n<7?'plan/'+(n+1):'errors'),(next?(numDone(checks)?'Продолжить':'Начать занятие'):(n<7?'К следующему дню':'Повторить ошибки'))+' '+icon('ArrowRight'),'btn primary')}
 ${link('cards/0','Повторить'+(due().length?' · '+due().length:''),'btn','BookMarked')}</div></div>${illustration(n)}</div>
 <div class="columns"><div class="stack"><section class="panel plan"><div class="split"><h2>Занятия на день</h2>${tag(numDone(checks)+' из '+checks.length+' готово',numDone(checks)===checks.length?'mint':'gray')}</div>
 ${d.tasks.map(([min,title,desc,href,label],j)=>`<div class="task ${done(checks[j])?'done':''}">${btn('task:'+checks[j],done(checks[j])?icon('Check'):'','check '+(done(checks[j])?'done':''),'','aria-pressed="'+done(checks[j])+'" aria-label="Отметить этап '+(j+1)+'"')}<div class="copy"><h3>${title}</h3><p>${desc}</p>${dayGuide(n,j)}${link(href,label+icon('ArrowRight'),'textlink')}</div><span class="duration">${icon('Clock3')}${min} мин</span></div>`).join('')}</section>
 ${panel(`<h3>Что осталось непонятным?</h3><textarea data-save="daynote-${n}" aria-label="Заметка дня" placeholder="Например, почему в LEFT JOIN нельзя вынести фильтр в WHERE?">${esc(get('daynote-'+n))}</textarea><span class="muted sm">Запись сохраняется в журнале автоматически.</span>`)}
 ${!examToday()?examMorning():''}</div>
 <div class="stack secondary">
 ${isLight()?panel(`<h3>Прогресс недели</h3><div class="row mt"><div class="ring" style="--per:${per}%"><div>${per}%</div></div><div><h2>${num} <span class="muted">/ ${allSteps.length}</span></h2><p class="desc">занятий отмечено</p></div></div><div class="stats">${stat('Темы изучены',topicScore()+' / 11')+stat('Задачи SQL',labScore()+' / 16')+stat('Уроки SQLWars',numDone(allLessons.map(a=>'lesson-'+a.key))+' / 38')+stat('К повторению',due().length)}</div><p class="desc mt">Отмечай занятия галочками после проверки себя.</p>${backupPanel()}`):panel(`<h3>Прогресс недели</h3><div class="neon-stat"><div class="neon-num neon-pct">${per}%</div><div><h2>${num} <span class="muted">/ ${allSteps.length}</span></h2><p class="desc">занятий отмечено</p></div></div><div class="mb">${indicator(num,allSteps.length)}</div><div class="stats">${stat('Темы изучены',topicScore()+' / 11')+stat('Задачи SQL',labScore()+' / 16')+stat('Уроки SQLWars',numDone(allLessons.map(a=>'lesson-'+a.key))+' / 38')+stat('К повторению',due().length)}</div><p class="desc mt">Отмечай занятия галочками после проверки себя.</p>${backupPanel()}`,'neon-stat-panel')}
 ${panel(`${isLight()?`<div class="row"><span class="icon teal">${icon('Target')}</span><h3>Темы дня</h3></div>`:'<h3>Темы дня</h3>'}<div class="stats">${d.topics.map(k=>link('topic/'+k,pad(k)+' · '+topic[k-1].short+icon('ChevronRight'),'textlink')).join('')}</div><div class="mt">${link('method','Как учить за неделю','textlink','Lightbulb')}</div>`)}
 </div></div>`
}
const briefs=lines(RAW.brief)
function briefView(n){
 const [title,path,answer,probe,details]=briefs[n-1]
 return panel('<div class="eyebrow">Устный ответ · 60–90 секунд</div><h2>'+esc(title)+'</h2>'+flow(path.split(' → ').map((s,i)=>[pad(i+1),s]))+'<p class="desc">Закрой конспект и ответь по опорным словам. Затем сверь ответ и попробуй объяснить уточнение.</p>'+fold('Пример связного ответа','<p>'+esc(answer)+'</p>')+fold('Уточнение для тренировки','<b>'+esc(probe)+'</b>'+fold('Сверить ответ',callout(esc(details),'teal'))))
}
let confFilter='all'
function readConf(){try{return JSON.parse(localStorage.getItem('db-prep-conf')||'{}')}catch{return {}}}
function topicConf(id){const m=readConf();if(m[id])return m[id];return done('topic-'+id)?'good':''}
function setConf(id,val){
 const m=readConf(),cur=topicConf(id)
 if(cur===val)delete m[id];else m[id]=val
 try{localStorage.setItem('db-prep-conf',JSON.stringify(m))}catch{}
 const next=topicConf(id)
 if(confFilter!=='all'){
  const y=window.scrollY;render();window.scrollTo(0,y);return
 }
 document.querySelectorAll(`[data-conf-card="${id}"]`).forEach(card=>{
  card.dataset.conf=next
  card.querySelectorAll('[data-conf-dot]').forEach(d=>d.classList.toggle('on',d.dataset.confDot===next))
 })
 const bar=document.querySelector('.conf-bar')
 if(bar)bar.outerHTML=confBar()
}
function confDots(id){
 const c=topicConf(id)
 const dot=(v,lbl)=>`<button type="button" class="tl-dot ${v}${c===v?' on':''}" data-act="confset:${id}:${v}" data-conf-dot="${v}" title="${lbl}" aria-label="Тема ${id}: ${lbl}"></button>`
 return `<span class="tl" role="group" aria-label="Готовность по теме ${id}">${dot('weak','Слабо')}${dot('mid','Сомневаюсь')}${dot('good','Уверен')}</span>`
}
function confBar(){
 const counts={weak:0,mid:0,good:0}
 topic.forEach(t=>{const c=topicConf(t.id);if(counts[c]!==undefined)counts[c]++})
 const chip=(k,lbl,cnt)=>`<button type="button" class="chip conf-chip ${k}${confFilter===k?' sel':''}" data-act="conffilter:${k}">${k!=='all'?`<i class="tl-i ${k}" aria-hidden="true"></i>`:''}${lbl}${cnt!==null?' · '+cnt:''}</button>`
 return `<div class="conf-bar" role="group" aria-label="Фильтр готовности тем">${chip('all','Все',topic.length)}${chip('weak','Слабо',counts.weak)}${chip('mid','Сомневаюсь',counts.mid)}${chip('good','Уверен',counts.good)}</div>`
}
function topicsView(){
 const matchConf=id=>confFilter==='all'||topicConf(id)===confFilter
 if(isLight()){
  const list=topic.filter(t=>matchConf(t.id))
  return lead('Темы экзамена',plural(practiceCards.length,'карточка','карточки','карточек')+'. Отмечай готовность точками в правом верхнем углу карточки.')+confBar()+'<div class="grid cols3">'+(list.map(t=>`<div class="panel indexcard conf-card" data-conf-card="${t.id}" data-conf="${topicConf(t.id)}">${link('topic/'+t.id,`<div class="split"><span class="icon">${icon(topicsIcon[t.id-1])}</span><span class="tl-spacer"></span></div><h3>${esc(t.title)}</h3><p>${esc(t.goal)}</p><span class="textlink">${plural(practiceCount(t.id),'карточка','карточки','карточек')} ${icon('ArrowRight')}</span>`,'conf-card-link')}${confDots(t.id)}</div>`).join('')||panel('<p class="muted">В этом фильтре пока нет тем.</p>'))+'</div>'
 }
 const tiers=[
  ['01 · База и язык',[1,2,3]],
  ['02 · Проектирование и скорость',[4,5,7]],
  ['03 · Надёжность и масштаб',[6,9,8]],
  ['04 · Продвинутое',[10,11]]
 ]
 const node=k=>{const t=topic[k-1],ok=done('topic-'+t.id);return `<div class="panel indexcard skill-node conf-card${ok?' skill-done':''}" data-conf-card="${t.id}" data-conf="${topicConf(t.id)}">${link('topic/'+t.id,`<div class="split"><span class="topic-neon">${pad(t.id)}</span><span class="tl-spacer"></span></div><h3>${esc(t.title)}</h3><p>${esc(t.goal)}</p><span class="textlink">${plural(practiceCount(t.id),'карточка','карточки','карточек')} ${icon('ArrowRight')}</span>`,'conf-card-link')}${confDots(t.id)}</div>`}
 return lead('Карта тем',plural(practiceCards.length,'карточка','карточки','карточек')+'. Иди сверху вниз по уровням и отмечай готовность точками в углу карточки.')+confBar()+
 `<div class="skill-map">${tiers.map(([label,nums],i)=>{const vis=nums.filter(matchConf);if(!vis.length)return '';return `<section class="skill-tier"><div class="skill-tier-head"><span class="eyebrow">${label}</span><span class="sm muted">${vis.filter(k=>done('topic-'+k)).length} / ${vis.length}</span></div><div class="skill-row cols-${vis.length}">${vis.map(node).join('')}</div>${i<tiers.length-1?'<div class="skill-arrow" aria-hidden="true"><span></span></div>':''}</section>`}).join('')||panel('<p class="muted">В этом фильтре пока нет тем.</p>')}</div>`
}
function questionFold(q){return fold(esc(q.q),'<p>'+esc(q.ans)+'</p>'+callout('<b>Уточнение</b><p>'+esc(q.follow)+'</p>'+fold('Проверить себя',esc(q.more)),'teal'),false,'qa')}
const dlIcon='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
function stripMdImgs(rows){return rows.filter(l=>!/^\s*!\[.*\]\(.*\)\s*$/.test(l)).join('\n').trim()}
function demoteHeadings(md,by=2){return md.replace(/^(#{1,5}) /gm,(_,h)=>'#'.repeat(Math.min(6,h.length+by))+' ')}
function triggerMdDownload(fname,md){
 const blob=new Blob([md],{type:'text/markdown;charset=utf-8'})
 const url=URL.createObjectURL(blob)
 const a=document.createElement('a')
 a.href=url;a.download=fname
 document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1500)
 const kb=Math.max(1,Math.round(md.length/1024))
 if(typeof toast==='function')toast(`Скачано: ${fname} (~${kb} КБ)`)
}
function slugifyMd(s,fallback){return String(s||fallback).toLowerCase().replace(/[^a-zа-яё0-9]+/gi,'-').replace(/^-|-$/g,'')||fallback}
function buildTopicMarkdown(n){
 const t=topic[n-1]
 const out=[]
 let sec=1
 const h2=title=>{out.push(`## ${sec++}. ${title}`);out.push('')}
 const cleanHtml=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
 out.push(`# Тема ${pad(n)} · ${t.title}`)
 out.push('')
 out.push(`> ${t.goal}`)
 out.push(`>`)
 out.push(`> *Полный пакет материалов по теме из тренажёра DB Exam (конспект, лекции, слайды, определения, вопросы и SQL-задачи). Можно целиком закинуть ИИ-агенту и попросить объяснить тему или погонять как на экзамене.*`)
 out.push('')
 const br=briefs[n-1]
 if(br){
  h2('Устный ответ (60–90 секунд)')
  out.push(`**${br[0]}**`)
  out.push(`- Опорный план: ${br[1]}`)
  out.push(`- Пример ответа: ${br[2]}`)
  out.push(`- Уточнение преподавателя: ${br[3]}`)
  out.push(`- Разбор уточнения: ${br[4]}`)
  out.push('')
 }
 if(t.concepts?.length){
  h2(`Определения и карточки (${t.concepts.length})`)
  t.concepts.forEach((c,i)=>{
   out.push(`### ${i+1}. ${c.name}`)
   if(c.plain)out.push(`- **Просто:** ${c.plain}`)
   if(c.strict)out.push(`- **Строго:** ${c.strict}`)
   if(c.ex)out.push(`- **Пример / граница:** ${c.ex}`)
   out.push('')
  })
 }
 if(t.project||t.trap){
  h2('Пример из проекта и ловушка')
  if(t.project){
   out.push(`### ${t.project[0]}`)
   out.push(t.project[1])
   if(t.project[2]){out.push('');out.push(t.project[2])}
   out.push('')
  }
  if(t.trap){
   out.push(`> **Ловушка · ${t.trap[0]}:** ${t.trap[1]}`)
   out.push('')
  }
 }
 const rubezhka=oral.filter(q=>q.rubezhka&&q.t===n)
 if(t.questions?.length||rubezhka.length){
  h2('Вопросы с экзамена и рубежки')
  const dumpQ=(q,i)=>{
   out.push(`### ${i}. ${q.q}`)
   if(q.ans)out.push(`- **Ответ:** ${q.ans}`)
   if(q.follow)out.push(`- **Уточнение:** ${q.follow}`)
   if(q.more)out.push(`- **Разбор:** ${q.more}`)
   out.push('')
  }
  let qi=1
  t.questions.forEach(q=>dumpQ(q,qi++))
  if(rubezhka.length){
   out.push('### Вопросы с новой рубежки')
   out.push('')
   rubezhka.forEach(q=>dumpQ(q,qi++))
  }
 }
 const chk=checkQuestions.filter(q=>q.t===n)
 const prc=cases.filter(q=>q.t===n)
 if(chk.length||prc.length){
  h2('Проверь себя и практические кейсы')
  chk.forEach((q,i)=>{
   out.push(`### Вопрос ${i+1}. ${q.q}`)
   if(q.ans)out.push(`- **Ответ:** ${q.ans}`)
   if(q.follow)out.push(`- **Уточнение:** ${q.follow}`)
   if(q.more)out.push(`- **Разбор:** ${q.more}`)
   out.push('')
  })
  prc.forEach((q,i)=>{
   out.push(`### Кейс ${i+1}. ${q.q}`)
   if(q.ans)out.push(`- **Решение:** ${q.ans}`)
   if(q.follow)out.push(`- **Уточнение:** ${q.follow}`)
   if(q.more)out.push(`- **Разбор:** ${q.more}`)
   out.push('')
  })
 }
 if(t.labs?.length){
  h2('SQL-задачи по теме')
  t.labs.forEach(k=>{
   const l=labs[k-1]
   if(!l)return
   out.push(`### Задача ${l.id} · ${l.name}`)
   if(l.task)out.push(l.task)
   if(l.hint)out.push(`- **Подсказка:** ${l.hint}`)
   if(l.answer){out.push('');out.push('```sql');out.push(l.answer.trim());out.push('```')}
   out.push('')
  })
 }
 const myNote=(get('note-'+n)||'').trim()
 if(myNote){
  h2('Моя заметка')
  out.push(myNote)
  out.push('')
 }
 // Конспект к рубежке (точные фрагменты из notes по noteTopics)
 const nt=noteTopics[n-1]||[]
 if(nt.length){
  h2('Конспект к рубежке (релевантные разделы)')
  const seen=new Set()
  nt.forEach(lineNo=>{
   const start=lineNo-1
   if(start<0||start>=notes.length||seen.has(start))return
   const head=notes[start]||''
   const lvl=(head.match(/^#+/)||[''])[0].length
   const chunk=[]
   for(let j=start;j<notes.length;j++){
    if(j>start&&/^#+ /.test(notes[j])&&(!lvl||(notes[j].match(/^#+/)||[''])[0].length<=lvl))break
    if(seen.has(j))break
    seen.add(j)
    chunk.push(notes[j])
   }
   const txt=demoteHeadings(stripMdImgs(chunk),2)
   if(txt){out.push(txt);out.push('')}
  })
 }
 // Связанные лекции (собираем покрытые строки, чтобы не дублировать с t.ranges)
 const relLecs=lectures.map((l,i)=>({l,i})).filter(({l})=>ids(l[1]).includes(n))
 const covered=new Set()
 relLecs.forEach(({i})=>{
  const s=lectureStarts[i],e=lectureStarts[i+1]?lectureStarts[i+1]-1:manuscript.length
  for(let ln=s;ln<=e;ln++)covered.add(ln)
 })
 // Доп. фрагменты сводного конспекта (только те, что не вошли в полные лекции ниже)
 const extraRanges=(t.ranges||[]).map(r=>{
  const [a,b]=r.split('-').map(Number)
  if(!a)return null
  const linesOut=[]
  for(let ln=a;ln<=(b||a);ln++)if(!covered.has(ln))linesOut.push(manuscript[ln-1])
  const txt=demoteHeadings(stripMdImgs(linesOut),2)
  return txt?{a,b:b||a,txt}:null
 }).filter(Boolean)
 if(extraRanges.length){
  h2('Дополнительные фрагменты сводного конспекта')
  extraRanges.forEach(({a,b,txt})=>{
   out.push(`### Строки ${a}–${b}`)
   out.push('')
   out.push(txt)
   out.push('')
  })
 }
 if(relLecs.length){
  h2('Лекции и текст слайдов')
  relLecs.forEach(({l,i})=>{
   const start=lectureStarts[i],end=lectureStarts[i+1]?lectureStarts[i+1]-1:manuscript.length
   out.push(`### Лекция ${i+1} · ${l[0]}`)
   out.push('')
   const lecBody=demoteHeadings(stripMdImgs(manuscript.slice(start-1,end)),2)
   if(lecBody){out.push(lecBody);out.push('')}
   if(i<2&&extraNotes[i]?.length){
    out.push(`#### Дополнительный конспект · Лекция ${i+1}`)
    out.push('')
    out.push(demoteHeadings(stripMdImgs(extraNotes[i]),3))
    out.push('')
   }
   const deckText=slideText[i]
   if(deckText?.length){
    out.push(`#### Текст слайдов · Лекция ${i+1} (${deckText.length} шт.)`)
    out.push('')
    deckText.forEach((s,j)=>{
     const body=cleanHtml(s)
     if(body)out.push(`- **Слайд ${j+1}:** ${body}`)
    })
    out.push('')
   }
  })
 }
 return out.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n'
}
function downloadTopicMd(n){
 const t=topic[n-1]
 if(!t)return
 triggerMdDownload(`db-tema-${pad(n)}-${slugifyMd(t.short,'tema-'+n)}.md`,buildTopicMarkdown(n))
}
function buildBookMarkdown(n){
 const isNote=n<=10,k=n-10
 const out=[]
 const cleanHtml=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
 if(isNote){
  const start=noteStarts[n-1],end=noteStarts[n]?noteStarts[n]-1:notes.length
  out.push(`# Конспект к рубежке · ${pad(n)} · ${chapterNames[n-1]}`)
  out.push('')
  out.push(stripMdImgs(notes.slice(start-1,end)))
 }else{
  const start=lectureStarts[k-1],end=lectureStarts[k]?lectureStarts[k]-1:manuscript.length
  out.push(`# Лекция ${pad(k)} · ${lectures[k-1][0]}`)
  out.push('')
  out.push(`> ${lectures[k-1][2]}`)
  out.push('')
  out.push(stripMdImgs(manuscript.slice(start-1,end)))
  if(k<=2&&extraNotes[k-1]?.length){
   out.push('')
   out.push(`## Дополнительный конспект · Лекция ${k}`)
   out.push('')
   out.push(demoteHeadings(stripMdImgs(extraNotes[k-1]),1))
  }
  const deckText=slideText[k-1]
  if(deckText?.length){
   out.push('')
   out.push(`## Текст слайдов · Лекция ${k} (${deckText.length} шт.)`)
   out.push('')
   deckText.forEach((s,j)=>{const body=cleanHtml(s);if(body)out.push(`- **Слайд ${j+1}:** ${body}`)})
  }
 }
 return out.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n'
}
function downloadBookMd(n){
 if(n<1||n>bookNames.length)return
 const isNote=n<=10,prefix=isNote?`db-konspekt-${pad(n)}`:`db-lekciya-${pad(n-10)}`
 triggerMdDownload(`${prefix}-${slugifyMd(bookNames[n-1],'material-'+n)}.md`,buildBookMarkdown(n))
}
function downloadAllMd(){
 const out=['# DB Exam · Все материалы курса','','> Полная выгрузка: все 11 тем, вопросы, задачи, конспект к рубежке, 11 лекций и текст слайдов (без картинок).','']
 out.push('# Конспект к рубежке','',stripMdImgs(notes),'')
 out.push('# Сводный конспект лекций','',stripMdImgs(manuscript),'')
 out.push('# Дополнения к лекциям 1–2','',stripMdImgs(extraNotes[0]),'',stripMdImgs(extraNotes[1]),'')
 out.push('# Вопросы, карточки и SQL-задачи по 11 темам','')
 topic.forEach((_,i)=>{
  const n=i+1,t=topic[i]
  out.push(`## Тема ${pad(n)} · ${t.title}`,'',`> ${t.goal}`,'')
  if(briefs[i])out.push(`**Устный ответ (${briefs[i][0]}):** ${briefs[i][2]}`,'')
  t.concepts.forEach(c=>out.push(`- **${c.name}:** ${c.plain} *Строго:* ${c.strict}${c.ex?' *Пример:* '+c.ex:''}`))
  if(t.trap)out.push('',`> **Ловушка (${t.trap[0]}):** ${t.trap[1]}`)
  out.push('')
  t.labs.forEach(k=>{const l=labs[k-1];if(l)out.push(`### Задача ${l.id} · ${l.name}`,l.task,'```sql',l.answer.trim(),'```','')})
 })
 out.push('# Текст слайдов всех презентаций','')
 slideText.forEach((deck,i)=>{
  out.push(`## Лекция ${i+1} · ${lectures[i]?.[0]||''}`,'')
  deck.forEach((s,j)=>{const body=String(s||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();if(body)out.push(`- **Слайд ${j+1}:** ${body}`)})
  out.push('')
 })
 triggerMdDownload('db-exam-all-materials.md',out.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n')
}
function topicView(n){
 let t=topic[n-1],pr=t.project
 const gloss=t.concepts.map((c,i)=>`<details id="c${c.id}" ${i===0||anchor==='c'+c.id?'open':''}><summary>${tag(pad(i+1),'gray')} ${esc(c.name)}</summary><div>${flashPanel(c)}<div class="actions">${toggle('err-card-'+c.id,'В журнале','Добавить в журнал')}</div></div></details>`).join('')
 return lead(t.title,esc(t.goal),'Тема '+pad(n)+' / 11')+`<div class="columns"><div class="stack">
 ${panel('<div id="diagram">'+diagram(n,visualChoice)+'</div>','diagram')}
 ${simDirectory(n)}
 ${n===5?walkDirectory():""}
 ${theoryLinks(n)}
 ${n===2?panel(link("compare","JSONB с нуля · разбор заказа в PostgreSQL","textlink","SquareTerminal")):""}
 ${briefView(n)}
 ${panel(`<div class="split"><h2>Определения</h2>${btn('expand','Раскрыть все','textlink','ListChecks')}</div><div class="gloss" id="terms">${gloss}</div>`)}
 ${panel(`<div id="project${n}" class="eyebrow">Пример из проекта</div><h2>${esc(pr[0])}</h2><p>${esc(pr[1])}</p><p>${esc(pr[2])}</p>${n===1?link('theory/11/a24','Пример из лекции 1','textlink','BookOpen'):n===2?link('compare','Сравнить JSONB и MongoDB','btn primary','Columns3'):''}<div class="mt">${callout('<b>'+esc(t.trap[0])+'</b><p>'+esc(t.trap[1])+'</p>','warn')}</div>`)}
 ${topicQuestions(n)}
 ${panel(`<h2 class="mb">Что могут спросить</h2>${t.questions.map(questionFold).join('')}${oral.filter(q=>q.rubezhka&&q.t===n).length?`<h3 class="mt mb">Вопросы с новой рубежки</h3>${oral.filter(q=>q.rubezhka&&q.t===n).map(questionFold).join('')}`:''}<div class="actions">${link('exam/'+n,'Ответить на время','btn primary','Timer')+link('cards/'+n,'Карточки темы','btn','Layers')}</div>`)}
 ${panel(`<h2>Практика по теме</h2><div class="stats">${t.labs.map(k=>link('lab/'+k,pad(k)+' · '+esc(labs[k-1].name),'textlink','SquareTerminal')).join('')}${courses.filter(c=>c.topics.includes(n)).map(c=>link('courses/'+c.id,'SQLWars · '+c.title,'textlink','BookOpen')).join('')}</div>`)}
 ${panel(`<h2>Проверить по источникам</h2><p class="sm muted">Строки сводного конспекта. Слайды и уточнения по документации указаны отдельно.</p><div class="links">${t.ranges.map(r=>link(chapterUrl(parseInt(r,10)),'Строки '+r.replace('-','–'),'textlink')).join('')}${t.pdf.map(i=>link('theory/'+(10+i),'Лекция '+i,'textlink')).join('')}</div><div class="mt">${linksFor(t.docs)}</div>${n===10||n===11?'<p class="desc">Дополнения тренажёра. '+(n===10?'Первый разбор билета 10 посвящён фактам и выводу. Слайды 5–13 презентации 21 показывают векторный поиск и RAG. Модели Маятина вынесены в отдельный раздел.':'Подпрограммы и триггеры разобраны в лекции 10 Мацнева. Представления в конспекте относятся к соседнему потоку.')+'</p>':''}`)}
 ${panel(`<h3>Объяснение своими словами</h3><textarea data-save="note-${n}" aria-label="Личная заметка" placeholder="Правило, свой пример, исключение…">${esc(get('note-'+n))}</textarea><div class="split">${toggle('topic-'+n)}${link(n<11?'topic/'+(n+1):'exam',n<11?'Дальше '+icon('ArrowRight'):'Пробный экзамен','textlink')}</div>`)}
 </div><div class="stack stick">${panel(`<h3>Все темы</h3>${listing(topic.map(t=>t.short),n,'topic')}`,'compact')}
 ${panel(`<div class="stack">${link('cards/'+n,'Карточки · '+practiceCount(n),'btn primary','BookMarked')+link('exam/'+n,'Проверить себя','btn','GraduationCap')+`<button type="button" class="btn" data-act="export:${n}">${dlIcon}<span>Скачать всё (.md)</span></button>`+toggle('topic-'+n)}</div>`,'compact')}</div></div>`
}
const ordersDoc='{\n  "_id": 11, "clientId": 1, "status": "paid", "total": 900,\n  "meta":{"channel":"app", "tags":["vip","gift"], "delivery":{"days":2}},\n  "lines":[{"sku":"tea","qty":2},{"sku":"cup","qty":1}]\n}'
const activeOrdersDoc=()=>typeof applyDbText==='function'?applyDbText(ordersDoc):ordersDoc
function courseView(n){
 const c=courses.find(x=>x.id===n)||courses[0],cnt=c.lessons.filter(x=>done('lesson-'+x.key)).length
 return lead('Курс SQLWars','38 уроков в шести главах. Здесь — мои задачи по темам курса и ссылки на исходные уроки. Отмечай только то, что можешь объяснить без подсказки.')+
 `<div class="wrap mb">${courses.map((x,j)=>link('courses/'+x.id,(j+1)+' · '+x.title,'chip '+(c===x?'sel':''))).join('')}</div>
 <div class="columns"><div class="stack">
 ${c.id>4?`<div id="simulation">${simulateCourse(c.id,visualChoice)}</div>`:''}
 ${panel(`<div class="split"><h2>${c.title}</h2>${tag(cnt+' / '+c.lessons.length+' проверено','mint')}</div><div class="mt mb">${indicator(cnt,c.lessons.length)}</div>
 ${c.id===6?fold('Пример документа orders',code(activeOrdersDoc()),true):c.id===7?fold('Структура учебного графа',flow([['Lexeme','lemma'],['HAS_FORM','ребро'],['Form','representation']])+code('Lexeme → HAS_SENSE → Sense\\nLexeme → HAS_CATEGORY → Category\\nLexeme → IN_LANGUAGE → Language'.replaceAll('\\n','\n')),true):''}
 ${c.lessons.map((l,i)=>`<details id="lesson${l.key}" ${!i||anchor==='lesson'+l.key?'open':''}><summary>${tag(done('lesson-'+l.key)?'✓':pad(i+1),done('lesson-'+l.key)?'mint':'gray')} ${esc(l.title)}</summary><div><p>${esc(l.prompt)}</p>${code(l.snippet)}${fold('Сверить рассуждение',callout(esc(l.solution),'teal'))}<div class="actions">${toggle('lesson-'+l.key,'Повторено','Проверил себя')}${ext(l.url,'Оригинал')}${c.id<5?link('lab/'+l.editor,'В редактор','textlink','SquareTerminal')+link('lab/'+l.lab,'Задача '+l.lab,'textlink'):''}</div></div></details>`).join('')}`)}
 ${c.id===7?arangoPractice():''}
 ${c.id===4?callout('<b>Обновление PostgreSQL 19</b><p>У LAG, LEAD, FIRST_VALUE, LAST_VALUE и NTH_VALUE появились RESPECT NULLS и IGNORE NULLS. По умолчанию пропуски учитываются. Для ответа на более старой версии уточни поддержку.</p>'+linksFor(['functions-window']),'teal'):''}
 </div><div class="stack">${panel(`<h3>${c.kind}</h3><p class="desc">${c.id>4?'Код предназначен для '+c.kind+'. Здесь можно прогнозировать результат и сверять объяснение. Встроенный исполнитель запускает только SQL.':'Запросы адаптированы к локальной базе магазина. На SQLWars учебная схема другая.'}</p><div class="stats">${ext('https://sqlwars.ru/course','Все главы SQLWars')+ext('https://sqlwars.ru/problems','Каталог задач')}${c.id===7?linksFor(['arango','collect']):c.id===6?linksFor(['mgel','mgagg']):link('lab/1','Открыть редактор','textlink','SquareTerminal')}</div>`)}
 ${callout('Отметки тренажёра независимы от SQLWars. SQLWars может отметить прочитанным открытый на сайте урок. Для оригиналов нужен интернет и вход в аккаунт.')}</div></div>`
}
function compareStores(){
 return lead('PostgreSQL JSONB и MongoDB','Одна задача — найти оплаченные VIP-заказы из приложения. Сравни, где проходят границы данных, индексов и транзакций.')+
 `<div class="stack">
 ${typeof datasetSwitcher==='function'?panel(datasetSwitcher()):''}
 ${panel(`<div class="eyebrow">Проверено 21 декабря 2026</div><h2>MongoDB поддерживается</h2><p>В графике для MongoDB Enterprise Advanced у MongoDB Server 9.0 срок поддержки до 31.10.2031, 8.0 и 8.3 — до 31.10.2029, 7.0 — до 31.08.2027. У ветки 8.2 он истёк 31.07.2026. Сроки зависят от продукта и канала, у Atlas Auto Upgrade свой график. Это не обещание поддержки любого драйвера или Community-сборки.</p>${linksFor(['life','mg9'])}<p>В PostgreSQL тип json появился в 9.2 (2012), jsonb — в 9.4 (2014), JSON_TABLE — в 17 (2024). Примеры тренажёра работают на PostgreSQL 19.0. Отдельная версия сервера на SQLWars может отличаться.</p>${linksFor(['pg92','pg94','pg17','pgver'])}`)}
 <div class="grid">
 ${panel(`<h2>PostgreSQL</h2><p>Внешний ключ, статус и сумма типизированы. В meta лежат переменные сведения о заказе. Позиции вынесены в items.</p>${code("SELECT id, meta->>'channel' AS channel\nFROM orders\nWHERE status='paid'\n  AND meta @> '{\"channel\":\"app\",\"tags\":[\"vip\"]}'\nORDER BY id;")}${tab(['id','channel'],[[11,'app'],[13,'app']])}${code("CREATE INDEX orders_meta_gin ON orders\n USING gin (meta jsonb_path_ops);\nCREATE INDEX orders_channel ON orders\n ((meta->>'channel'));")}<p class="desc">GIN с jsonb_path_ops подходит для @>, @? и @@, оператор ? требует другого класса, например jsonb_ops. B-tree на выражении помогает при равенстве извлечённого текста. На семи строках ожидаем Seq Scan.</p>${link('lab/2','Решить на PostgreSQL','btn primary','Play')}`)}
 ${panel(`<h2>MongoDB</h2><p>Заказ читают вместе с небольшим списком позиций. В коллекции orders храним их внутри BSON-документа.</p>${code(activeOrdersDoc())}${code('db.orders.createIndex({\n  status:1, "meta.channel":1, "meta.tags":1\n})\ndb.orders.find({\n  status:"paid", "meta.channel":"app",\n  "meta.tags":"vip"\n}, {_id:1,"meta.channel":1}).sort({_id:1})')}<p class="desc">Проверка по метке совпадает с элементом массива. Индекс по массиву становится multikey. Проекция сохранит вложенность поля. При таком же наборе заказов ожидай те же id 11 и 13.</p>${link('courses/6','Разобрать конвейер','btn','Layers')}`)}
 </div>
 ${panel(`<h2>Как читать и менять JSONB</h2>${code("SELECT id, meta->'tags' AS tags,\n       meta->>'channel' AS channel,\n       (meta #>> '{delivery,days}')::int AS days,\n       meta ? 'channel' AS present\nFROM orders ORDER BY id;\n\nBEGIN;\nUPDATE orders SET meta=jsonb_set(meta, '{delivery,days}', '1'::jsonb)\nWHERE id=11 RETURNING meta;\nROLLBACK;")}<p>Оператор -> сохраняет JSON, ->> даёт text, #>> проходит по пути, ? проверяет ключ верхнего уровня. jsonb_set требует существующих промежуточных узлов. JSON null, отсутствие ключа и SQL NULL различаются, но ->> может дать одинаковый SQL NULL.</p><div class="wrap">${[15,16,23].map(i=>link('lab/'+i,labs[i-1].name,'btn')).join('')}</div>`)}
 ${panel(`<h2>Как защищать выбор хранилища</h2>${tab(['Критерий','PostgreSQL','MongoDB'],[
 ['Форма','json сохраняет исходный текст. jsonb разбирает, порядок ключей не сохраняет, при повторах оставляет последнее значение.','BSON включает типы дат, ObjectId, Decimal128. Значения проверяет в том числе $jsonSchema.'],
 ['Связи','Ограничения, FK и JOIN удобны для общих справочников и платежей.','Вложение ограниченного агрегата либо ссылки. $lookup присоединяет данные, автоматического FK между коллекциями нет.'],
 ['Обновление','Изменение JSONB создаёт новую версию строки. При независимых частых правках полезно разделение.','Один документ атомарен. Для нескольких есть транзакции на replica set и в шардированном кластере, с дополнительной координацией.'],
 ['Масштаб','Секции и реплики встроены. Распределение записи по узлам требует отдельного проектирования.','Шардирование встроено. Неудачный ключ по-прежнему создаёт перегрузку и запросы ко всем шардам.'],
 ['Ограничения','Проверяй тип JSON-полей, рост значений, стоимость GIN и конфликты одной строки.','Предел BSON-документа 16 MiB. Не храни неограниченную историю массивом. TTL удаляет асинхронно.'],
 ['План','EXPLAIN (ANALYZE, BUFFERS), оценки, loops и heap fetches.','explain("executionStats"), COLLSCAN, IXSCAN, FETCH, nReturned, totalKeysExamined и totalDocsExamined.']
 ])}${callout('<b>Решение для этого магазина</b><p>Начни с PostgreSQL и JSONB для редких атрибутов. Фильтруемое поле с устойчивым смыслом перенеси в колонку или проиндексируй выражение. MongoDB рассматривай, когда большинство операций естественно замкнуто на документе и полезна встроенная маршрутизация по шард-ключу. Сравни p95 чтения и записи, размер индексов и восстановление после сбоя на одинаковых данных.</p>','teal')}<div class="mt">${linksFor(['datatype-json','functions-json','mgdata','mgvalid','mgtx','mgwt','mgshard','mgexplain','mglimit','mgttl'])}</div>`)}
 </div>`
}
