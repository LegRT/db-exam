function method(){
 return lead('Как заниматься за неделю','Воспроизведение по памяти и распределённые повторы — основа плана. Время блоков и пороги ниже выбраны для этой недели. Они не гарантируют конкретную оценку.')+
 `<div class="stack">${panel('<h2>Один учебный цикл</h2>'+flow([['Вспомни','3 минуты'],['Разберись','12 минут'],['Реши','15 минут'],['Объясни','3 минуты'],['Исправь','2 минуты']])+`<p>Закрой текст и запиши всё, что помнишь о понятии. Открой простую формулировку, затем строгую. Нарисуй схему по памяти. Предскажи ответ на новых данных и проверь его запросом или контрпримером.</p><p>Для устного ответа используй четыре шага. Сначала точное определение. Затем механизм, пример и граница применимости. Зафиксируй одну конкретную ошибку, повтори исправленный ответ без подсказки.</p>${callout('Пример. Сначала дай определение суперключа. Затем для R(A,B,C) с A→B и B→C вычисли A⁺. Объясни, почему AB тоже суперключ, и почему AB не кандидат. Наконец, добавь C→A и перечисли кандидаты заново.')}${fold('Контрольный ответ','Изначально A⁺=ABC, из AB можно убрать B. После C→A все три одиночных множества {A}, {B}, {C} — потенциальные ключи.')}`)}
 ${panel(`<h2>Как распределить время</h2><p>Каждый день начни с 10–15 минут воспроизведения вчерашнего материала. Карточку с ошибкой верни через несколько вопросов, затем через день и ещё через три. Для субботних и воскресных тем запланируй дополнительную короткую проверку до экзамена вручную, даже если интервал ещё не истёк.</p><p>Чередуй похожие понятия парами. 3НФ и BCNF, WHERE и HAVING, ROWS и RANGE, MVCC и WAL, GIN и GiST. Каждые 40–50 минут делай перерыв. Если есть лишь час, оставь 10 минут на повтор, 20 на определения и пример, 20 на задачу, 10 на устную проверку. Перенеси углубления в журнал.</p>${tab(['День','Время без пауз','Проверка'],days.map((d,i)=>[shortDays[i]+' '+(21+i)+'.12',fmt(d.mins),d.tasks.at(-1)[1]]))}${examMorning()}`)}
 ${panel('<h2>На чём основан план</h2><p>Исследования учебных приёмов поддерживают самотестирование и распределение попыток во времени. Практическое следствие для подготовки — отвечать до просмотра текста, проверять себя и заново извлекать материал после паузы. Конкретный интервал 1 и 3 дня — удобное расписание под дедлайн.</p>'+linksFor(['study','active','space']))}</div>`
}
function sources(){
 return lead('Карта источников','Конспект к рубежке, 11 текстовых лекций, два дополнения и 11 презентаций доступны без сети. Ссылки на внешние сайты требуют интернета.')+
 `<div class="stack">${panel(`<h2>Материалы курса</h2><div class="wrap mt">${link('theory/1','Конспект к рубежке','btn primary')+link('theory/11','Все лекции')}</div><p>Репозиторий A1bic, снимок 1be8802. Поиск по Ctrl + K открывает текст и слайды на сайте. Отдельный указатель GitHub ищет слова от трёх символов с 51-й строки сводного конспекта.</p>
 <div class="wrap">${ext(repo,'GitHub')+ext(repo+'/blob/'+commit+'/all_lectures.md','Сводный конспект')+ext('https://sqlwars.ru/course','SQLWars · 38 уроков')+ext('https://sqlwars.ru/problems','Каталог задач')}</div>
 <p class="desc">Ссылки на оригиналы требуют сети. Для фотографий использовалось распознавание текста, отдельные надписи могут быть нечитаемы. Цитаты из конспекта отделены от пояснений и тренировочных вопросов. В исходных записях есть опечатки и упрощения. Уточнения приведены ниже.</p>
 ${lectures.map(([title,ts,desc],i)=>`<div class="source" id="lecture${i+1}"><b>${pad(i+1)} · ${esc(title)}</b><p class="desc">${esc(desc)}</p><div class="wrap">${link('theory/'+(i+11),'Читать и смотреть','textlink','BookOpen')+ext(ghPdf(i+1),'PDF')}${ext(ghLines(lectureStarts[i]),'Конспект')}${i<2?ext(repo+'/blob/'+commit+'/'+A.refs[i+1].split('/')[0]+'/'+encodeURIComponent(['L1 - Что такое данные ?.md','L2 - Абстрагирование данных, виды СУБД.md'][i]),'Дополнение'):''}${ids(ts).map(n=>link('topic/'+n,'Тема '+n,'tag gray')).join('')}</div></div>`).join('')}`)}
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
function transfer(){
 return lead('Занимайся на двух устройствах','Весь тренажёр и учебная база находятся в index.html. Запускать сервер дома или открывать порты не требуется.')+
 `<div class="stack">${panel(`<h2>Перенести файл и прогресс</h2>${flow([['На ПК','Экспорт JSON'],['Передача','HTML + JSON'],['На ноутбуке','Импорт JSON']])}
 <p>Открой копию index.html в актуальном Chrome или Edge на ноутбуке. Подойдут флешка, личное облако или приватный Git-репозиторий. Из GitHub скачай сам файл или архив и распакуй. Просмотр кода на GitHub не запускает тренажёр.</p>
 <div class="actions">${btn('export','Сохранить прогресс','btn primary','Download')}${btn('import','Загрузить прогресс','btn','Upload')}<input hidden type="file" id="backup" accept="application/json,.json"></div>
 <p class="desc">Записей на устройстве — ${Object.keys(data).length}. JSON включает учебные отметки, карточки, последние оценки, сохранённый SQL и заметки. Само содержимое временной БД и незавершённый устный круг не переносятся.</p>${callout('На втором устройстве импортируй самый свежий JSON. Для возврата экспортируй его заново. При импорте каждая запись сравнивается по времени изменения, более свежая побеждает. Это ручной обмен. Перед объединением сохрани резервную копию на обоих устройствах.','teal')}`)}
 ${panel(`<h2>Если хочешь использовать Git</h2><p>В пустой приватный репозиторий достаточно добавить index.html. Для новой папки с одним index.html используй команды ниже. Вместо &lt;URL&gt; целиком подставь адрес своего пустого приватного репозитория.</p>${code('git init -b main\\ngit add index.html\\ngit commit -m "Тренажёр БД"\\ngit remote add origin <URL>\\ngit push -u origin HEAD:main'.replaceAll('\\n','\n'))}
 <p>На ноутбуке впервые используй git clone, затем git pull --ff-only в папке копии. Если репозиторий уже существует, сначала проверь git status и git remote -v. Личные файлы прогресса не добавляй в Git.</p>${callout('В приватном режиме браузера или при перемещении HTML локальные данные могут стать недоступны. Регулярно экспортируй прогресс. Для сайтов-источников понадобятся сеть и отдельный вход.','warn')}`)}</div>`
}
function errors(){
 const problems=mistakes()
 function makeRow([k]){
 const [,kind,num]=k.split('-'),n=+num
 let it=kind==='card'?cards[n]:kind==='oral'?oral[n]:labs[n-1]
 if(!it)return ''
 const title=kind==='card'?it.name:kind==='oral'?it.q:it.name
 const href=kind==='lab'?'lab/'+n:kind==='oral'?'exam/'+it.t:'topic/'+it.t+'/c'+n
 return `<div class="source"><b>${esc(title)}</b>${kind==='oral'&&get('answer-'+n)?'<p>'+esc(get('answer-'+n))+'</p>':''}<div class="wrap">${link(href,'Повторить','textlink','RotateCcw')}${link('topic/'+it.t,'Тема '+it.t,'textlink')}${btn('remove:'+k,'Разобрал','chip','Check')}</div></div>`
 }
 return lead('Журнал ошибок','Сюда попадают трудные карточки, незачтённые SQL-запросы и устные ответы ниже двух баллов. Пройди их ещё раз без подсказки.')+`<div class="columns"><div class="stack">${panel(`<h2 class="mb">Повторить · ${problems.length}</h2>${problems.map(makeRow).join('')||callout('Пока нет отмеченных ошибок. Начни с входной проверки или пробного экзамена.','teal')}<div class="actions">${link('exam','Пробный экзамен','btn primary')+link('cards','Карточки')}</div>`)}
 ${panel('<h2 class="mb">Мои записи</h2>'+[...days.map((d,i)=>['daynote-'+(i+1),'День '+(i+1)]),...topic.map(t=>['note-'+t.id,t.short])].filter(([k])=>get(k)).map(([k,t])=>fold(t,'<textarea data-save="'+k+'">'+esc(get(k))+'</textarea>')).join('')+'<textarea data-save="note-global" placeholder="Что я ответил? Где ошибся? Как проверить завтра?">'+esc(get('note-global'))+'</textarea>')}</div>
 ${panel('<h3>Последний полный круг</h3><h2 class="mt">'+esc(get('exam-0','Ещё не пройден'))+'</h2><p class="desc">Цель — не меньше 18 из 22 без нулевых ответов. Чтобы закрыть пробел, дай строгую формулировку и новый пример.</p>')}</div>`
}
const normalize=s=>s.toLowerCase().replaceAll('ё','е').trim()
function findItems(term){
 const q=normalize(term),match=s=>normalize(s).includes(q)
 let result=[]
 const put=(url,c,t)=>result.push(link(url,'<small>'+esc(c)+'</small>'+esc(t),'hit'))
 for(const t of topic)if(match(t.title+' '+t.goal))put('topic/'+t.id,'Тема '+t.id,t.title)
 briefs.forEach((v,i)=>{if(match(v.join(' ')))put('topic/'+(i+1),'Опорный ответ',v[0])})
 for(const t of topic)if(match(t.project.join(' '))||match(t.trap.join(' ')))put('topic/'+t.id+'/project'+t.id,'Пример',t.project[0])
 for(const x of cards)if(match(x.name))put('topic/'+x.t+'/c'+x.id,'Понятие',x.name)
 for(const x of labs)if(!x.from&&match(x.name+' '+x.task+' '+x.answer))put('lab/'+x.id,'SQL '+x.id,x.name)
 for(const c of courses)for(const l of c.lessons)if(match(l.title+' '+l.prompt+' '+l.snippet+' '+l.solution))put('courses/'+c.id+'/lesson'+l.key,c.title,l.title)
 for(const x of cards)if(!x.sourceOnly&&!match(x.name)&&match(x.plain+' '+x.strict+' '+x.ex))put('topic/'+x.t+'/c'+x.id,'Тема '+x.t,x.name)
 for(const x of oral)if(match(Object.values(x).join(' ')))put('topic/'+x.t,'Устно',x.q)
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
const routeViews={plan:home,topics:topicsView,topic:topicView,courses:courseView,compare,lab:labPanel,exam:examView,cards:cardView,method,transfer,errors,sources,theory:theoryView}
function render(keep=false){
 clearInterval(examTick)
 const p=location.hash.slice(1).split('/')
 route=Object.hasOwn(routeViews,p[0])?p[0]:'plan'
 const max={theory:bookNames.length,plan:7,topic:11,courses:7,lab:labs.length,cards:11,exam:11}[route]||0
 id=+p[1]>0&&+p[1]<=max&&Number.isInteger(+p[1])?+p[1]:route==='plan'?today():route==='cards'||route==='exam'?0:1
 anchor=/^(c|lesson|lecture|project|n|g|s|a)[0-9-]+$/.test(p[2])?p[2]:''
 if(!keep)visualChoice=0
 sqlOutput=''
 $('#side').classList.remove('open')
 shell();$('#root').innerHTML=routeViews[route](id);if(route==='lab')startDb()
 if(!keep)window.scrollTo(0,0)
 if(anchor&&!keep){
  const target=document.getElementById(route==='theory'&&anchor.startsWith('s')?'deck':anchor)
  if(route==='theory'&&!anchor.startsWith('s'))target?.classList.add('located')
  target?.scrollIntoView({block:'start'})
 }
}
function refreshKeep(){
 const open=$$('details[open]').map(x=>$$('details').indexOf(x)),pos=window.scrollY
 render(true);$$('details').forEach((el,i)=>el.open=open.includes(i));window.scrollTo(0,pos)
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='find'){cacheSearch=el.value;findItems(cacheSearch)}
 if(el.id==='editor')set('sql-'+id,el.value)
 if(el.dataset.save)set(el.dataset.save,el.value)
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='backup')restore(el.files[0])
 if(el.id==='slidepick')showSlide(+el.value)
 if(el.id==='bookpick')location.hash='theory/'+el.value
 if(el.id==='labpick')location.hash='lab/'+el.value
 if(el.id==='practicepick')location.hash=route+'/'+el.value
})
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('#modal').open)searchModal()}
 if(e.ctrlKey&&e.key==='Enter'&&route==='lab'&&!$('#modal').open){e.preventDefault();query('run')}
 if(e.key==='Escape')$('#side').classList.remove('open')
})
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),b=e.target.closest('[data-act]')
 if(a){$('#side').classList.remove('open');$('#modal').close();if(a.hash===location.hash&&a.getAttribute('href').startsWith('#')){e.preventDefault();render()}return}
 if(!e.target.closest('#side')&&$('#side').classList.contains('open')){$('#side').classList.remove('open');return}
 if(!b)return
 const [action,param]=b.dataset.act.split(':')
 switch(action){
 case 'slide':showSlide(+param);break
 case 'zoom':zoomSlide();break
 case 'menu':$('#side').classList.toggle('open');break
 case 'search':searchModal();break
 case 'close':$('#modal').close();break
 case 'task':case 'toggle':set(param,!done(param));refreshKeep();break
 case 'remove':set(param,false);refreshKeep();break
 case 'expand':{let open=$$('#terms > details').some(d=>!d.open);$$('#terms > details').forEach(d=>d.open=open);b.innerHTML=icon('ListChecks')+(open?'Свернуть все':'Раскрыть все');break}
 case 'simulate':visualChoice=+param;$('#simulation').innerHTML=simulateCourse(id,visualChoice);break
 case 'diagram':visualChoice=+param;$('#diagram').innerHTML=diagram(id,visualChoice);break
 case 'export':backup();break
 case 'import':$('#backup').value='';$('#backup').click();break
 case 'peek':case 'run':case 'verify':case 'rollback':query(action,param);break
 case 'resetdb':stopDb();sqlOutput='';startDb();break
 case 'clearcode':case 'putanswer':{
 const l=labs[id-1],s=action==='putanswer'||l.demo?l.answer:'';$('#editor').value=s;set('sql-'+id,s);$('#editor').focus();break}
 case 'flip':drill.shown=true;$('#round').innerHTML=playCards();break
 case 'skip':drill.queue.push(drill.queue.shift());$('#round').innerHTML=playCards();break
 case 'againcards':newDrill(id);$('#round').innerHTML=playCards();break
 case 'grade':rateCard(+param);break
 case 'startexam':newExam(id);exam.phase=1;startTimer(120);redrawExam();break
 case 'advance':exam.written=$('#draft').value;exam.phase++;if(exam.phase===2)startTimer(60);else{clearInterval(examTick);exam.deadline=0}redrawExam();break
 case 'examgrade':rateExam(+param);break
 }
})
window.addEventListener('hashchange',()=>render())
render()
