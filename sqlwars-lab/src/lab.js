import { tasks,topics } from 'course'
import { createEditor } from './editor.js'
import { connect, execute, cancel } from './database.js'
import { $,esc,rich,icon,btn,tool,grid,count,pad,numberLabel,quote } from './widgets.js'
import { visibleTables,infer } from './import.js'
import { examPanel } from './exam.js'
import { guide } from './guide.js'

const embedded = window.parent!==window
function get(key,fallback) {
  try { return JSON.parse(localStorage.getItem('lab:'+key)) ?? fallback } catch { return fallback }
}
function save(key,value) {
  try { localStorage.setItem('lab:'+key,JSON.stringify(value)) }
  catch { $('progress').textContent='Хранилище заполнено' }
}
// Links from the course select a known exercise without changing saved drafts or the current exam.
const linkedTask = tasks.find(t=>location.hash==='#task/'+t.id)
let task = linkedTask || tasks.find(t=>t.id===get('task','insert')) || tasks[0]
let free = !linkedTask && get('mode','tasks')==='free'
let tab='schema'
let examMode=false
let state = null, result = {}, active = 0, busy = false
let database = get('database','postgres')
const done = ()=>new Set(get('done',[]))
const topic = ()=>topics[task.topic-1]
const currentTasks = (id=task.topic)=>tasks.filter(t=>t.topic===id)
const draftKey = ()=>free?'db:'+database:'task:'+task.id
const history = ()=>get('history',[])
const editor = createEditor($('editor'),value=>save(draftKey(),value),()=>run('run'))
const keyHint = /Mac/.test(navigator.platform)?'⌘':'Ctrl'
const initialFree = 'SELECT *\nFROM clients\nORDER BY id;'
function loadDraft() {
  const initial = free ? (database==='postgres'?initialFree:'-- '+database.replace(/[\r\n]/g,' ')+'\n') : task.starter || ''
  editor.load(get(draftKey(),initial))
}

let sqlRound=get('sql-round',null)
if (sqlRound && !sqlRound.ids.every((id,i)=>tasks.some(t=>t.id===id && t.topic===i+1))) sqlRound=null
let inRound=!linkedTask && !free && sqlRound?.ids.includes(task.id) && get('in-round',false)
const roundTask=i=>tasks.find(t=>t.id===sqlRound.ids[i])
function startSQL() {
  if (!sqlRound) {
    const completed=done()
    const ids=topics.map(t=>{
      const all=currentTasks(t.id)
      const pending=all.filter(x=>!completed.has(x.id))
      const list=pending.length?pending:all
      return list[Math.floor(Math.random()*list.length)].id
    })
    sqlRound={ids,passed:[]}
    save('sql-round',sqlRound)
  }
  const i=sqlRound.ids.findIndex(id=>!sqlRound.passed.includes(id))
  if (i<0) return roundSummary()
  switchTo(roundTask(i),null,false,true)
}
function roundSummary() {
  popup('SQL-круг · '+sqlRound.passed.length+' / '+topics.length,sqlRound.ids.map((id,i)=>{
    const task=roundTask(i)
    const passed=sqlRound.passed.includes(id)
    return btn('round-'+i,icon(passed?'CircleCheck':'CircleDot')+pad(i+1)+' · '+esc(task.name),passed?'green':'')
  }).join('')+'<p class="muted small">Можно вернуться к любой задаче. При завершении круга отметки о решённых задачах сохранятся.</p>'+
    btn('round-end','[ЗАВЕРШИТЬ КРУГ]','outline'))
}
function move(step) {
  if(inRound) {
    const next=roundTask(task.topic-1+step)
    if (!next) return roundSummary()
    return switchTo(next,null,false,true)
  }
  const next=tasks[tasks.indexOf(task)+step]
  if (next) switchTo(next)
}

