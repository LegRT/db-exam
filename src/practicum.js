const labPath='./sqlwars-lab/'
const labCat='<img class="lab-cat" src="'+labPath+'media/cat.png" alt="Полосатый кот в неоновом свете" width="200" height="200">'
const labStandalone=labPath+'SQLWars.html'
const labExamples=[
 {id:'savepoint',title:'Транзакции',prompt:'В одной транзакции спиши чай и кружку со склада. Отмени только списание кружки и зафиксируй изменения.'},
 {id:'create-db',title:'Создание БД',prompt:'Создай базу academy отдельной командой. Проверка найдёт новую базу в системном каталоге PostgreSQL.'},
 {id:'grant',title:'Права доступа',prompt:'Создай роль analyst без входа. Разреши читать таблицу orders, сохрани запрет на запись и передачу прав.'}
]
function practicumBanner(){
 return link('practicum',labCat+'<div><span class="lab-mini">SQL<span>_LAB</span></span><strong>Практикум</strong><small>'+RAW.labTasks.length+' задач с автопроверкой по всем темам экзамена</small></div><span class="lab-go">Открыть '+icon('ArrowRight')+'</span>','lab-banner lab-grid')
}

function announcePracticum(){
 const dlg=$('#modal'),key='db-prep-sql-lab-announced-v1'
 if(route!=='home'||dlg.open||typeof dlg.showModal!=='function')return
 try{if(localStorage.getItem(key))return}catch{}
 dlg.innerHTML=`<section class="lab-news lab-grid">
   ${btn('close',icon('X'),'lab-dismiss','','aria-label="Закрыть"')}
   <h2 id="lab-news-title"><span class="lab-kicker">НОВИНКА!</span> SQL <span>LAB!</span></h2>
   <div class="lab-orbit">${labCat}</div>
   <p>${RAW.labTasks.length} задач с автопроверкой по всем ${topic.length} темам экзамена. Решай прямо в SQLWars или открой SQL Lab в отдельной вкладке.</p>
   ${link('practicum','В практикум '+icon('ArrowRight'),'lab-action lab-primary')}
   ${btn('close','Позже','lab-later')}
 </section>`
 dlg.setAttribute('aria-labelledby','lab-news-title')
 dlg.addEventListener('close',()=>dlg.removeAttribute('aria-labelledby'),{once:true})
 dlg.showModal()
 try{localStorage.setItem(key,'1')}catch{}
}

function labTaskLink(id,label,cls){
 return `<a href="${labStandalone}#task/${esc(id)}" target="_blank" rel="noopener" class="${cls}">${esc(label)} ${icon('ArrowUpRight')}</a>`
}
function labPreview(example){
 const t=RAW.labTasks.find(x=>x.id===example.id)
 return `<div class="lab-caption">
   <div class="lab-counter">ТЕМА ${pad(t.topic)} / ${topic.length}</div>
   <h3>${esc(t.name)}</h3><p>${esc(example.prompt)}</p>
   ${labTaskLink(t.id,'Решить задачу','lab-action lab-outline')}
 </div>
 <button class="lab-shot" data-act="lab-zoom:${t.id}" aria-label="Увеличить скриншот задания «${esc(t.name)}»">
   <img src="${labPath}media/${t.id}.png" width="1366" height="890" alt="Задание «${esc(t.name)}» в SQLWars с решением и результатом проверки">
   <span>${icon('Search')} Увеличить</span>
 </button>`
}
function showLabExample(id){
 const example=labExamples.find(x=>x.id===id)
 if(!example)return
 for(const button of $$('.lab-options button'))button.setAttribute('aria-pressed',String(button.dataset.act==='lab-example:'+id))
 $('#lab-preview').innerHTML=labPreview(example)
}
function zoomLabExample(id){
 if(!labExamples.some(x=>x.id===id))return
 const dlg=$('#modal'),t=RAW.labTasks.find(x=>x.id===id)
 dlg.innerHTML=`<div class="lab-viewer">
   <div><h2>${esc(t.name)}</h2>${btn('close',icon('X'),'lab-dismiss','','aria-label="Закрыть"')}</div>
   <div class="lab-scroll"><img src="${labPath}media/${id}.png" alt="Решение и результат проверки задания «${esc(t.name)}»"></div>
 </div>`
 dlg.showModal()
}

function labTopicList(){
 return topic.map(t=>{
  const list=RAW.labTasks.filter(x=>x.topic===t.id)
  return `<details><summary><span>${pad(t.id)}</span>${esc(t.short)}<small>${plural(list.length,'задача','задачи','задач')}</small></summary>
    <div>${list.map(x=>labTaskLink(x.id,x.name,'lab-task')).join('')}${link('topic/'+t.id,'Повторить теорию','lab-review','BookOpen')}</div>
  </details>`
 }).join('')
}

function practicumPage(){
 return `<div class="lab-page">
   <section class="lab-intro lab-grid">
     <h1><span class="lab-kicker">ПРАКТИКУМ</span>
       <span class="lab-brand">SQL <span class="lab-orbit">${labCat}</span> <span>LAB</span></span>
     </h1>
     <p>${RAW.labTasks.length} задач PostgreSQL с автопроверкой по всем ${topic.length} темам экзамена.<br> Добавь практикум в SQLWars через расширение или открой без установки.</p>
     <div class="lab-actions">
       <a class="lab-action lab-primary" href="${labPath}SQLWars-Lab.zip" download="SQLWars-Lab.zip">${icon('Download')} Скачать расширение</a>
       <a class="lab-action lab-outline" href="${labStandalone}" target="_blank" rel="noopener">${icon('ExternalLink')} Открыть отдельно</a>
     </div>
     <div class="lab-install">
       <details><summary>Как установить в Chrome</summary>
       <ol>
         <li>Распакуй архив SQLWars-Lab.zip в постоянную папку.</li>
         <li>Открой <code>chrome://extensions</code> в адресной строке и включи «Режим разработчика».</li>
         <li>Нажми «Загрузить распакованное расширение» и выбери папку с файлом manifest.json.</li>
         <li>Открой или обнови ${ext('https://sqlwars.ru/','SQLWars')}. В верхнем меню появится вкладка «Практикум».</li>
       </ol></details>
       <a href="${labStandalone}" download="SQLWars.html">Скачать HTML для офлайна</a>
     </div>
   </section>
   <section class="lab-examples">
     <div class="lab-gallery-head"><h2>Примеры заданий</h2>
       <div class="lab-options" role="group" aria-label="Примеры заданий">${labExamples.map((x,i)=>btn('lab-example:'+x.id,x.title,'','','aria-pressed="'+(i===0)+'"')).join('')}</div>
     </div>
     <div id="lab-preview" aria-live="polite">${labPreview(labExamples[0])}</div>
   </section>
   <section class="lab-syllabus">
     <h2>Задачи по темам</h2>
     <p>Выбери задачу, чтобы открыть редактор с подсказками в отдельной вкладке. В песочнице можно создавать и удалять базы, выдавать права и проверять транзакции. Все запросы выполняются локально, учебная база SQLWars остаётся без изменений.</p>
     <div class="lab-list">${labTopicList()}</div>
   </section>
 </div>`
}
