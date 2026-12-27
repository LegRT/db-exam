const currentTheme=()=>document.documentElement?.dataset?.theme==='light'?'light':'dark'
const sunSvg='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>'
const moonSvg='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
const themeBtnInner=()=>currentTheme()==='light'?moonSvg+'<span>Тёмная</span>':sunSvg+'<span>Светлая</span>'
function toggleTheme(){
 const next=currentTheme()==='light'?'dark':'light'
 if(document.documentElement?.dataset)document.documentElement.dataset.theme=next
 const d=$('#theme-dark'),l=$('#theme-light')
 if(d)d.media=next==='dark'?'all':'not all'
 if(l)l.media=next==='light'?'all':'not all'
 try{localStorage.setItem('db-prep-theme',next)}catch{}
 $('#side').innerHTML='';$('#bar').innerHTML=''
 refreshKeep()
}
function method(){
 return lead('Как заниматься','Чередуй воспроизведение по памяти с практикой и возвращайся к сложным вопросам через несколько дней.')+link('plan','Открыть недельный план','btn mb','CalendarDays')+
 `<div class="stack">${panel('<h2>Один учебный цикл</h2>'+flow([['Вспомни','3 минуты'],['Разберись','12 минут'],['Реши','15 минут'],['Объясни','3 минуты'],['Исправь','2 минуты']])+`<p>Закрой текст и запиши всё, что помнишь о понятии. Открой простую формулировку, затем строгую. Нарисуй схему по памяти. Предскажи ответ на новых данных и проверь его запросом или контрпримером.</p><p>Для устного ответа используй четыре шага. Сначала точное определение. Затем механизм, пример и граница применимости. Зафиксируй одну конкретную ошибку, повтори исправленный ответ без подсказки.</p>${callout('Пример. Сначала дай определение суперключа. Затем для R(A,B,C) с A→B и B→C вычисли A⁺. Объясни, почему AB тоже суперключ, и почему AB не кандидат. Наконец, добавь C→A и перечисли кандидаты заново.')}${fold('Контрольный ответ','Изначально A⁺=ABC, из AB можно убрать B. После C→A все три одиночных множества {A}, {B}, {C} — потенциальные ключи.')}`)}
 ${panel(`<h2>Как распределить время</h2><p>Каждый день начни с 10–15 минут воспроизведения вчерашнего материала. Карточку с ошибкой верни через несколько вопросов, затем через день и ещё через три. Для субботних и воскресных тем запланируй дополнительную короткую проверку до экзамена вручную, даже если интервал ещё не истёк.</p><p>Чередуй похожие понятия парами. 3НФ и BCNF, WHERE и HAVING, ROWS и RANGE, MVCC и WAL, GIN и GiST. Каждые 40–50 минут делай перерыв. Если есть лишь час, оставь 10 минут на повтор, 20 на определения и пример, 20 на задачу, 10 на устную проверку. Перенеси углубления в журнал.</p>${tab(['День','Время без пауз','Проверка'],days.map((d,i)=>[shortDays[i]+' '+(21+i)+'.12',fmt(d.mins),d.tasks.at(-1)[1]]))}${examMorning()}`)}
 ${panel('<h2>На чём основан план</h2><p>Исследования учебных приёмов поддерживают самотестирование и распределение попыток во времени. Практическое следствие для подготовки — отвечать до просмотра текста, проверять себя и заново извлекать материал после паузы. Конкретный интервал 1 и 3 дня — удобное расписание под дедлайн.</p>'+linksFor(['study','active','space']))}</div>`
}
function sources(){
 return lead('Карта источников','Конспект к рубежке, 11 текстовых лекций, два дополнения, три разбора тем и 11 презентаций доступны без сети. Ссылки на внешние сайты требуют интернета.')+
 `<div class="stack">${panel(`<h2>Материалы курса</h2><div class="wrap mt">${link('theory/1','Конспект к рубежке','btn primary')+`<button type="button" class="btn" data-act="exportall">${dlIcon}<span>Скачать всё (.md)</span></button>`}</div><p>Репозиторий A1bic, снимок 1be8802. Поиск по Ctrl + K открывает текст и слайды на сайте. Отдельный указатель GitHub ищет слова от трёх символов с 51-й строки сводного конспекта.</p>
 <div class="wrap">${ext(repo,'GitHub')+ext(repo+'/blob/'+commit+'/all_lectures.md','Сводный конспект')+ext('https://sqlwars.ru/course','SQLWars · 38 уроков')+ext('https://sqlwars.ru/problems','Каталог задач')}</div>
 <p class="desc">Ссылки на оригиналы требуют сети. Для фотографий использовалось распознавание текста, отдельные надписи могут быть нечитаемы. Цитаты из конспекта отделены от пояснений и тренировочных вопросов. В исходных записях есть опечатки и упрощения. Уточнения приведены ниже.</p>
 ${lectures.map(([title,ts,desc],i)=>`<div class="source" id="lecture${i+1}"><b>${pad(i+1)} · ${esc(title)}</b><p class="desc">${esc(desc)}</p><div class="wrap">${link('theory/'+(i+11),'Читать и смотреть','textlink','BookOpen')+`<button type="button" class="textlink" data-act="exportbook:${i+11}">${dlIcon}<span>.md</span></button>`+ext(ghPdf(i+1),'PDF')}${ext(ghLines(lectureStarts[i]),'Конспект')}${i<2?ext(repo+'/blob/'+commit+'/'+A.refs[i+1].split('/')[0]+'/'+encodeURIComponent(['L1 - Что такое данные ?.md','L2 - Абстрагирование данных, виды СУБД.md'][i]),'Дополнение'):''}${ids(ts).map(n=>link('topic/'+n,'Тема '+n,'tag gray')).join('')}</div></div>`).join('')}`)}
 ${panel('<h2>Разборы тем</h2>'+supplements.map(s=>'<div class="source">'+link('theory/'+s.book,esc(s.title),'textlink','BookOpen')+'<p class="desc">'+esc(s.intro)+'</p></div>').join(''))}
 ${panel(`<h2>Уточнения к сводному конспекту GitHub</h2>${tab(['Строки','Точная формулировка'],[
 ['378–414','Уникальны имена атрибутов. Селективность предиката — доля, кардинальность результата — число строк.'],
 ['424–469','Внешний ключ может ссылаться на подходящий альтернативный ключ. У integer диапазон от −2³¹ до 2³¹−1. decimal — точный тип.'],
 ['522–533','Проекция удаляет дубликаты, в SQL нужен DISTINCT. Знак пересечения — ∩.'],
 ['647–785','Для 2НФ учитываются все кандидаты. В BCNF определитель нетривиальной зависимости — суперключ. 4НФ допускает многозначную зависимость с определителем-суперключом.'],
 ['826–835','Индекс поддерживается инкрементально. Возможны локальное расщепление, HOT, отложенная очистка.'],
 ['918–975','В PostgreSQL RR устраняет фантомы, но оставляет write skew. WAL не обязан хранить две полные страницы для каждой операции.'],
 ['1087–1092','Наследование зависит от параметров членства. Специальные атрибуты роли автоматически не наследуются.'],
 ['1224–1244','CTE может встраиваться. Только EXPLAIN ANALYZE исполняет запрос для измерения времени узлов.'],
 ['1450–1469','Схема public отличается от псевдороли PUBLIC. Для новой базы с PG 15 нет общего CREATE на public по умолчанию.'],
 ['1540–1582','Возможна перегрузка функций и процедур. Через OUT/INOUT процедура возвращает данные.'],
 ['1643–1716','По строкам делят горизонтально. CAP при разделении требует выбора гарантии для операций, а не ярлыка на весь продукт.']
 ])}`)}
 ${panel('<h2 class="mb">Документация и исследования</h2>'+linksFor([...new Set([...Object.keys(docs),...topic.flatMap(t=>t.docs)])])+'<div class="mt">'+fold('Лицензии компонентов','<pre class="license">'+esc(A.license)+'</pre>')+'</div>')}</div>`
}
function errors(){
 const problems=mistakes()
 function makeRow([k]){
 const [,kind,num]=k.split('-'),n=+num
 let it=kind==='card'?cards[n]:kind==='oral'?oral[n]:labs[n-1]
 if(!it)return ''
 const title=kind==='card'?it.name:kind==='oral'?it.q:it.name
 const href=kind==='lab'?'lab/'+n:kind==='oral'?bankLink(it):'topic/'+it.t+'/c'+n
 return `<div class="source"><b>${esc(title)}</b>${kind==='oral'&&get('answer-'+n)?'<p>'+esc(get('answer-'+n))+'</p>':''}<div class="wrap">${link(href,'Повторить','textlink','RotateCcw')}${link('topic/'+it.t,'Тема '+it.t,'textlink')}${btn('remove:'+k,'Разобрал','chip','Check')}</div></div>`
 }
 return lead('Журнал ошибок','Сюда попадают трудные карточки, незачтённые SQL-запросы и устные ответы ниже двух баллов. Пройди их ещё раз без подсказки.')+`<div class="columns"><div class="stack">${panel(`<h2 class="mb">Повторить · ${problems.length}</h2>${problems.map(makeRow).join('')||(isLight()?callout('Пока нет отмеченных ошибок. Начни с входной проверки или пробного экзамена.','teal'):`<div class="empty-state">${mascot('1625','chick-md','')}<p>Пока нет отмеченных ошибок. Начни с входной проверки или пробного экзамена.</p></div>`)}<div class="actions">${link('exam','Пробный экзамен','btn primary')+link('cards','Карточки')}</div>`)}
 ${panel('<h2 class="mb">Мои записи</h2>'+[...days.map((d,i)=>['daynote-'+(i+1),'День '+(i+1)]),...topic.map(t=>['note-'+t.id,t.short])].filter(([k])=>get(k)).map(([k,t])=>fold(t,'<textarea data-save="'+k+'">'+esc(get(k))+'</textarea>')).join('')+'<textarea data-save="note-global" placeholder="Что я ответил? Где ошибся? Как проверить завтра?">'+esc(get('note-global'))+'</textarea>')}</div>
 ${panel('<h3>Последний полный круг</h3><h2 class="mt">'+esc(get('exam-0','Ещё не пройден'))+'</h2><p class="desc">Цель — не меньше 18 из 22 без нулевых ответов. Чтобы закрыть пробел, дай строгую формулировку и новый пример.</p>')}</div>`
}
const normalize=s=>s.toLowerCase().replaceAll('ё','е').trim()
function findItems(term){
 const q=normalize(term),match=s=>normalize(s).includes(q)
 if(!q){$('#hits').innerHTML='';return}
 const result=[],seen=new Set()
 const put=(url,c,t)=>{
  if(seen.has(url))return
  seen.add(url)
  result.push(link(url,'<small>'+esc(c)+'</small>'+esc(t),'hit'))
 }
 if(q&&match('Практикум SQL Lab SQLWars'))put('practicum','SQL Lab','Практикум по всем темам')
 guideSearch(q,match,put)
 for(const t of topic)if(match(t.title+' '+t.alias+' '+t.goal))put('topic/'+t.id,'Тема '+t.id,t.title)
 briefs.forEach((v,i)=>{if(match(v.join(' ')))put('topic/'+(i+1),'Опорный ответ',v[0])})
 for(const t of topic)if(match(t.project.join(' '))||match(t.trap.join(' ')))put('topic/'+t.id+'/project'+t.id,'Пример',t.project[0])
 for(const x of cards)if(match(x.name+' '+x.alias)){
  const card=cards[cardAliases.get(x.id)??x.id]
  put('topic/'+card.t+'/c'+card.id,'Понятие',card.name)
 }
 for(const x of labs)if(!x.from&&match(x.name+' '+x.task+' '+x.answer))put('lab/'+x.id,'SQL '+x.id,x.name)
 for(const c of courses)for(const l of c.lessons)if(match(l.title+' '+l.prompt+' '+l.snippet+' '+l.solution))put('courses/'+c.id+'/lesson'+l.key,c.title,l.title)
 for(const x of cards)if(!x.sourceOnly&&!match(x.name)&&match(x.plain+' '+x.strict+' '+x.ex))put('topic/'+x.t+'/c'+x.id,'Тема '+x.t,x.name)

 if(q)searchTheory(q,put)
 let origin=''
 if(q.length>=3){
  const words=q.match(/[а-яa-z0-9_]{3,}/g)||[]
  const all=words.map(w=>new Set(Object.entries(A.inv).filter(([key])=>key.includes(w)).flatMap(([,ll])=>ll)))
  const ns=[...(all[0]||[])].filter(n=>all.every(set=>set.has(n))).sort((a,b)=>a-b)
  if(ns.length)origin='<div class="mt mb"><b>Строки сводного конспекта · '+ns.length+'</b><p class="desc">Откроются на GitHub. Поиск подстрок в словах одной строки.</p><div class="wrap">'+ns.map(n=>ext(ghLines(n),'L'+n,'chip')).join('')+'</div></div>'
 }
 $('#hits').innerHTML=result.join('')+origin||(q?'<p>Совпадений нет. Попробуй часть слова или аббревиатуру.</p>':'')
}
function searchModal(){
 const el=$('#modal');el.innerHTML=`<div class="split mb"><h2>Поиск по материалам</h2>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div><input id="find" type="search" placeholder="Например, аномалия, jsonb, GIN, RANK…" value="${esc(cacheSearch)}" autocomplete="off"><div class="hits mt" id="hits"></div>`
 el.showModal();$('#find').focus();$('#find').select();findItems(cacheSearch)
}
const routeViews={home:startPage,practicum:practicumPage,algorithms:algorithmCatalog,plan:home,bank,glossary,topics:topicsView,topic:topicView,courses:courseView,compare,lab:labPanel,exam:examView,cards:cardView,method,errors,sources,theory:theoryView}
function render(keep=false){
 clearInterval(examTick)
 const p=location.hash.slice(1).split('/')
 route=Object.hasOwn(routeViews,p[0])?p[0]:'home'
 const max={theory:bookNames.length,plan:7,topic:11,courses:7,bank:11,lab:labs.length,cards:11,exam:11}[route]||0
 id=+p[1]>0&&+p[1]<=max&&Number.isInteger(+p[1])?+p[1]:route==='plan'?today():route==='cards'||route==='exam'||route==='bank'?0:1
 anchor=/^(?:(?:c|lesson|lecture|project|word|json|guide|q|n|g|s|a)[0-9-]+|sim[a-z]+-\d+|stores)$/.test(p[2])?p[2]:''
 const example=route==='topic'&&anchor.match(/^(c\d+)-(\d+)$/)
 walkKind=example?Number(example[2]):0
 if(example)anchor=example[1]
 if(route==='topic'&&anchor.startsWith('c')&&cardAliases.has(+anchor.slice(1)))anchor='c'+cardAliases.get(+anchor.slice(1))
 if(!keep)visualChoice=0
 sqlOutput=''
 $('#root').classList?.toggle?.('no-enter',!!keep)
 $('#side').classList.remove('open')
 const paint=()=>{
  shell();$('#root').innerHTML=routeViews[route](id);if(route==='lab')startDb()
  if(!keep)window.scrollTo(0,0)
  if(typeof applyBionic==='function'&&bionicOn)applyBionic()
  if(typeof setTimeout==='function')setTimeout(updateReadBar,20)
  if(anchor&&!keep){
   const target=document.getElementById(route==='theory'&&anchor.startsWith('s')?'deck':anchor)
   if((route==='theory'&&!anchor.startsWith('s'))||route==='glossary')target?.classList.add('located')
   target?.scrollIntoView({block:'start'})
  }
 }
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!keep&&!reduced&&$('#root').innerHTML&&typeof document.startViewTransition==='function')document.startViewTransition(paint)
 else paint()
}
const pulseSwap=el=>{if(el?.classList?.remove){el.classList.remove('swapping');void el.offsetWidth;el.classList.add('swapping')}}
function sparkBurst(el){
 if(!el||typeof document.createElement!=='function'||typeof el.getBoundingClientRect!=='function')return
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2
 const colors=['#FF2EF1','#FFFFFF','#F5A6F0','#FFD43B','#34D399']
 for(let i=0;i<14;i++){
  const s=document.createElement('i'),ang=(Math.PI*2*i)/14+(Math.random()-.5)*.35,dist=26+Math.random()*34
  s.className='spark'
  s.style.left=cx+'px';s.style.top=cy+'px'
  s.style.background=colors[i%colors.length]
  s.style.setProperty('--dx',(Math.cos(ang)*dist).toFixed(1)+'px')
  s.style.setProperty('--dy',(Math.sin(ang)*dist-8).toFixed(1)+'px')
  document.body?.appendChild?.(s)
  setTimeout(()=>s.remove?.(),620)
 }
}
const cheerPool=['Закрыто, Друн!','+1 в копилку','Красиво, двигаемся дальше','Минус одна задача']
function updateReadBar(){
 if(typeof document.getElementById!=='function'||isLight())return
 let bar=document.getElementById('readBar')
 if(!bar&&document.body?.appendChild){
  bar=document.createElement('div');bar.id='readBar';bar.innerHTML='<b></b>';document.body.appendChild(bar)
 }
 const fill=bar?.firstElementChild
 if(!fill)return
 const doc=document.documentElement
 const max=(doc?.scrollHeight||0)-(window.innerHeight||0)
 fill.style.width=max>80?Math.min(100,Math.max(0,(window.scrollY||0)/max*100))+'%':'0%'
}
function refreshKeep(){
 const open=$$('details[open]').map(x=>$$('details').indexOf(x)),pos=window.scrollY
 render(true);$$('details').forEach((el,i)=>el.open=open.includes(i));window.scrollTo(0,pos)
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='wordFilter')$('#words').innerHTML=glossaryResults(el.value)
 if(el.id==='find'){cacheSearch=el.value;findItems(cacheSearch)}
 if(el.id==='editor')set('sql-'+id,el.value)
 if(el.dataset.save)set(el.dataset.save,el.value)
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='backup')restore(el.files[0])
 if(el.id==='slidepick'){showSlide(+el.value);pulseSwap($('#deck img')?.parentElement)}
 if(el.id==='bookpick')location.hash='theory/'+el.value
 if(el.id==='labpick')location.hash='lab/'+el.value
 if(el.id==='practicepick')location.hash=route+'/'+el.value
})
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('#modal').open)searchModal()}
 if(e.ctrlKey&&e.key==='Enter'&&route==='lab'&&!$('#modal').open){e.preventDefault();query('run')}
 if(e.key==='Escape')$('#side').classList.remove('open')
 if(route==='cards'&&!$('#modal').open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&drill?.queue?.length){
  const tag=e.target?.tagName
  if(tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'){
   if(e.code==='Space'&&!drill.shown){e.preventDefault();drill.shown=true;$('#round').innerHTML=playCards();pulseSwap($('#round'))}
   else if(drill.shown&&(e.key==='1'||e.key==='2'||e.key==='3')){e.preventDefault();rateCard([0,1,3][+e.key-1]);pulseSwap($('#round'))}
  }
 }
 if(route==='theory'&&!$('#modal').open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&$('#deck')){
  const tag=e.target?.tagName
  if(tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'){
   const pick=$('#slidepick'),cur=pick?+pick.value:1,max=A.slides[id-11]?.length||1
   if(e.key==='ArrowLeft'&&cur>1){e.preventDefault();showSlide(cur-1);pulseSwap($('#deck img, #deck .clean-slide')?.parentElement)}
   else if(e.key==='ArrowRight'&&cur<max){e.preventDefault();showSlide(cur+1);pulseSwap($('#deck img, #deck .clean-slide')?.parentElement)}
   else if(e.key?.toLowerCase()==='v'){e.preventDefault();const ord=['photo','clean','styled'];setSlideMode(ord[(ord.indexOf(slideMode)+1)%ord.length],cur)}
  }
 }
})
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),b=e.target.closest('[data-act]')
 if(a){if(b?.dataset.act==='flappy'){e.preventDefault();openFlappy();return}$('#side').classList.remove('open');$('#modal').close();if(a.hash===location.hash&&a.getAttribute('href').startsWith('#')){e.preventDefault();render()}return}
 if(!e.target.closest('#side')&&$('#side').classList.contains('open')){$('#side').classList.remove('open');return}
 if(!b)return
 const [action,param]=b.dataset.act.split(':')
 switch(action){
 case 'lab-example':showLabExample(param);break
 case 'lab-zoom':zoomLabExample(param);break
 case 'catparty':startCatParty();break
 case 'theme':toggleTheme();break
 case 'export':if(param)downloadTopicMd(+param);else backup();break
 case 'exportbook':downloadBookMd(+param);break
 case 'exportall':downloadAllMd();break
 case 'confset':{e.stopPropagation();const [,tid,val]=b.dataset.act.split(':');setConf(+tid,val);break}
 case 'conffilter':confFilter=param||'all';render();break
 case 'focus':openFocusPanel();break
 case 'cheat':openCheat();break
 case 'sprint':if(param==='start')startSprint();else if(param==='next'){sprintState.i++;sprintState.answered=false;renderSprint()}else answerSprint(param==='true');break
 case 'match':openMatch();break
 case 'obj':handleObjAction(b.dataset.act);break
 case 'mill':{
  const parts=b.dataset.act.split(':'),sub=parts[1]
  if(sub==='start')openMillionaire()
  else if(sub==='sel')millSelect(+parts[2])
  else if(sub==='lock')millLock()
  else if(sub==='next')millNext()
  else if(sub==='take')millTake()
  else if(sub==='life')millLife(parts[2])
  else if(sub==='mute'){millMute=!millMute;renderMillionaire()}
  break
 }
 case 'detective':{
  const sub=b.dataset.act.split(':')[1]
  if(sub==='start')openDetective()
  else if(sub==='try')loadDetectiveSql()
  else if(sub==='next'){detState.i++;detState.picked=null;renderDetective()}
  else if(sub==='pick'){
   const val=b.dataset.act.split(':').slice(2).join(':')
   detState.picked=val
   if(val===detAnswer(detectiveCases[detState.i])){detState.solved++;if(typeof sparkBurst==='function')sparkBurst(b)}
   renderDetective()
  }
  break
 }
 case 'flappy':openFlappy();break
 case 'slide':showSlide(+param);pulseSwap($('#deck img, #deck .clean-slide')?.parentElement);break
 case 'slidemode':{const [,m,p]=b.dataset.act.split(':');setSlideMode(m,+p);break}
 case 'zoom':zoomSlide();break
 case 'menu':$('#side').classList.toggle('open');break
 case 'search':searchModal();break
 case 'close':$('#modal').close();break
 case 'task':case 'toggle':{
  const prevPer=action==='task'&&route==='plan'?parseInt($('.neon-pct')?.textContent,10):NaN
  const prevBar=action==='task'&&route==='plan'?$('.neon-stat-panel .meter b')?.style.width:''
  const wasDone=action==='task'?done(param):true
  set(param,!done(param));refreshKeep()
  if(action==='task'&&!wasDone&&!isLight()){
   sparkBurst($('[data-act="'+b.dataset.act+'"]'))
   if(typeof toast==='function')toast(cheerPool[numDone(allSteps)%cheerPool.length])
  }
  if(action==='task'&&route==='plan'&&!Number.isNaN(prevPer)){
   const pctEl=$('.neon-pct'),barEl=$('.neon-stat-panel .meter b')
   const nextPer=parseInt(pctEl?.textContent,10)
   const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
   if(pctEl&&!Number.isNaN(nextPer)&&nextPer!==prevPer&&!reduced&&typeof requestAnimationFrame==='function'){
    const start=performance.now(),dur=440
    pctEl.classList.remove('bump');void pctEl.offsetWidth;pctEl.classList.add('bump')
    if(nextPer>prevPer)$('[data-act="'+b.dataset.act+'"]')?.classList.add('pop')
    if(barEl&&prevBar){barEl.style.transition='none';barEl.style.width=prevBar;void barEl.offsetWidth;barEl.style.transition='width .44s cubic-bezier(.22,1,.36,1)';barEl.style.width=(numDone(allSteps)/allSteps.length*100)+'%'}
    const tick=now=>{
     const t=Math.min(1,(now-start)/dur),e=1-Math.pow(1-t,3)
     const cur=Math.round(prevPer+(nextPer-prevPer)*e)
     pctEl.textContent=cur+'%'
     if(t<1)requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
   }
  }
  break
 }
 case 'remove':set(param,false);refreshKeep();break
 case 'expand':{let open=$$('#terms > details').some(d=>!d.open);$$('#terms > details').forEach(d=>d.open=open);b.innerHTML=icon('ListChecks')+(open?'Свернуть все':'Раскрыть все');break}
 case 'simulate':visualChoice=+param;$('#simulation').innerHTML=simulateCourse(id,visualChoice);pulseSwap($('#simulation'));break
 case 'diagram':visualChoice=+param;$('#diagram').innerHTML=diagram(id,visualChoice);pulseSwap($('#diagram'));break
 case 'dataset':setDbTheme(param);break
 case 'import':$('#backup').value='';$('#backup').click();break
 case 'peek':case 'run':case 'verify':case 'rollback':query(action,param);break
 case 'resetdb':stopDb();sqlOutput='';startDb();break
 case 'clearcode':case 'putanswer':{
 const l=labs[id-1],s=action==='putanswer'||l.demo?labAnswer(l):'';$('#editor').value=s;set('sql-'+id,s);$('#editor').focus();break}
 case 'flip':drill.shown=true;$('#round').innerHTML=playCards();pulseSwap($('#round'));break
 case 'skip':drill.queue.push(drill.queue.shift());$('#round').innerHTML=playCards();pulseSwap($('#round'));break
 case 'againcards':newDrill(id);$('#round').innerHTML=playCards();pulseSwap($('#round'));break
 case 'grade':rateCard(+param);pulseSwap($('#round'));break
 case 'path':$('#jsonpath').innerHTML=pathExplorer(+param);pulseSwap($('#jsonpath'));break
 case 'single':prepTicket('full',oral[+param]);pulseSwap($('#round'));break
 case 'ticket':prepTicket(param);pulseSwap($('#round'));break
 case 'chooseexam':$('#round').innerHTML=examSetup(id);pulseSwap($('#round'));break
 case 'startexam':exam.phase=1;startTimer(120);redrawExam();pulseSwap($('#round'));break
 case 'advance':exam.written=$('#draft').value;exam.phase++;if(exam.phase===2)startTimer(60);else{clearInterval(examTick);exam.deadline=0}redrawExam();pulseSwap($('#round'));break
 case 'examgrade':rateExam(+param);pulseSwap($('#round'));break
 }
})
window.addEventListener('hashchange',()=>render())
window.addEventListener('scroll',updateReadBar,{passive:true})
window.addEventListener('resize',updateReadBar,{passive:true})
render()
updateReadBar()