const exam=examPanel({get,save,update:top,openSQL:id=>catalog(id),startSQL})
function top() {
  const score=examMode?exam.tally():inRound?{passed:sqlRound.passed.length,total:topics.length}:{passed:done().size,total:tasks.length}
  $('exam').hidden=!examMode
  $('lab').hidden=examMode
  $('modes').innerHTML=btn('tasks',icon('ListChecks',17)+'Задачи SQL',!examMode&&!free?'on':'')+
    btn('exam',icon('GraduationCap',18)+'Экзамен',examMode?'on':'')+
    btn('free',icon('SquareTerminal',17)+'Песочница',!examMode&&free?'on':'')
  $('progress').innerHTML=free&&!examMode ? '<span class="dot"></span>Локальная БД' :
    '<div>'+icon('CircleCheck',15)+' Решено <b>'+score.passed+'</b> / '+score.total+'</div><progress max="'+score.total+'" value="'+score.passed+'"></progress>'
  $('close').hidden=!embedded
  $('close').innerHTML=icon('X',19)
}
function left() {
  const list=currentTasks(),i=list.indexOf(task)
  $('selector').innerHTML=free ?
    btn('databases',icon('Database',17)+'<span>'+esc(database)+'</span>'+icon('ChevronDown'),'outline')+
    btn('new',icon('Plus')+'Новая БД','outline','',busy||!state):
    (inRound?btn('round-info',icon('ListChecks')+'[SQL-КРУГ]','outline'):
      btn('catalog',icon('ArrowLeft')+'[ВСЕ ЗАДАЧИ]','outline'))+
    btn(inRound?'round-info':'catalog','Тема '+numberLabel(task.topic,topics.length)+' · '+esc(topic().short)+icon('ChevronDown',14),'tag')+
    '<span class="tag code-tag">'+task.tag+'</span>'
  $('tabs').innerHTML=[['schema','Схема БД'],['guide','Гайд']].map(([id,text])=>btn('tab-'+id,
    '<span class="green">&gt;&gt;</span> '+text,tab===id?'active':'')).join('')
  $('bottom').innerHTML=free?
    btn('upload',icon('Upload')+'[ОТКРЫТЬ .SQL]','quiet')+(embedded?btn('import',icon('Download')+'[ИЗ SQLWARS]','outline'):''):
    inRound?tool('prev','ChevronLeft','Предыдущая тема',task.topic===1)+
      btn('round-info',numberLabel(task.topic,topics.length),'quiet','Итог SQL-круга')+
      (task.topic===topics.length?btn('round-info','[ИТОГ]','outline'):tool('next','ChevronRight','Следующая тема')):
    tool('prev','ChevronLeft','Предыдущее задание',task===tasks[0]||busy)+
    btn('catalog',pad(i+1)+' / '+pad(list.length),'quiet','Все задания темы')+
    tool('next','ChevronRight','Следующее задание',busy||task===tasks.at(-1))
  $('statement').hidden=free
  $('support').hidden=free
  if (!free) {
    const solved=inRound?sqlRound.passed.includes(task.id):done().has(task.id)
    $('statement').innerHTML=`<div><h2><span class="green">&gt;&gt;</span> ${esc(task.name)} <span id="solved" class="green">${solved?'[РЕШЕНО]':''}</span></h2>
      <p>${rich(task.task)} ${rich(task.objective||'')}</p></div>
      ${task.example?'<div class="example">'+grid(task.example[0],task.example.slice(1))+'</div>':''}`
    $('support').innerHTML=fold(icon('Lightbulb',17)+'Подсказка','<p>'+rich(task.hint)+'</p>','hint')+
      fold(icon('Code2',17)+'Решение',snippet(task.answer,'answer'),'solution')
  }
  renderInfo()
}
const fold = (label,body,cls='')=>`<details class="${cls}"><summary>${label}${icon('ChevronDown')}</summary><div>${body}</div></details>`
const snippet = (sql,action)=>'<pre>'+esc(sql)+'</pre>'+btn(action,icon('Code2')+'[В РЕДАКТОР]','outline')
function renderInfo() {
  let html
  if (tab==='schema') {
    const tables=state?.tables||[]
    const relations=tables.map((table,i)=>{
      const name=(table.schema==='public'?'':table.schema+'.')+table.name
      const type=table.kind==='v'?'VIEW':table.kind==='m'?'MATVIEW':'TABLE'
      return `<section class="relation"><div class="rel-heading">${type}
        ${btn('table-'+i,esc(name),'identifier','Вставить '+name)}
        ${tool('preview-'+i,'Play','Показать строки '+name)}
        </div>${table.columns.map((c,j)=>`<div class="column"><span>•</span>
        ${btn('column-'+i+'-'+j,esc(c.name),'identifier','Вставить '+c.name)}
        <span class="colon">:</span> <span class="typename">${esc(c.type)}</span>
        ${c.key?'<span class="key">PK</span>':''}</div>`).join('')}</section>`
    }).join('')
    html='<p class="comment">// '+(free?'Изменения сохраняются в этом браузере.':'Нажми на имя таблицы или столбца для вставки в SQL.')+'</p>'+
      (relations || '<p class="muted">'+(busy?'Загружаю схему…':'В этой базе пока нет таблиц.')+'</p>')
    if (free) html+='<p class="comment">// В «Новая БД» доступны пустая база и копия магазина.</p>'
  } else if (free) {
    html='<h2>Работа с базой</h2><p class="muted">Запускай код или выделенный фрагмент через '+keyHint+' + Enter. При переходе между базами завершается текущий сеанс.</p>'+
      guide.map(([name,detail,sql],i)=>fold(name,'<p>'+esc(detail)+'</p>'+snippet(sql,'guide-'+i))).join('')
  } else {
    const t=topic()
    html='<h2>'+esc(t.title)+'</h2><p class="muted">'+esc(t.goal)+'</p>'+
      t.demos.map((d,i)=>fold(icon('FlaskConical')+esc(d.name),'<p>'+esc(d.task)+'</p><p>'+esc(d.hint)+'</p>'+snippet(d.answer,'demo-'+i),'hint')).join('')+
      t.cards.map(c=>fold(esc(c.name),'<p class="cyan">'+esc(c.brief)+'</p><p>'+esc(c.detail)+'</p>'+(c.example?'<p class="muted">'+esc(c.example)+'</p>':''))).join('')+
      fold(esc(t.project[0]),'<p>'+esc(t.project.slice(1).join(' '))+'</p>')+
      fold(esc(t.trap[0]),'<p>'+esc(t.trap[1])+'</p>')
  }
  $('info').innerHTML=html
  $('info').scrollTop=0
}
function controls() {
  $('tools').innerHTML='<b>'+icon('SquareTerminal',17)+'PostgreSQL 19</b>'+
    (busy?'<span class="spinner"></span>':!state?'// нет связи':'')+
    '<div class="spacer"></div>'+tool('history','Clock3','История запросов')+
    tool('download','Download','Скачать SQL')+
    (free?tool('upload','Upload','Открыть SQL-файл'):tool('reset','RotateCcw','Сбросить базу задания',busy))+
    '<span class="lamps" aria-hidden="true"><i></i><i></i><i></i></span>'
  $('controls').innerHTML=busy?'<span class="muted small">// Выполнение…</span><div class="spacer"></div>'+btn('stop','[ОСТАНОВИТЬ]','danger'):
    !state?btn('reconnect',icon('RefreshCw')+'Подключиться','outline'):
    (free?'':btn('check','[ПРОВЕРИТЬ]','primary','Выполнить всё решение на чистой базе задания'))+
    btn('run',free?'[ВЫПОЛНИТЬ]':'[ВЫВОД]',free?'primary':'outline','Выполнить код или выделение · '+keyHint+' + Enter')+
    (result.transaction?btn('rollback','ROLLBACK','quiet warn','Откатить транзакцию'):'')+
    '<div class="spacer"></div>'+(free?'<span class="role">'+icon('KeyRound',14)+esc(state.role)+'</span>':
      '<span class="control-info">// '+(task.kind==='query'?'проверка на двух наборах':'проверка на чистой базе')+'</span>')
}
function renderResult() {
  const output=result.output||[], current=output[active]
  const label=current?.label || (current?.fields.length?count(current.count):current?.command)
  $('resultbar').innerHTML='<b>// вывод запроса</b>'+
    (label?'<span class="size">'+esc(label)+'</span>':'')+
    '<div class="spacer"></div>'+
    (output.length>1?'<select id="resultSelect" aria-label="Результаты команд">'+output.map((r,i)=>
      '<option value="'+i+'" '+(active===i?'selected':'')+'>'+esc(r.label||(i+1)+' · '+r.command)+'</option>').join('')+'</select>':'')+
    (result.elapsed!=null && output.length?'<span class="small muted">'+icon('Timer',14)+result.elapsed+' мс</span>':'')
  let html=''
  if (result.error) {
    const tips={
      '23505':'Такой ключ уже есть. Проверь значения или сбрось базу задания.',
      '42501':'Проверь current_user, USAGE на схему и права на таблицу. RESET ROLE возвращает исходную роль.',
      '25001':'Запусти CREATE или DROP DATABASE отдельно, вне транзакции. Можно выделить только нужную команду.',
      '55006':'Сначала переключись в другую базу.',
      '25P02':'Откати транзакцию или вернись к точке сохранения через ROLLBACK TO.',
      '42P01':'Сверь название таблицы, схему и текущую базу.'
    }
    html='<div class="notice error">'+icon('TriangleAlert')+'<div>'+esc(result.error)+(tips[result.code]?'<p>'+tips[result.code]+'</p>':'')+'</div></div>'
  }
  if (result.ok!==undefined) html+=result.ok?
    '<div class="notice pass">'+icon('CircleCheck',19)+'Задание решено!<div class="spacer"></div>'+
      (inRound && task.topic===topics.length?btn('round-info','Итог круга','quiet'):tasks.at(-1)===task?btn('catalog','Все темы','quiet'):btn('next','Дальше'+icon('ArrowRight'),'quiet'))+'</div>':
    '<div class="notice fail">'+icon('TriangleAlert')+esc(result.reason)+'</div>'
  if (result.notices?.length) html+='<pre class="messages">'+esc(result.notices.join('\n'))+'</pre>'
  if (current) {
    if (current.command==='EXPLAIN') html+='<pre class="plan">'+esc(current.rows.map(r=>r.join(' ')).join('\n'))+'</pre>'
    else if (current.fields.length) html+=grid(current.fields,current.rows,true)
    else html+='<div class="notice pass">'+icon('Check')+esc(current.command)+' · '+
      (['INSERT','UPDATE','DELETE','MERGE','COPY'].includes(current.command)?'Изменено строк — '+current.affected:'Команда выполнена')+'</div>'
    if (current.count>current.rows.length) html+='<div class="note">Показаны первые '+current.rows.length+' строк.</div>'
  }
  if (!html) html='<div class="empty">'+icon('SquareTerminal',26)+(busy && !state?'Подключение к PostgreSQL…':'Выполни запрос, чтобы увидеть результат')+'</div>'
  $('output').innerHTML=html
  $('output').scrollTop=0
  $('output').scrollLeft=0
}
function receive(data) {
  result=data
  active=Math.max(0,(data.output?.length || 1)-1)
  if (data.ok===false) active=0
  if (data.state) {
    state=data.state
    editor.schema(state.tables)
    if (free) {
      database=state.database
      save('database',database)
    }
  }
  if (data.ok) {
    if (inRound && !sqlRound.passed.includes(task.id)) {
      sqlRound.passed.push(task.id)
      save('sql-round',sqlRound)
    }
    save('done',[...done().add(task.id)])
    top()
    if ($('solved')) $('solved').textContent='[РЕШЕНО]'
  }
  if(tab==='schema') renderInfo()
  renderResult()
}
async function work(fn) {
  if (busy) return
  busy=true
  controls()
  try { await fn() }
  catch(e) {state=null; receive({error:e.message})}
  finally {
    busy=false
    controls()
    if (free || !state) left()
    else for(const button of document.querySelectorAll('#bottom button')) {
      button.disabled=(button.dataset.action==='prev' && (inRound?task.topic===1:task===tasks[0])) || (button.dataset.action==='next' && !inRound && task===tasks.at(-1))
    }
  }
}
async function initialize(seed=false) {
  state=null
  result={}
  top()
  left()
  loadDraft()
  renderResult()
  const first=free && !get('seeded',false)
  const data=await connect(free?null:task.id,database,first||seed,first)
  if (first && data.state) save('seeded',true)
  receive(data)
}
async function run(action,override) {
  if (busy || !state || (free && action==='check')) return
  const sql=override ?? editor.read(action==='run')
  if (!sql.trim()) return receive({error:'Введи SQL в редакторе.'})
  await work(async()=>{
    const response=await execute(action, free?null:task.id,sql)
    if (sql.length<40000 && !override && !/\bpassword\b/i.test(sql)) {
      const entry={sql,title:free?database:task.name,time:Date.now()}
      save('history',[entry,...history().filter(x=>x.sql!==sql)].slice(0,25))
    }
    receive(response)
  })
}
function switchTo(next,db,confirmed=false,roundMode=false) {
  if (busy) return
  if (result.transaction && !confirmed) return ask('Переключить базу?', 'Незавершённая транзакция откатится.',()=>switchTo(next,db,true,roundMode))
  if (linkedTask && location.hash) window.history.replaceState(null,'',location.href.split('#')[0])
  inRound=roundMode
  save('in-round',inRound)
  examMode=false
  free=!next
  if (next) {task=next; save('task',task.id)}
  if (db) database=db
  tab='schema'
  save('mode',free?'free':'tasks')
  $('modal').close()
  work(()=>initialize())
}
function popup(title,body) {
  $('popup').innerHTML='<div class="bar"><b>'+esc(title)+'</b><div class="spacer"></div>'+tool('dismiss','X','Закрыть')+'</div><div class="dialog-body">'+body+'</div>'
  if (!$('modal').open) $('modal').showModal()
}
function ask(title,body,accept) {
  popup(title,'<p>'+esc(body)+'</p><div class="confirm-actions"><button data-action="dismiss">Отмена</button><button id="accept" class="primary">Продолжить</button></div>')
  $('accept').onclick=()=>{
    $('modal').close()
    accept()
  }
}
function catalog(selected=task.topic) {
  const passed=done()
  popup('Темы экзамена',topics.map(t=>{
    const list=currentTasks(t.id)
    return `<details class="topic" ${t.id===selected?'open':''}><summary><span class="num">${pad(t.id)}</span>${esc(t.short)}<span class="spacer"></span><small>${list.filter(x=>passed.has(x.id)).length} / ${list.length}</small>${icon('ChevronDown')}</summary>
      <div>${list.map(x=>btn('task-'+x.id,icon(passed.has(x.id)?'CircleCheck':'CircleDot')+esc(x.name)+'<small>'+x.tag+'</small>',(x.id===task.id?'chosen ':'')+(passed.has(x.id)?'passed':''))).join('')}</div></details>`
  }).join(''))
  $('popup').querySelector('details[open]')?.scrollIntoView({block:'nearest'})
}
function databases() {
  const names=state?.databases || [...new Set([database,'postgres'])]
  popup('Базы в песочнице',names.map((name,i)=>btn('db-'+i,icon('Database')+esc(name)+(name===database?icon('Check'):''),name===database?'chosen':'')).join('')+
    btn('new',icon('Plus')+'Новая БД','outline','',!state))
}
function newDatabase() {
  popup('Новая база данных',`<form id="create">
    <label>Имя базы<input id="dbname" name="name" placeholder="academy" required maxlength="63" autocomplete="off"></label>
    <label>Начальные данные<select id="template"><option value="">Пустая база</option><option value="shop">Магазин · 4 таблицы</option></select></label>
    <p class="muted small">Создадим базу командой CREATE DATABASE и подключимся к ней. База сохранится в Chrome.</p>
    <div id="validation" role="alert"></div><button class="primary" type="submit">Создать и открыть</button>
  </form>`)
  $('create').onsubmit=async e=>{
    e.preventDefault()
    const name=$('dbname').value.trim(),seed=$('template').value==='shop'
    if (!name || new TextEncoder().encode(name).length>63 || state.databases.includes(name)) {
      $('validation').textContent='Укажи уникальное имя длиной до 63 байт.'
      return
    }
    $('modal').close()
    await work(async()=>{
      const data=await execute('run',null,'CREATE DATABASE '+quote(name))
      if (data.error) return receive(data)
      database=name
      await initialize(seed)
    })
  }
}
function replace(code) {
  if (busy) return
  if (editor.read().trim()) return ask('Заменить текст редактора?', 'Предыдущий текст можно вернуть через отмену ввода.',()=>editor.replace(code))
  $('modal').close()
  editor.replace(code)
}
function showHistory() {
  const list=history()
  popup('История запросов',list.length?list.map((h,i)=>btn('entry-'+i,'<small>'+esc(h.title)+' · '+new Date(h.time).toLocaleString('ru-RU')+'</small><pre>'+esc(h.sql.slice(0,400))+'</pre>','entry')).join('')+
    btn('clear','Очистить историю','quiet'):'<p class="muted">Выполненные запросы появятся здесь.</p>')
}
async function copyDialog() {
  const tables=await visibleTables()
  if (!tables.length) return popup('Из SQLWars','<p>На открытой странице нет таблицы с результатами. Выполни SELECT в задаче SQLWars и снова открой песочницу, оставив результат на экране.</p>')
  popup('Копия результата SQLWars',`<form id="copy-result">
    <label>Таблица на странице<select id="source-table">${tables.map((t,i)=>'<option value="'+i+'">'+(i+1)+' · '+count(t.rows.length)+' · '+esc(t.fields.join(', ').slice(0,40))+'</option>').join('')}</select></label>
    <div id="sample"></div>
    <label>Имя новой таблицы в public<input id="copy-name" required maxlength="63" value="sqlwars_result"></label>
    <label class="inline"><input type="checkbox" id="typed" checked>Определить числа и логические значения</label>
    <p class="muted small">Копируются показанные значения. Пустые ячейки станут NULL. Ключи и ограничения исходной базы недоступны.</p>
    <button class="primary" type="submit">Создать локальную таблицу</button>
  </form>`)
  const selected=()=>tables[Number($('source-table').value)]
  function preview() {
    const {fields,rows,truncated}=selected()
    const headers=fields.map((f,i)=>f+' · '+($('typed').checked?infer(rows,i):'text'))
    $('sample').innerHTML='<div class="example">'+grid(headers,rows.slice(0,3))+'</div>'+
      (truncated?'<p class="warn small">Достигнут предел размера. Будут скопированы только первые '+rows.length+' строк.</p>':'')
  }
  preview()
  $('source-table').onchange=preview
  $('typed').onchange=preview
  $('copy-result').onsubmit=e=>{
    e.preventDefault()
    const payload={...selected(),name:$('copy-name').value.trim(),typed:$('typed').checked,emptyNull:true}
    $('modal').close()
    work(async()=>receive(await execute('import',null,payload)))
  }
}
function download() {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([editor.read()],{type:'text/plain;charset=utf-8'}))
  a.download=(free?database:task.id)+'.sql'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('upload').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if (!file) return
  if (file.size>2e6) return receive({error:'Для редактора выбери SQL-файл до 2 МБ.'})
  replace(await file.text())
}
$('modal').onclick=e=>{ if(e.target===$('modal')) $('modal').close() }
$('close').onclick=()=>parent.postMessage('sqlwars-lab-close','*')
document.addEventListener('change',e=>{
  if (e.target.id==='resultSelect') {active=Number(e.target.value); renderResult()}
})
document.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.action
  if (!action) return
  if (action==='dismiss') return $('modal').close()
  if (action==='stop') return cancel()
  if (busy) return
  const i=Number(action.split('-').at(-1))
  if (action.startsWith('tab-')) {
    tab=action.slice(4)
    for (const button of $('tabs').children) button.classList.toggle('active',button.dataset.action===action)
    return renderInfo()
  }
  if (action.startsWith('column-') || action.startsWith('table-')) {
    const [,index,field]=action.split('-')
    const table=state.tables[index]
    const ident=x=>/^[a-z_][a-z0-9_]*$/.test(x)?x:quote(x)
    return editor.insert(field!==undefined?ident(table.columns[field].name):
      (table.schema==='public'?'':ident(table.schema)+'.')+ident(table.name))
  }
  if (/^round-\d+$/.test(action)) return switchTo(roundTask(i),null,false,true)
  if (action.startsWith('task-')) return switchTo(tasks.find(x=>x.id===action.slice(5)))
  if (action.startsWith('db-')) return switchTo(null,(state?.databases||[database,'postgres'])[i])
  if (action.startsWith('preview-')) {
    const t=state.tables[i]
    return run('run','SELECT * FROM '+quote(t.schema)+'.'+quote(t.name)+' LIMIT 100')
  }
  if (action.startsWith('entry-')) return replace(history()[i].sql)
  if (action.startsWith('guide-')) return replace(guide[i][2])
  if (action.startsWith('demo-')) return replace(topic().demos[i].answer)
  switch(action) {
    case 'round-info': roundSummary(); break
    case 'round-end':
      $('modal').close()
      sqlRound=null
      inRound=false
      save('sql-round',null)
      save('in-round',false)
      left()
      renderResult()
      examMode=true
      exam.show()
      break
    case 'exam': examMode=true; exam.show(); break
    case 'tasks': if (free) switchTo(task); else if (examMode) { examMode=false; top() } else catalog(); break
    case 'free': if (!free) switchTo(null); else if(examMode) { examMode=false; top() } else databases(); break
    case 'catalog': catalog(); break
    case 'databases': databases(); break
    case 'new': newDatabase(); break
    case 'run': case 'check': run(action); break
    case 'rollback': run('run','ROLLBACK'); break
    case 'reconnect': work(()=>initialize()); break
    case 'reset': ask('Восстановить базу задания?', 'Вернутся исходные таблицы и роли. Текст в редакторе сохранится.',()=>work(()=>initialize())); break
    case 'prev': case 'next': move(action==='prev'?-1:1); break
    case 'answer': replace(task.answer); break
    case 'history': showHistory(); break
    case 'clear': save('history',[]); showHistory(); break
    case 'download': download(); break
    case 'import': copyDialog(); break
    case 'upload': $('upload').click(); break
  }
})
const resize=pct=>$('workspace').style.setProperty('--fraction',Math.max(30,Math.min(pct,75))+'%')
$('split').onpointerdown=e=>$('split').setPointerCapture(e.pointerId)
$('split').onpointermove=e=>{
  if (!$('split').hasPointerCapture(e.pointerId)) return
  const box=$('workspace').getBoundingClientRect()
  resize(100*(e.clientY-box.top)/box.height)
}
$('split').onkeydown=e=>{
  if (['ArrowDown','ArrowUp'].includes(e.key)) resize(100*$('code').offsetHeight/$('workspace').offsetHeight+(e.key==='ArrowDown'?4:-4))
}
work(()=>initialize())
