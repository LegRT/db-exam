'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const A=JSON.parse($('#assets').textContent)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icon=(k,s=20)=>`<svg aria-hidden="true" class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${A.icons[k]||A.icons.BookOpen}</svg>`
const tag=(t,c='')=>`<span class="tag ${c}">${t}</span>`
const link=(route,title,c='btn',ic='')=>`<a class="${c}" href="#${route}">${ic?icon(ic):''}${title}</a>`
const ext=(url,t,c='textlink')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="${c}">${esc(t)} ${icon('ArrowUpRight')}</a>`
const btn=(a,t,c='btn',ic='',more='')=>`<button class="${c}" data-act="${a}" ${more}>${ic?icon(ic):''}${t}</button>`
const fold=(title,body,open=false,cl='')=>`<details class="${cl}" ${open?'open':''}><summary>${title}</summary><div>${body}</div></details>`
const panel=(body,cl='')=>`<section class="panel ${cl}">${body}</section>`
const callout=(s,c='')=>`<div class="notice ${c}">${s}</div>`
const isLight=()=>typeof document!=='undefined'&&document.documentElement?.dataset?.theme==='light'
const plural=(n,a,b,c)=>{const m=Math.abs(n)%100,k=m%10;return n+' '+(m>10&&m<20?c:k>1&&k<5?b:k===1?a:c)}
const mascot=(id,cls='',alt='')=>A.chiks?.[id]?`<img class="mascot ${cls}" src="data:image/svg+xml;base64,${A.chiks[id]}" alt="${esc(alt)}" decoding="async">`:''
const lead=(title,desc='',cap='')=>`<div class="head">${cap?'<div class="eyebrow">'+cap+'</div>':''}<h1>${title}</h1>${desc?'<p>'+desc+'</p>':''}</div>`
const lines=t=>t.trim().split('\n').filter(Boolean).map(l=>l.split('|').map(v=>v.replaceAll('\\n','\n')))
const ids=t=>t.split(',').map(Number),pad=i=>String(i).padStart(2,'0')
const topic=[],cards=[],oral=[]
let tp
for(const [a,b,c,d,e,f,g] of lines([RAW['topics-a'],...Array.from({length:8},(_,i)=>RAW['topic'+(i+4)])].join('\n'))){
 if(a[0]==='@'){tp={id:topic.length+1,title:a.slice(1),short:b,goal:c,ranges:d.split(','),pdf:ids(e),docs:f.split(','),labs:ids(g),concepts:[],questions:[]};topic.push(tp)}
 else if(a[0]==='*')tp.project=[a.slice(1),b,c]
 else if(a[0]==='!')tp.trap=[a.slice(1),b]
 else if(a[0]==='?'){const item={t:tp.id,q:a.slice(1),ans:b,follow:c,more:d,id:oral.length};tp.questions.push(item);oral.push(item)}
 else{const item={t:tp.id,name:a,plain:b,strict:c,ex:d,id:cards.length};tp.concepts.push(item);cards.push(item)}
}
const days=RAW.days.split(/\n\n+/).map(block=>{const [head,...tasks]=lines(block);return {title:head[0],goal:head[1],topics:ids(head[2]),tasks,mins:tasks.reduce((a,b)=>a+Number(b[0]),0)}})
const courses=[]
let section
for(const [id,title,prompt,codeText,solution,labId] of lines(RAW.courses+'\n'+RAW.nosql)){
 if(id[0]==='@'){section={id:+id.slice(1),title,kind:prompt,topics:ids(codeText),lessons:[]};courses.push(section)}
 else section.lessons.push({title,prompt,snippet:codeText,solution,lab:+labId,url:'https://sqlwars.ru/course/'+section.id+(+id?'?lessonId='+id:''),key:section.id+'-'+id})
}
const labs=lines(RAW.labs).map(([t,name,task,hint,answer,mode],i)=>({id:i+1,t:+t,name,task,hint,answer,demo:mode==='demo'}))
const lectures=lines(RAW.lectures),docs=Object.fromEntries(lines(RAW.sources).map(([id,...r])=>[id,r]))
const repo='https://github.com/A1bic/database_lectures', commit='1be8802af0e4a8900bc35077428ce3f65e872e82'
const ghLines=range=>repo+'/blob/'+commit+'/all_lectures.md?plain=1#L'+String(range).replace('-','-L')
const ghPdf=n=>repo+'/blob/'+commit+'/'+A.refs[n]
const resource=k=>docs[k]||['PG · '+k.replace(/^sql-/,'').replaceAll('-',' ').toUpperCase(),'https://www.postgresql.org/docs/19/'+k+'.html']
const linksFor=keys=>`<div class="links">${keys.map(k=>{const [t,url]=resource(k);return ext(url,t)}).join('')}</div>`
const code=s=>`<pre><code>${esc(s).replace(/(&#39;.*?&#39;|&quot;.*?&quot;)|\b(SELECT|FROM|UPDATE|BY|INTO|WITH|WHERE|INSERT|CREATE|TABLE|AS|IN|GROUP|JOIN|ON|BEGIN|ORDER|LIMIT|ROLLBACK|VALUES|AND|NOT|NULL|OVER|PARTITION|LEFT|OUTER|SORT|FILTER|RETURN|COLLECT|FOR|OUTBOUND|INBOUND|LET|END|DISTINCT|HAVING|EXPLAIN|INDEX|USING)\b/g,(a,b)=>'<span class="'+(b?'literal':'kw')+'">'+a+'</span>')}</code></pre>`
const tab=(head,rows,opts='')=>`<div class="scroll"><table class="${opts}"><thead><tr>${head.map(h=>'<th>'+esc(h)+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+(v===null?'<span class="muted">NULL</span>':esc(typeof v==='object'?JSON.stringify(v):v))+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const topicsIcon=['Boxes','Layers','Table2','GitBranch','KeyRound','RefreshCw','BarChart3','ShieldCheck','Network','Brain','Code2']
const dayNames=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'],shortDays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
const stamp=()=>Date.now(),dateKey=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const today=()=>Math.min(7,Math.max(1,dateKey()-Date.UTC(2026,11,21)/86400000+1))
const fmt=m=>[Math.floor(m/60)?Math.floor(m/60)+' ч':'',m%60?m%60+' мин':''].filter(Boolean).join(' ')
const storageKey='db-prep-2026-v1'
let data={},persist=true,alarm,route='',id=0,anchor='',lastModal='',cacheSearch=''
try{data=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{persist=false}
// The retired connection used its own credential store, separate from study records.
function retireConnection(){
 const key=storageKey+'-sync'
 try{
  if(!localStorage.getItem(key+'-active')&&!localStorage.getItem(key+'-owner'))return
  localStorage.removeItem(key+'-active')
  const removal=indexedDB.deleteDatabase(key)
  removal.onsuccess=()=>{try{localStorage.removeItem(key+'-owner')}catch{}}
 }catch{}
}
retireConnection()
function save(){
 const previous=persist
 try{
  // Preserve newer entries saved by another open tab.
  const stored=localStorage.getItem(storageKey)
  if(stored){
   try{data=mergeState(data,validProgress({format:storageKey,data:JSON.parse(stored)})).merged}catch{}
  }
  localStorage.setItem(storageKey,JSON.stringify(data));persist=true
 }
 catch{persist=false;toast('Хранилище недоступно. Экспортируй прогресс перед закрытием.')}
 if(previous!==persist)updateSaveStatus()
}
// Keep the original IDs in backups. Read the newest review of each merged card.
const mergedCards=new Map([[151,[125]],[152,[126]],[35,[127,148]],[90,[149]],[156,[136]],[157,[138]]])
const cardAliases=new Map(),progressAliases=new Map()
for(const [id,old] of mergedCards){
 for(const other of old)cardAliases.set(other,id)
 for(const prefix of ['due-','err-card-']){
  const keys=[id,...old].map(i=>prefix+i)
  for(const key of keys)progressAliases.set(key,keys)
 }
}
function progressEntry(key){
 const keys=progressAliases.get(key)
 if(!keys)return data[key]
 return keys.reduce((best,k)=>data[k]&&(!best||data[k].at>best.at)?data[k]:best,undefined)
}
const get=(k,def='')=>progressEntry(k)?.v??def
function set(k,v){
 k=progressAliases.get(k)?.[0]??k
 data[k]={v,at:Math.max(stamp(),(progressEntry(k)?.at||0)+1)};save()
 if(k.startsWith('err-'))updateErrorCount()
}
const done=k=>get(k)===true
const numDone=keys=>keys.filter(done).length
const allSteps=days.flatMap((d,i)=>d.tasks.map((_,j)=>'task-'+(i+1)+'-'+j))
const allLessons=courses.flatMap(c=>c.lessons)
for(const c of courses.filter(c=>c.id<5))for(const l of c.lessons){
 l.editor=labs.length+1
 labs.push({id:l.editor,t:c.topics.at(-1)===1?1:3,name:l.title,task:l.prompt,hint:l.solution,answer:l.snippet,demo:true,from:'courses/'+c.id+'/lesson'+l.key})
}
const labScore=()=>labs.filter(l=>!l.demo&&done('lab-'+l.id)).length
const topicScore=()=>topic.filter(t=>done('topic-'+t.id)).length
const due=()=>practiceCards.filter(c=>get('due-'+c.id,Infinity)<=stamp())
function mistakes(){
 const keys=new Set(Object.keys(data).filter(k=>k.startsWith('err-')).map(k=>progressAliases.get(k)?.[0]??k))
 return [...keys].map(k=>[k,progressEntry(k)]).filter(([,d])=>d.v).sort((a,b)=>b[1].at-a[1].at)
}
const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(alarm);alarm=setTimeout(()=>el.classList.remove('show'),3700)}
function download(name,s,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function backup(){download('db-progress-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({format:storageKey,savedAt:stamp(),data},null,2))}
function validProgress(b){
 if(!b||b.format!==storageKey||!b.data||typeof b.data!=='object'||Array.isArray(b.data))throw Error()
 const clean={}
 for(const [k,d] of Object.entries(b.data)){
  if(!/^(task|lab|topic|lesson|err|note|due|streak|sql|exam|mark|answer|daynote|case|qgrade|visit|proof)-[a-z0-9-]+$/.test(k)||!Number.isSafeInteger(d?.at)||d.at<0||!['string','number','boolean'].includes(typeof d.v)||String(d.v).length>150000)throw Error()
  clean[k]={v:d.v,at:d.at}
 }
 return clean
}
function mergeState(local,other){
 const merged={...local}
 let changes=0
 for(const [k,x] of Object.entries(other)){
  const prev=merged[k]
  if(!prev||x.at>prev.at||x.at===prev.at&&JSON.stringify(x.v)>JSON.stringify(prev.v)){
   merged[k]=x;changes++
  }
 }
 return {merged,changes}
}
async function restore(file){
 if(!file)return
 try{
  if(file.size>5e6)throw Error()
  const b=JSON.parse(await file.text())
  const {merged,changes}=mergeState(data,validProgress(b))
  data=merged;save();render()
  toast('Обновлено записей — '+changes+(persist?'':'. Данные только в этой вкладке. Экспортируй прогресс перед закрытием.'))
 }catch{toast('Файл не подошёл. Выбери JSON из этого тренажёра.')}
}
function toggle(k,title='Изучено',no='Отметить изученным'){
 return btn('toggle:'+k,done(k)?title:no,done(k)?'btn positive':'btn',done(k)?'Check':'CircleCheck','aria-pressed="'+done(k)+'"')
}
function flashPanel(c,training=false){return guidedCard(c,training)}
function originalCard(c,training=false){
 const excerpt=excerptPanel(c,training)
 const extra=c.sourceOnly?'':`<label>Пояснение</label><p>${esc(c.plain)}</p><div class="strict"><label>Подробнее</label><p>${esc(c.strict)}</p></div>${callout('<b>На практике</b><p>'+esc(c.ex)+'</p>','teal')}`
 if(c.id===17)return extra+fold('Исходная строка конспекта и ссылка на слайд',excerpt)
 if(definitions.has(c.id)){
  const definition=definitionPanel(c)
  if(c.sourceOnly)return definition
  const more=c.source.startsWith('+')?'<div class="wrap mt">'+excerpt+'</div>':fold('Сверить с материалами курса',excerpt)
  return definition+fold('Пояснение и пример тренажёра',extra,!training)+more
 }
 if(c.sourceOnly)return excerpt
 // These examples repeat material marked as exclusive to the other lecture stream.
 const onlySource=training&&['20-21','82-83,149','898-900'].includes(c.source.split('@')[0])
 if(onlySource)return excerpt
 return c.source.startsWith('-')?'<div class="wrap mb">'+tag('Дополнение тренажёра','gray')+excerpt+'</div>'+extra:excerpt+fold('Пояснение и пример тренажёра',extra,!training)
}
const indicator=(val,total)=>`<div class="meter"><b style="width:${val/total*100}%"></b></div>`
const listing=(list,active,route)=>list.map((t,i)=>link(route+'/'+(i+1),'<b>'+pad(i+1)+'</b>'+esc(t),'rail '+(i+1===active?'sel':''))).join('')
const examToday=()=>dateKey()>=Date.UTC(2026,11,28)/86400000
