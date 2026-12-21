// Run from the project directory with Node.js 24. All fixtures and assets are local.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {Worker}=require('node:worker_threads')
const html=fs.readFileSync('index.html','utf8')
const packed=html.split('id="assets">')[1].split('</script>')[0]
const program=html.split('<script>').pop().split('</script>')[0]
const els={},listeners={}
function el(q){return els[q]??={innerHTML:'',value:'',classList:{add(){},remove(){},contains(){return false}},style:{},scrollIntoView(){},textContent:q==='#assets'?packed:''}}
const env={console,assert,listeners,crypto:globalThis.crypto,structuredClone,TextEncoder,TextDecoder,AbortController,atob,btoa,document:{querySelector:el,querySelectorAll:()=>[],addEventListener(type,fn){listeners[type]=fn}},localStorage:{getItem(){},setItem(){}},location:{hash:''},window:{scrollTo(){},addEventListener(){}},clearInterval,clearTimeout,setInterval,setTimeout,URL,Blob}
const check=String.raw`
;(async()=>{
 assert.deepEqual([topic.length,cards.length,oral.length,allLessons.length,labs.length,lectures.length,allSteps.length].join(','),'11,150,124,38,62,11,36')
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
 assert.equal(practiceCards.length,131)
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
 assert.equal(primaryPool.length,118)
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
 for(const page of pages)checkLinks(page)
 for(let i=1;i<=7;i++)checkLinks(home(i))
 checkLinks(bank(0))
 for(let i=0;i<6;i++)assert(!pathExplorer(i).includes('undefined'))
 for(const g of guides)for(const url of g.refs)assert(guideName(url)&&routeViews[url.split('/')[0]],url)
 for(const row of checkQuestions)assert(pages[+noteUrl(row.row).split('/')[1]-1].includes(esc(row.ans)),row.q)
 for(const t of topic){
  assert.equal(excerpts[t.id-1].length,t.concepts.filter(c=>!c.sourceOnly).length)
  checkLinks(topicView(t.id))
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
 route='transfer'
 let server=null,puts=0,privateRepo=true,injectedConflict=false,breakConnection=false,foreign=false
 const profile={id:37,login:'UnitTest'}
 const gh={token:'dummy-only-for-local-simulation',uid:37,rid:104,login:'UnitTest'}
 const seal=await wrapLogin(gh)
 assert.equal(seal.key.extractable,false)
 assert.equal((await readLogin(structuredClone(seal))).token,gh.token)
 const response=(status,v)=>({status,ok:status>=200&&status<300,json:async()=>v})
 globalThis.fetch=async (url,options)=>{
  if(breakConnection)throw new TypeError('offline')
  assert.equal(options.credentials,'omit')
  assert.equal(options.redirect,'error')
  assert.equal(options.headers.Authorization,'Bearer '+gh.token)
  if(url==='https://api.github.com/user')return response(200,profile)
  const base='https://api.github.com/repos/UnitTest/db-exam-progress'
  if(url===base)return response(200,{owner:{id:foreign?99:37},id:104,full_name:'UnitTest/db-exam-progress',private:privateRepo,visibility:privateRepo?'private':'public'})
  assert.equal(url,base+'/contents/study-v1.json')
  if(options.method==='GET')return server?response(200,{...server}):response(404,{})
  const body=JSON.parse(options.body)
  assert.equal(body.sha,server?.sha)
  if(injectedConflict){
   injectedConflict=false
   server.content=encodeProgress({...decodeProgress(server),'err-lab-3':{v:true,at:89}});server.sha='changed'
   return response(409,{})
  }
  server={type:'file',name:progressFile,encoding:'base64',sha:String(++puts),content:body.content}
  return response(200,{})
 }
 data={'task-1-0':{v:true,at:10},'note-1':{v:'Тест 🎓',at:10}}
 await exchange(gh);assert.equal(puts,1)
 data={'task-1-0':{v:false,at:11},'sql-5':{v:'SELECT 5',at:13}}
 injectedConflict=true
 await exchange(gh);assert.equal(puts,2);assert.equal(get('note-1'),'Тест 🎓')
 assert.equal(get('task-1-0'),false);assert.equal(get('err-lab-3'),true)
 data={};await exchange(gh);assert.equal(get('sql-5'),'SELECT 5');assert.equal(puts,2)
 set('note-1','Локально')
 privateRepo=false;await assert.rejects(exchange(gh));privateRepo=true
 foreign=true;await assert.rejects(exchange(gh));foreign=false
 breakConnection=true;await assert.rejects(exchange(gh));breakConnection=false
 assert.equal(puts,2)
 await exchange(gh);assert.equal(decodeProgress(server)['note-1'].v,'Локально');assert.equal(puts,3)
 server.content='invalid!!'
 await assert.rejects(exchange(gh))
 await assert.rejects(exchange({...gh,rid:99}));assert.equal(puts,3)
 backup();assert(!out.includes(gh.token))
 console.log('OK · 66 разделов, 58 вопросов конспекта, 36 разборов, варианты билетов, симуляция GitHub на двух устройствах')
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
  for(const l of scenarios){
   const {test,result}=await ask({sql:l.answer,ref:l.demo?null:l.answer})
   if(!l.demo)assert(test,l.name)
   if(l.id===54)assert.deepEqual(result[0].rows[0].filter((x,i)=>i%2===1),['jsonb','text'])
   if(l.id===56)assert.deepEqual(result[0].rows,[[false,true]])
   if(l.id===57)assert.deepEqual(result[0].rows,[[11,'app',true],[13,'app',true]])
   if(l.id===58)assert.deepEqual(result[0].rows,[[11,false,true,'string','app'],[14,false,true,'null',null],[16,false,false,null,null],[99,true,null,null,null]])
   if(l.id===59)assert.equal(result[0].rows.length,3)
   if(l.id===60)assert.deepEqual(result.at(-1).rows,[['2']])
   if(l.id===62)assert.equal(result[0].rows.filter(row=>!row[1]).length,1)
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
  console.log('OK · PostgreSQL '+version+', 16 проверяемых задач, 7 экспериментов, 28 запросов из уроков и 11 запросов JSONB, отрицательные тесты')
 }finally{await w.terminate()}
}
main().catch(e=>{console.error(e.message,e.stack?.slice(-700));process.exitCode=1})
