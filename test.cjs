// Run from the project directory with Node.js 24. All fixtures and assets are local.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {Worker}=require('node:worker_threads')
const html=fs.readFileSync('index.html','utf8')
const packed=html.split('id="assets">')[1].split('</script>')[0]
const program=html.split('<script>').pop().split('</script>')[0]
const els={},listeners={},stored=new Map(),retired=[]
const legacy='db-prep-2026-v1-sync'
stored.set(legacy+'-active','1');stored.set(legacy+'-owner','123')
stored.set('db-prep-2026-v1',JSON.stringify({'note-global':{v:'Старая заметка',at:10}}))
assert.doesNotMatch(program,/api\.github\.com|github_pat_|db-exam-progress|scheduleCloud|autoSync|rememberSync|id="githubToken"/)
function el(q){return els[q]??={innerHTML:'',value:'',classList:{add(){},remove(){},contains(){return false}},style:{},scrollIntoView(){},textContent:q==='#assets'?packed:''}}
const kbSource=fs.readFileSync('10_KB.md','utf8').replaceAll('\r','').split('\n')
const env={console,assert,kbSource,listeners,retired,atob,document:{querySelector:el,querySelectorAll:()=>[],addEventListener(type,fn){listeners[type]=fn}},localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},indexedDB:{deleteDatabase(k){retired.push(k);return {set onsuccess(fn){fn()}}}},location:{hash:''},window:{scrollTo(){},addEventListener(){}},clearInterval,clearTimeout,setInterval,setTimeout,URL,Blob}
const check=String.raw`
;(async()=>{
 {
  let total=0,steps=0
  for(const t of topic)assert.ok(simDirectory(t.id).includes('sim-list'),t.title)
  for(const s of Object.values(studies)){
   s.cases.forEach((v,i)=>{
    const frames=s.build(i)
    assert.ok(frames.length>=3&&simulator(s.key,i).includes(esc(v)),s.key)
    for(const [j,f] of frames.entries()){
     const html=simFrame(frames,j)
     assert.ok(html.includes(esc(f.action))&&!/undefined|NaN/.test(html),s.key+' '+i+' '+j)
     steps++
    }
    total++
   })
  }
  const last=(name,mode)=>Object.fromEntries(studies[name].build(mode).at(-1).lanes)
  for(const [i,result] of ['25 ₽','30 ₽','нет','50 ₽','нет'].entries())assert.equal(last('lsm',i)['После'][0],result)
  assert.deepEqual(last('lsm',5)['Ответ'],['B·25','C·30','D·40'])
  assert.deepEqual(studies.lsm.build(3).find(f=>f.phase==='Сбой').lanes[1][1],[])
  assert.deepEqual(last('memtable',0)['Обход слева направо'],['A·10','B·25','C·30'])
  assert.ok(studies.ssi.build(0).some(f=>f.action.includes('40001')))
  assert.ok(!studies.ssi.build(1).some(f=>f.action.includes('40001')))
  assert.deepEqual(studies.ssi.build(6).at(-1).edges,['12rw','23rw'])
  assert.ok(theoryView(6).includes('Как отличить RW, WR и WW'))
  assert.ok(theoryView(5).includes('simlsm-0'))
  for(let i=0;i<4;i++)assert.deepEqual(last('joins',i)['Пары'],['Ира · чай','Ира · мёд','Макс · сок'])
  for(const i of [0,2,3])assert.deepEqual(last('sort',i)['Результат'],['1','2','4','6','7','9'])
  assert.deepEqual(last('decompose',2)['Лишние'],['111'])
  assert.deepEqual(last('decompose',3)['Лишние'],[])
  assert.deepEqual(last('gin',0)['Ответ'],['3','4'])
  assert.deepEqual(last('gin',1)['Ответ'],['1','2','3','4','5'])
  assert.deepEqual(last('near',1)['Ближайшие'],['P (3,4) · 5 км','R (0,7) · 7 км'])
  for(const i of [1,2])assert.deepEqual(last('range',i)['Даты'].slice().sort(),['17','18','21'])
  console.log('OK · сценариев '+total+', шагов '+steps+', все 11 тем')
 }
 for(const c of cards.filter(c=>c.sourceOnly))assert.ok(topicNotes[c.id]||indexWalks[c.id],c.name)
 for(const card of cards.filter(c=>c.t===5))assert.ok(indexWalks[card.id]?.length,card.name)
 for(const [cardId,examples] of Object.entries(indexWalks)){
  for(const [i,[name,goal,rows]] of examples.entries()){
   assert.ok(goal&&rows.length>=3,name)
   for(let j=0;j<rows.length;j++){
    const markup=walkWidget(+cardId,i,j)
    assert.ok(markup.includes(esc(name))&&markup.includes(esc(rows[j][2])),name)
    assert.ok(!markup.includes('undefined'))
   }
  }
 }
 assert.ok(theoryView(5).includes('walk-directory'))
 assert.ok(theoryView(1).includes('storage-guide'))
 assert.equal((flashPanel(cards[17]).match(/<article>/g)||[]).length,3)
 assert.ok(flashPanel(cards[16]).includes('model-fields'))
 console.log('OK · '+Object.values(indexWalks).flat().length+' пошаговых схем и сравнение хранилищ')

 assert.equal(get('note-global'),'Старая заметка')
 assert.equal(retired.join(','),storageKey+'-sync')
 assert(!localStorage.getItem(storageKey+'-sync-active')&&!localStorage.getItem(storageKey+'-sync-owner'))
 retireConnection();assert.equal(retired.length,1)
 assert(!nav.some(([key])=>key==='transfer'))
 assert(!$('#side').innerHTML.includes('#transfer'))
 assert.equal(route,'home')
 assert.ok(!nav.some(([k])=>k==='plan'))
 assert.ok(!startPage().includes('#plan'))
 assert.ok(nav.some(([k])=>k==='practicum'))
 const labPage=routeViews.practicum()
 assert.equal((labPage.match(/class="lab-task"/g)||[]).length,RAW.labTasks.length)
 assert.equal(new Set(RAW.labTasks.map(t=>t.topic)).size,topic.length)
 for(const example of labExamples)assert.ok(labPreview(example).includes('SQLWars.html#task/'+example.id))
 assert.match(labPage,/download="SQLWars-Lab.zip"/)
 const homeLinks=[...startPage().matchAll(/href="([^"]+)"/g)].map(m=>m[1])
 assert.equal(new Set(homeLinks).size,homeLinks.length)
 for(const game of ['./game/index.html','./rollback/index.html']){
  assert(homeLinks.includes(game))
  assert($('#side').innerHTML.includes('href="'+game+'"'))
 }
 assert(!startPage().includes('lab-banner'))
 for(const dest of ['topics','theory','cards','practicum','algorithms','courses','exam'])assert(homeLinks.includes('#'+dest),dest)
 for(const [key] of nav)assert($('#side').innerHTML.includes('href="#'+key+'"'),key)
 assert(routeViews.exam(0).includes('href="#bank/0"'))
 assert.equal(algorithmCatalog().split('class="catalog-item"').length-1,Object.keys(studies).length)
 for(const s of Object.values(studies))assert.ok(algorithmCatalog().includes(simHref(s,s.topics[0])),s.title)
 assert.match(home(1),/Резервная копия/)
 assert.match(home(1),/data-act="export"/)
 assert.match(home(1),/data-act="import"/)
 assert.deepEqual([topic.length,cards.length,oral.length,allLessons.length,labs.length,lectures.length,allSteps.length].join(','),'11,163,134,38,64,11,36')
 assert.equal(briefs.length,11)
 for(let row of briefs)assert.equal(row.length,5)
 assert.equal(new Set(allLessons.map(l=>l.url)).size,38)
 let count=0
 for(let [key,fn] of Object.entries(routeViews)){
  const max=({theory:bookNames.length,bank:11,plan:7,topic:11,courses:7,lab:labs.length,exam:11,cards:11})[key]||1
  for(let n=1;n<=max;n++){
   id=n;route=key;let s=fn(n).replace(/src="data:image\/[^"]+"/g,'')
   assert(!/undefined|NaN|href="https?:\/\/[^"]*undefined/.test(s),key+n)
   count++
  }
 }
 assert.equal(notes.length,1134)
 assert.equal(practiceCards.length,142)
 assert.equal(topic.flatMap(t=>t.concepts).length,cards.length-cardAliases.size)
 for(const [old,id] of cardAliases){
  assert.equal(cards[old].t,cards[id].t)
  assert(!practiceCards.includes(cards[old]))
  assert(practiceCards.includes(cards[id]))
  assert(flashPanel(cards[id]).includes(esc(topicNotes[old][0])))
 }
 data['due-126']={v:2,at:3}
 data['due-152']={v:1,at:2}
 assert.equal(get('due-152'),2)
 data['err-card-126']={v:true,at:1}
 data['err-card-152']={v:true,at:2}
 assert.equal(mistakes().filter(([key])=>key==='err-card-152'||key==='err-card-126').length,1)
 set('err-card-152',false)
 assert(!get('err-card-126'))
 for(const k of ['due-126','due-152','err-card-126','err-card-152'])delete data[k]
 findItems('TIMESTAMP')
 const hits=[...$('#hits').innerHTML.matchAll(/class="hit" href="([^"]+)"/g)].map(m=>m[1])
 assert(hits.includes('#topic/3/c152')&&!hits.includes('#topic/3/c126'))
 assert.equal(new Set(hits).size,hits.length)
 assert.equal(cards[158].t,8)
 assert(cards.slice(158).every(c=>practiceCards.includes(c)))
 assert([139,140,114,115].every(i=>!practiceCards.includes(cards[i])))
 assert.equal(cards[150].t,2)
 assert.match(slidePanel(1,1),/Стиль сайта/)
 assert.match(confBar(),/Сомневаюсь/)
 assert(practiceCards.every(c=>!flashPanel(c,true).includes('Маятин')))
 assert(practiceCards.includes(cards[6]))
 assert(!flashPanel(cards[6],true).includes('Сильная сущность'))
 assert(flashPanel(cards[6]).includes('Сильная сущность'))
 data['due-116']={v:1,at:1}
 assert(!due().length)
 for(let n=0;n<=11;n++){
  newDrill(n)
  assert(drill.queue.length&&drill.queue.every(c=>practiceCards.includes(c)))
 }
 delete data['due-116']
 assert.equal(manuscript.length,1714)
 assert.equal(lectureStarts.length,11)
 assert.equal(A.slides.length,11)
 assert.equal(A.slides.flat().length,254)
 assert.equal(slideText.length,11)
 assert.equal(Object.keys(A.refs).length,11)
 assert.deepEqual(slideText.map(deck=>deck.length),A.slides.map(deck=>deck.length))
 assert.equal(Object.keys(A.figures).length,42)
 assert.equal(terms.length>=100,true)
 assert.equal(termAliases.size,terms.reduce((n,[v])=>n+v.split(' / ').length,0))
 assert.equal(arangoTasks.length,16)
 assert(arangoTasks.every(v=>v.length===4&&v.every(Boolean)))
 assert.match(courseView(7),/id="a609"/)
 findItems('594');assert.match($('#hits').innerHTML,/#courses\/7\/a594/)
 assert.equal(allTitles.length,cards.length)
 assert.equal(new Set(allTitles).size,cards.length)
 assert.deepEqual(checkQuestions.map(q=>q.row),notes.flatMap((s,i)=>s.startsWith('- [ ] ')?[i+1]:[]))
 const headers=notes.flatMap((s,i)=>/^### (?!Проверь себя|Источники)/.test(s)?[i+1]:[])
 assert.equal(headers.length,66)
 assert(headers.every(n=>noteTopics.flat().includes(n)))
 assert(noteTopics.flat().every(n=>headers.includes(n)))
 assert.equal(checkQuestions.length,58)
 assert.equal(cases.length,22)
 assert.equal(primaryPool.length,128)
 assert(oral.every((q,i)=>q.id===i&&q.q&&q.ans&&q.follow&&q.more))
 for(let i=0;i<100;i++){
  const full=selectTicket(0,'full'),short=selectTicket(0,'short'),practice=selectTicket(0,'practice')
  assert.equal(new Set(full.map(q=>q.t)).size,11)
  assert(full.every(q=>!q.optional))
  assert.equal(short.length,3);assert.equal(short.filter(q=>q.practical).length,1)
  assert.equal(practice.length,5);assert(practice.every(q=>q.practical))
  for(let n=1;n<=11;n++){
   const targeted=selectTicket(n,'full')
   assert(targeted.every(q=>q.t===n&&!q.optional))
   assert.equal(new Set(targeted.map(q=>q.id)).size,3)
  }
 }
 assert.equal(guides.length,36)
 for(const [i,d] of days.entries())assert.equal(guides.filter(g=>g.day===i+1).length,d.tasks.length)
 const pages=bookNames.map((_,i)=>theoryView(i+1))
 function checkLinks(html){
  for(const [,n,part] of html.matchAll(/href="#theory\/(\d+)\/([ngas]\d+)"/g)){
   if(part[0]==='s')assert(A.slides[n-11][+part.slice(1)-1],part)
   else assert(pages[n-1].includes('id="'+part+'"'),n+'/'+part)
  }
 }
 assert.equal(pages.length,24)
 assert(!RAW.knowledge.includes('{{kb:'))
 assert.equal(definitions.size,26)
 for(const c of cards.filter(c=>c.t===10||c.t===11&&!c.sourceOnly||c.id===158)){
  const def=definitions.get(c.id)
  assert(def,c.name)
  const html=flashPanel(c,practiceSource(c))
  if(def.rows.length){
   assert(html.includes('Из нового конспекта'))
   assert(!html.includes('Из конспекта к рубежке'))
   for(const n of def.rows){
    assert.equal(RAW.kbQuotes[n],kbSource[n-1])
    assert(html.includes('10_KB.md?plain=1#L'+n+'"'))
    for(const cell of kbSource[n-1].split('|').filter(s=>s.trim()))assert(html.includes(inlineText(cell.trim())))
   }
  }else{
   assert(html.includes('По материалам ')&&html.includes(esc(def.ru)))
   assert(def.quote&&html.includes(esc(def.quote)))
  }
  for(const key of def.keys)assert(html.includes(resource(key)[1]))
 }
 for(const [,n] of pages[21].matchAll(/10_KB\.md\?plain=1#L(\d+)">строка /g)){
  assert(pages[21].includes(inlineText(kbSource[n-1])),n)
 }
 assert(pages[21].includes('10_KB.md?plain=1#L28"'))
 assert.match(pages[21],/ex:facultyIT/)
 assert.match(flashPanel(cards[139]),/Маятин · дополнительно/)
 assert.match(flashPanel(cards[158]),/По материалам NIST/)
 for(const s of supplements){
  assert(topicView(s.t).includes('href="#theory/'+s.book+'"'))
  assert(pages[s.book-1].includes('href="#cards/'+s.t+'"'))
  for(const n of s.sections)assert(pages[s.book-1].includes('id="a'+n+'"'))
 }
 assert.match(pages[21],/К1234/)
 assert.match(pages[21],/Маятину/)
 assert.match(pages[22],/NO_DATA_FOUND/)
 assert.match(pages[23],/кардиологии/)
 for(const c of cards.filter(c=>c.source.startsWith('+'))){
  const card=flashPanel(c,true)
  assert(card.includes('#theory/'+supplementFor(c.t).book+'/a'))
  checkLinks(card)
 }
 findItems('ведомость открыта')
 assert.match($('#hits').innerHTML,/#theory\/22\/a/)
 checkLinks($('#hits').innerHTML)
 for(const page of pages)checkLinks(page)
 for(let i=1;i<=7;i++)checkLinks(home(i))
 checkLinks(bank(0))
 for(let i=0;i<6;i++)assert(!pathExplorer(i).includes('undefined'))
 for(const g of guides)for(const url of g.refs)assert(guideName(url)&&routeViews[url.split('/')[0]],url)
 for(const row of checkQuestions)assert(pages[+noteUrl(row.row).split('/')[1]-1].includes(esc(row.ans)),row.q)
 for(const t of topic){
  assert.equal(excerpts[t.id-1].length,t.concepts.filter(c=>!c.sourceOnly&&!c.extra).length)
  const page=topicView(t.id)
  checkLinks(page)
  for(const path of ['bank','exam','cards'])assert.equal(page.split('href="#'+path+'/'+t.id+'"').length,2)
  assert([...t.questions,...cases.filter(q=>q.t===t.id),...checkQuestions.filter(q=>q.t===t.id)].every(q=>oral.some(x=>x.t===t.id&&x.q===q.q)))
  assert(t.concepts.every(c=>c.source&&(c.sourceOnly?excerptPanel(c):c.ex&&c.strict&&c.plain)))
  assert(t.questions.every(q=>q.q&&q.ans&&q.follow&&q.more))
  assert(t.labs.every(n=>labs[n-1]))
  assert(t.pdf.every(n=>A.refs[n]))
  const variants=diagram(t.id).split('data-act="diagram:').length-1
  for(let i=0;i<variants;i++)assert(!diagram(t.id,i).includes('undefined'))
 }
 for(const i of [6,7])for(let n=0;n<(i===6?5:4);n++)assert(!simulateCourse(i,n).includes('undefined'))
 assert(simulateCourse(6,4).includes('<td>tea</td><td>3</td>'))
 assert(simulateCourse(7,1).includes('Пустой результат'))
 assert(allLessons.slice(0,28).every(l=>labs[l.editor-1].answer===l.snippet))
 const click=act=>listeners.click({target:{closest:q=>q==='[data-act]'?{dataset:{act}}:null}})
 location.hash='#topic/6';render()
 click('diagram:1');click('toggle:topic-6')
 assert($('#root').innerHTML.includes(diagram(6,1)))
 location.hash='#courses/6';render()
 assert($('#root').innerHTML.includes(simulateCourse(6,0)))
 click('simulate:4');click('toggle:lesson-6-39')
 assert($('#root').innerHTML.includes(simulateCourse(6,4)))
 location.hash='#courses/7';render()
 assert($('#root').innerHTML.includes(simulateCourse(7,0)))
 assert($('#errorCount').hidden)
 set('err-lab-1',true);assert.equal(Number($('#errorCount').textContent),1)
 set('err-lab-1',false);assert($('#errorCount').hidden)
 route='cards';id=1;newDrill(1);drill.shown=true;rateCard(0);rateCard(1)
 assert.equal(mistakes().length,1)
 assert.equal(Number($('#errorCount').textContent),1)
 assert(!$('#errorCount').hidden)
 route='exam';id=0;newExam(0)
 for(let j=0;j<11;j++){exam.phase=3;$('#draft').value='Мой ответ '+j;rateExam(j?2:1)}
 assert.equal(get('exam-0'),'21 / 22')
 assert.equal(mistakes().length,2)
 assert.equal(Number($('#errorCount').textContent),2)
 assert(flashPanel(cards[6]).includes('множество допустимых значений атрибута'))
 assert(flashPanel(cards[7]).includes('Студент — паспорт'))
 assert(flashPanel(cards[7]).includes('Студенты — дисциплины'))
 findItems('однотипных объектов')
 assert($('#hits').innerHTML.includes('#theory/1/n82'))
 checkLinks($('#hits').innerHTML)
 findItems('термин')
 checkLinks($('#hits').innerHTML)
 findItems('GIN');assert($('#hits').innerHTML.includes('all_lectures.md'))
 let out;download=(name,s)=>out=s
 set('task-1-0',true);set('note-1','Личные тезисы');set('sql-2',"SELECT 'данные'");set('lesson-6-39',true)
 const keys=Object.keys(data).length;backup()
 const file={size:out.length,text:async()=>out}
 data={};await restore(file)
 assert.equal(Object.keys(data).length,keys)
 assert(done('task-1-0')&&done('lesson-6-39'))
 assert.equal(get('note-1'),'Личные тезисы')
 assert.equal(get('sql-2'),"SELECT 'данные'")
 assert.equal(get('exam-0'),'21 / 22')
 assert.equal(mistakes().length,2)
 data['note-1']={v:'Более новая запись',at:stamp()+1000};await restore(file)
 assert.equal(get('note-1'),'Более новая запись')
 const write=localStorage.setItem
 localStorage.setItem=()=>{throw Error('Storage full')}
 set('note-1','Без сохранения')
 assert.equal($('#saveStatus').textContent,'Без автосохранения')
 await restore(file)
 assert($('#toast').textContent.includes('только в этой вкладке'))
 localStorage.setItem=write
 save()
 assert.equal($('#saveStatus').textContent,'Прогресс на устройстве')
 await restore({size:2,text:async()=>'{}'});assert($('#toast').textContent.includes('не подошёл'));clearTimeout(alarm)
 assert.equal(JSON.parse(localStorage.getItem(storageKey))['note-1'].v,'Без сохранения')
 const fromAnotherTab=JSON.parse(localStorage.getItem(storageKey))
 fromAnotherTab['note-global']={v:'Вторая вкладка',at:stamp()+10}
 localStorage.setItem(storageKey,JSON.stringify(fromAnotherTab))
 set('task-1-0',false)
 assert.equal(JSON.parse(localStorage.getItem(storageKey))['note-global'].v,'Вторая вкладка')
 assert.equal(JSON.parse(localStorage.getItem(storageKey))['task-1-0'].v,false)
 const prior=JSON.stringify(data)
 const bad={format:storageKey,data:{'task-1-0':{v:false,at:stamp()+1000},'invalid':{v:true,at:1}}}
 await restore({size:200,text:async()=>JSON.stringify(bad)})
 assert.equal(JSON.stringify(data),prior);clearTimeout(alarm)
 console.log('OK · 66 разделов, 58 вопросов конспекта, 36 разборов, варианты билетов, локальное сохранение')
 console.log('OK · '+count+' вариантов страниц, диаграммы, поиск, экзамен, перенос прогресса и конфликт дат')
 return {fixtures:[...A.blobs,RAW.schema,RAW.extra],scenarios:labs,worker:A.worker}
})()
`
async function main(){
 const {fixtures,scenarios,worker}=await vm.runInNewContext(program+check,env)
 // Emulate the browser globals used by the embedded classic Web Worker.
 const setup=`const {parentPort}=require('node:worker_threads')
 globalThis.self=globalThis
 globalThis.location=new URL('blob:null/local-worker')
 globalThis.WorkerGlobalScope=class{}
 globalThis.importScripts=()=>{}
 globalThis.postMessage=m=>parentPort.postMessage(m)
 globalThis.process=undefined
 parentPort.on('message', data=>self.onmessage({data}));
 `
 const w=new Worker(setup+'\n'+Buffer.from(worker,'base64').toString('utf8'),{eval:true})
 const ask=(data,allow=false)=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Worker timeout')),60000)
  function fail(e){clearTimeout(timer);reject(e)}
  w.once('error',fail)
  w.once('message',reply=>{clearTimeout(timer);w.off('error',fail);if('error' in reply&&!allow)reject(Error(reply.error));else resolve(reply)})
  w.postMessage(data)
 })
 try{
  const {ready,version}=await ask({init:fixtures});assert(ready)
  const kbSQL=[...kbSource.join('\n').matchAll(/```sql\n([\s\S]+?)```/g)].map(m=>m[1])
  assert.equal(kbSQL.length,3)
  const kbTest=await ask({sql:`BEGIN;
   CREATE TEMP TABLE students(student_id int, name text, group_id text, birth_date date);
   CREATE TEMP TABLE groups(group_id text, faculty text);
   CREATE TEMP TABLE enrollments(student_id int, course text);
   INSERT INTO students VALUES (42,'Аня','К1234',(current_date - interval '20 years')::date);
   INSERT INTO groups VALUES ('К1234','ИТ');
   INSERT INTO enrollments VALUES (42,'Python');
   ${kbSQL.join('\n')}
   ROLLBACK;`})
  assert.deepEqual(kbTest.result.flatMap(r=>r.rows),[['Аня','ИТ'],['Аня'],['20']])
  for(const l of scenarios){
   const {test,result}=await ask({sql:l.answer,ref:l.demo?null:l.answer})
   if(!l.demo)assert(test,l.name)
   if(l.id===21)assert.deepEqual(result.flatMap(r=>r.rows),[[11,900,910],[3010],[3000],[3010]])
   if(l.id===22)assert.deepEqual(result.flatMap(r=>r.rows),[['105.00'],['paid']])
   if(l.id===56)assert.deepEqual(result[0].rows[0].filter((x,i)=>i%2===1),['jsonb','text'])
   if(l.id===58)assert.deepEqual(result[0].rows,[[false,true]])
   if(l.id===59)assert.deepEqual(result[0].rows,[[11,'app',true],[13,'app',true]])
   if(l.id===60)assert.deepEqual(result[0].rows,[[11,false,true,'string','app'],[14,false,true,'null',null],[16,false,false,null,null],[99,true,null,null,null]])
   if(l.id===61)assert.equal(result[0].rows.length,3)
   if(l.id===62)assert.deepEqual(result.at(-1).rows,[['2']])
   if(l.id===64)assert.equal(result[0].rows.filter(row=>!row[1]).length,1)
   if(l.id===2)assert.deepEqual(result[0].rows,[[11,'app'],[13,'app']])
  }
  const ref='select * from clients order by id'
  assert(!(await ask({sql:'select * from clients',ref})).test)
  const wrong=await ask({sql:'select * from clients where id<=4 order by id',ref})
  assert(!wrong.test&&wrong.second)
  assert((await ask({sql:'select * from missing',ref},true)).error.includes('42P01'))
  await ask({sql:"update clients set name='x' where id=1;"})
  assert.equal((await ask({sql:ref,ref})).got.rows[0][1],'Ира')
  assert.equal((await ask({sql:ref})).result[0].rows[0][1],'x')
  console.log('OK · PostgreSQL '+version+', 3 запроса из билета 10, 16 проверяемых задач, 7 экспериментов, 28 запросов из уроков и 11 запросов JSONB, отрицательные тесты')
 }finally{await w.terminate()}
}
main().catch(e=>{console.error(e.message,e.stack?.slice(-700));process.exitCode=1})
