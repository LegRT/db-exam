function startPage(){
 const portal=Object.hasOwn(routeViews,'library')
 const pending=due().length
 const entries=[
  ['cards','BookMarked','Карточки',pending?'К повторению · '+pending:plural(practiceCards.length,'карточка','карточки','карточек'),'Проверь себя и выбери, когда повторить ответ.'],
  ['practicum','FlaskConical','SQL Lab',RAW.labTasks.length+' задач','Решай задачи по всем темам экзамена с автопроверкой в PostgreSQL.'],
  ['exam','GraduationCap','Пробный экзамен','Теория и практика','Получи случайный билет и ответь на уточняющие вопросы.'],
  ['algorithms','Workflow','Алгоритмы',Object.keys(studies).length+' разборов','Проследи по шагам, как работают JOIN, LSM-tree и SSI.'],
  ['courses','Layers','Курс SQLWars',numDone(allLessons.map(a=>'lesson-'+a.key))+' из '+allLessons.length+' пройдено','Разбери примеры для PostgreSQL, MongoDB и ArangoDB.'],
  [portal?'/game/':'./game/index.html','Play','Экзамен с Никитой','Игра','Выбери устный опрос или реши задачу на SQL.']
 ]
 const shortcuts=portal?[['exercises','Задания с разборами','ListChecks'],['library','Библиотека курса','Library']]:[]
 return '<div class="start-page"><div class="hero"><div class="copy"><div class="eyebrow">Подготовка к экзамену</div><h1>Базы данных</h1><p>Все '+topic.length+' тем курса, от моделей данных до функций и триггеров.</p><div class="actions">'+link('topics','Темы экзамена '+icon('ArrowRight'),'btn primary')+link('theory','Конспект и лекции','btn','BookOpen')+'</div></div>'+illustration(1)+'</div>'+
 '<div class="start-grid">'+entries.map(([url,ic,title,meta,desc],i)=>{
  if(!portal&&i===5)return '<div class="start-tile arcades"><div class="start-top"><span>'+icon('Play',23)+'</span><small>Игры</small></div><a href="'+url+'">'+title+icon('ArrowUpRight',18)+'</a><a href="./rollback/index.html">ROLLBACK · Шутер'+icon('ArrowUpRight',18)+'</a></div>'
  const href=i===5?url:'#'+url
  return '<a class="start-tile" href="'+href+'"><div class="start-top"><span>'+icon(ic,23)+'</span><small>'+esc(meta)+'</small>'+icon('ArrowUpRight',18)+'</div><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></a>'
 }).join('')+'</div><div class="start-links">'+gavelBtn('btn')+(portal?' '+shortcuts.map(([href,t,ic])=>link(href,t,'btn',ic)).join(''):'')+'</div>'+(portal?'':backupPanel())+'</div>'
}
function algorithmCatalog(){
 const all=Object.values(studies)
 return lead('Алгоритмы','Выбери разбор и переключай сценарии. Можно идти по шагам или включить автопоказ.',all.length+' разборов · '+all.reduce((n,s)=>n+s.cases.length,0)+' сценариев')+
 '<div class="catalog-grid">'+topic.map(t=>{
  const items=all.filter(s=>s.topics[0]===t.id)
  if(!items.length)return ''
  return panel('<div class="cat-head"><div><div class="eyebrow">Тема '+pad(t.id)+' · '+items.length+'</div><h2>'+esc(t.short)+'</h2></div>'+link('topic/'+t.id,'К теме '+icon('ArrowRight',14),'textlink cat-go')+'</div><div class="cat-list">'+items.map(s=>link(simHref(s,t.id),'<span>'+esc(s.title)+'</span>'+icon('ChevronRight',15),'catalog-item')).join('')+'</div>','cat-card')
 }).join('')+'</div>'
}
