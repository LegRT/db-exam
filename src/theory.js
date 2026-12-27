// Source line numbers stay stable so links, excerpts and search point to the same text.
const notes=RAW.notes.split('\n')
const noteStarts=[1,140,280,414,503,612,718,821,932,1075]
const noteTopics=[
 [18,26,40,66,77,142,163,1079],[95,112,122,1045,1087],
 [142,163,180,188,197,210,237,245,254,284,294,301,310,337,370,386,794],
 [420,429,439,451,464,254],[505,512,538,545,575],
 [614,634,642,667,682,701],[370,720,734,770,784,794,801],
 [823,831,853,871,896,902],[934,941,973,993,1002,1010,1034,1045,1051],
 [1108],[911,596]
]
// Each entry holds note ranges (g = lecture text) and an optional @lecture.slide.
const excerpts=RAW.excerpts.split('\n').map(s=>s.split(' '))
for(const t of topic)t.concepts.forEach((card,i)=>card.source=excerpts[t.id-1][i])
// Append after all original cards to keep the ids in progress files and error journals stable.
for(const [num,name,source] of lines(RAW.recall)){
 const card={t:+num,id:cards.length,name,source,sourceOnly:true}
 topic[card.t-1].concepts.push(card)
 cards.push(card)
}
if(RAW['extra-cards']){
 for(const [num,name,plain,strict,ex,source] of lines(RAW['extra-cards'])){
  const card={t:+num,id:cards.length,name,plain,strict,ex,source,extra:true}
  topic[card.t-1].concepts.push(card)
  cards.push(card)
 }
}
// Keep all original IDs for notes, bookmarks and saved progress.
const mayatinRanges=[[538,544],[596,602],[701,709],[902,910],[966,971],[1045,1065],[1075,1127]]
function practiceLine(line,n){
 if(mayatinRanges.some(([a,b])=>n>=a&&n<=b))return ''
 const text=cleanText(line)
 const marker=text.indexOf('[Маятин]')
 if(marker<0)return line
 const common=text.slice(0,marker).trim()
 return /[а-яё]/i.test(common)?common.replace(/;$/,'.'):''
}
const noteUrl=n=>'theory/'+noteStarts.filter(i=>i<=n).length+'/n'+n
const cleanText=s=>s.replace('[домену атрибута](#^atr-domen)','домену атрибута').replaceAll('{sql}SELECT','SELECT').replace(/\$([^$\n]+)\$/g,(_,v)=>v.replaceAll('\\sigma','σ').replaceAll('\\cup','∪').replaceAll('\\times','×').replaceAll('\\ge','≥').replaceAll('\\Theta','Θ')).replaceAll('&#91;','[').replace(/\\([_*[\]])/g,'$1')
const plainText=s=>cleanText(s).replace(/^#+\s*/,'').replace(/[*`]/g,'')
function inlineText(s){
 return esc(cleanText(s)).replace(/`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
 (whole,mono,bold,em,title,url)=>mono?'<code>'+mono+'</code>':bold?'<strong>'+bold+'</strong>':em?'<em>'+em+'</em>':'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+'</a>')
}
function renderNotes(rows,start=1,prefix='n'){
 const out=[]
 const mark=i=>' id="'+prefix+(start+i)+'"'
 for(let i=0;i<rows.length;i++){
  const line=rows[i].trim(),attr=mark(i)
  if(!line)continue
  if(line.startsWith('![](')){
   const src=A.figures[line.slice(4,-1)]
   out.push('<img'+attr+' loading="lazy" src="'+src+'" alt="Иллюстрация к строке '+(start+i)+'">')
  }else if(line==='---')out.push('<hr>')
  else if(line.startsWith('>')){
   const text=line.replace(/^>\s*(\[!\w+\])?\s*/,'').replace(/ \^atr-domen$/,'')
   if(text)out.push('<p class="quote"'+attr+'>'+inlineText(text)+'</p>')
  }else if(line.startsWith('```')){
   const block=[]
   while(++i<rows.length&&!rows[i].trim().startsWith('```'))block.push(rows[i])
   out.push('<pre'+attr+'>'+esc(block.join('\n'))+'</pre>')
  }else if(line.startsWith('|')){
   const table=[]
   while(i<rows.length&&rows[i].trim().startsWith('|')){
    const cells=rows[i].trim().replace(/^\||\|$/g,'').split('|')
    if(!cells.every(v=>/^\s*:?-+:?\s*$/.test(v))){
     const cell=table.length?'td':'th'
     table.push('<tr'+mark(i)+'>'+cells.map(s=>'<'+cell+'>'+inlineText(s.trim())+'</'+cell+'>').join('')+'</tr>')
    }
    i++
   }
   i--
   out.push('<div class="scroll"><table>'+table.join('')+'</table></div>')
   if(prefix==='n'&&start+i===108)out.push(fold('Дополнение · файл, объект и аналитическое хранилище',storageComparison()))
  }else if(/^#+\s/.test(line)){
   const h=line.startsWith('###')?'h3':'h2'
   out.push('<'+h+attr+'>'+inlineText(line.replace(/^#+\s+/,''))+'</'+h+'>')
  }else if(/^[-*] |^\d+\. /.test(line)){
   const ordered=/^\d+\. /.test(line),list=ordered?'ol':'ul',items=[]
   while(i<rows.length&&(ordered?/^\d+\. /:/^[-*] /).test(rows[i].trim())){
    const item=rows[i].trim().replace(/^([-*]|\d+\.) /,'').replace(/^\[ \] /,'☐ ')
    if(prefix==='n'&&checkByLine.has(start+i)){items.push('<li'+mark(i)+'>'+checkInline(start+i)+'</li>');i++;continue}
    items.push('<li'+mark(i)+(rows[i].startsWith('  ')?' class="nested"':'')+'>'+inlineText(item)+'</li>')
    i++
   }
   i--
   out.push('<'+list+(ordered?' start="'+parseInt(line,10)+'"':'')+'>'+items.join('')+'</'+list+'>')
   if(prefix==='n'&&start+i===658)out.push('<div class="sim-list">'+link('topic/6/c64','SSI · графы и восемь сценариев','btn')+'</div>'+fold('Как отличить RW, WR и WW',ssiGuide()))
   if(prefix==='n'&&start+i===594)out.push('<div class="sim-list">'+['lsm','memtable','sstable','bloom'].map(k=>link(simHref(studies[k],5),esc(studies[k].title),'btn')).join('')+'</div>')
  }else out.push('<p'+attr+'>'+inlineText(line)+'</p>')
 }
 return out.join('')
}
// Supplement pages follow the original books. A +N reference opens section N in the topic's supplement.
const supplements=[
 {t:10,title:'Базы знаний · от фактов к выводу',intro:'Факты, вывод и графы — из нового конспекта к билету 10. Автор не подтверждает, что это точный перечень вопросов у Мацнева. Векторный поиск и RAG — по презентации 21. Материал Маятина вынесен в конец для самостоятельного чтения.',text:RAW.knowledge,docs:['kb','logic','rdf','rdfs','owl','sparql','rag21','embedding','vector','hnsw','rag','ragpaper']},
 {t:11,title:'Подпрограммы и триггеры в PostgreSQL',intro:'Лекция 10 Мацнева и задачи 21–22. Правила PostgreSQL уточнены по документации. Представления разобраны отдельно в конце.',text:RAW.routines,docs:['xproc','sql-createprocedure','plpgsql-transactions','plpgsql-statements','plpgsql-trigger','xfunc-volatility','sql-createfunction','sql-createtrigger','sql-createview','sql-refreshmaterializedview']},
 {t:8,title:'Атрибутная модель доступа (ABAC)',intro:'Дополнение к моделям доступа по руководству NIST. Пример с чтением карты пациента.',text:RAW.attributes,docs:['abac','rbac']}
].map(({text,...info},i)=>{
 const rows=text.split('\n')
 return {...info,rows,book:noteStarts.length+lectures.length+i+1,sections:rows.flatMap((s,j)=>s.startsWith('## ')?[j+1]:[])}
})
const supplementFor=t=>supplements.find(s=>s.t===t)
const definitions=new Map(lines(RAW.definitions).map(([id,rows,keys,ru,quote])=>
 [+id,{rows:rows?ids(rows):[],keys:keys?keys.split(','):[],ru,quote}]))
function definitionPanel(c){
 const {rows,keys,ru,quote}=definitions.get(c.id)
 const title=rows.length
  ?'Из нового конспекта'+(rows[0]>=682?' · Маятин · дополнительно':' · билет 10')
  :'По материалам '+(docs[keys[0]]?docs[keys[0]][0].split(' · ')[0]:'PostgreSQL')+(practiceSource(c)?'':' · дополнительно')
 const body=rows.length?rows.map(n=>{
  const line=RAW.kbQuotes[n]
  // A glossary row contains two separate cells. Preserve both verbatim.
  const text=line.startsWith('|')?line.split('|').slice(1,-1).map(s=>inlineText(s.trim())).join(' — '):inlineText(line)
  return '<p>'+text+' '+ext(docs.kb[1]+'?plain=1#L'+n,'Строка '+n,'textlink sm')+'</p>'
 }).join(''):'<p>'+esc(ru)+'</p>'+(quote?fold('Фрагмент оригинала на английском','<p lang="en">'+esc(quote)+'</p>'):'')
 return '<div class="excerpt reading"><label>'+esc(title)+'</label>'+body+(keys.length?linksFor(keys):'')+'</div>'
}
function practiceSource(c){
 const selection=c.source.split('@')[0]
 if(selection==='-'||selection.startsWith('g')||selection.startsWith('+'))return true
 return selection.split(',').some(range=>{
  const [a,b=a]=range.split('-').map(Number)
  return notes.slice(a-1,b).some((line,i)=>practiceLine(line,a+i).trim())
 })
}
const practiceCards=cards.filter(practiceSource)
const practiceCount=n=>practiceCards.filter(c=>c.t===n).length
function excerptPanel(c,training=false){
 const [selection,slide]=c.source.split('@')
 if(selection.startsWith('+')){
  const book=supplementFor(c.t),row=book.sections[Number(selection.slice(1))-1]
  return link('theory/'+book.book+'/a'+row,esc(plainText(book.rows[row-1])),'textlink','BookOpen')
 }
 const refs=[],parts=[]
 if(slide){
  const [lecture,page]=slide.split('.').map(Number)
  refs.push(link('theory/'+(10+lecture)+'/s'+page,'Лекция '+lecture+' · слайд '+page,'textlink'))
 }
 if(c.id===6||c.id===7)refs.push(link('theory/12/a'+(c.id===6?231:249),'Дополнение к лекции 2','textlink'))
 if(selection==='-')return refs.join('')
 const fromLecture=selection.startsWith('g'),source=fromLecture?manuscript:notes
 for(const range of selection.replace(/^g/,'').split(',')){
  const [a,b=a]=range.split('-').map(Number)
  refs.push(link(fromLecture?chapterUrl(a):noteUrl(a),(a===b?'Строка ':'Строки ')+range.replace('-','–'),'textlink'))
  let rows=source.slice(a-1,b)
  if(training&&!fromLecture)rows=rows.map((line,i)=>practiceLine(line,a+i))
  // Include column labels even for a single row extracted from the middle of a table.
  if(rows[0].startsWith('|')&&source[a-2]?.startsWith('|')){
   let h=a-2
   while(source[h-1]?.startsWith('|'))h--
   rows.unshift(source[h])
  }
  if(!fromLecture&&a===b&&((a>=101&&a<=108)||(a>=549&&a<=554))&&rows.length===2){
   const fields=line=>line.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim())
   const [head,body]=rows.map(fields)
   if(head.length===body.length){
    parts.push('<dl class="model-fields">'+head.map((h,i)=>'<dt>'+inlineText(h)+'</dt><dd>'+inlineText(body[i])+'</dd>').join('')+'</dl>')
    continue
   }
  }
  parts.push(renderNotes(rows,a,'excerpt'+c.id+'x'+a+'x'))
 }
 const first=parseInt(selection,10)
 const author=!practiceSource(c)?' · Маятин':''
 const title=fromLecture?'Из сводного конспекта лекций':'Из конспекта к рубежке'+author
 return '<div class="excerpt reading"><label>'+title+'</label>'+parts.join('')+'<div class="wrap">'+refs.join('')+'</div></div>'
}
function theoryLinks(n){
 const sections=noteTopics[n-1],book=supplementFor(n)
 const entries=sections.map(k=>link(noteUrl(k),esc(plainText(notes[k-1])),'rail')).join('')
 const lessons=lectures.map(([title,ts],i)=>ids(ts).includes(n)?link('theory/'+(i+11),pad(i+1)+' · '+esc(title),'chip'):'').join('')
 return panel('<div class="split"><h2>Теория по материалам курса</h2><div class="row" style="gap:14px;flex-wrap:wrap"><button type="button" class="textlink" data-act="export:'+n+'">'+dlIcon+'Скачать всё (.md)</button>'+link(noteUrl(sections[0]),n===10?'Дополнительно · Маятин':book?'Исходный конспект':'Читать конспект','textlink','BookOpen')+'</div></div>'+
 (book?'<div class="mt">'+link('theory/'+book.book,esc(book.title),'btn primary','BookOpen')+'<p class="desc">'+esc(book.intro)+'</p></div>':'')+'<div class="mt">'+fold('Разделы конспекта · '+sections.length,entries)+fold('Лекции и презентации','<div class="wrap">'+lessons+'</div>')+'</div>')
}
const manuscript=RAW.manuscript.split('\n')
const extraNotes=[RAW.addendum1.split('\n'),RAW.addendum2.split('\n')]
const lectureStarts=manuscript.flatMap((s,i)=>/^# Лекция \d+/.test(s)?[i+1]:[])
const chapterNames=noteStarts.map((start,i)=>plainText(notes[i?start-1:15]).replace(/^\d+\. /,''))
const bookNames=[...chapterNames,...lectures.map(l=>l[0]),...supplements.map(s=>s.title)]
const chapterUrl=n=>'theory/'+(10+lectureStarts.filter(k=>k<=n).length)+'/g'+n
const slideText=JSON.parse(RAW.slideindex)
let slideMode='photo'
try{slideMode=localStorage.getItem('db-prep-slide-mode')||'photo'}catch{}
function setSlideMode(mode,page){
 slideMode=mode==='styled'?'styled':mode==='clean'?'clean':'photo'
 try{localStorage.setItem('db-prep-slide-mode',slideMode)}catch{}
 showSlide(page)
}
function slidePanel(n,page){
 const deck=A.slides[n-1]
 if(!deck[page-1])page=1
 const clean=getCleanSlide(n,page)
 const useClean=!!(clean&&(slideMode==='clean'||slideMode==='styled'))
 const useStyled=!!(clean&&slideMode==='styled')
 const prev=btn('slide:'+(page-1),icon('ArrowLeft'),'btn','','aria-label="Предыдущий слайд" '+(page===1?'disabled':''))
 const next=btn('slide:'+(page+1),icon('ArrowRight'),'btn','','aria-label="Следующий слайд" '+(page===deck.length?'disabled':''))
 const pick='<select id="slidepick" aria-label="Номер слайда">'+deck.map((_,j)=>'<option value="'+(j+1)+'" '+(j+1===page?'selected':'')+'>Слайд '+(j+1)+' из '+deck.length+'</option>').join('')+'</select>'
 const toggle='<div class="slide-mode" role="group" aria-label="Вид слайда" title="Клавиши: ← / → слайды, V — режим">'+
  btn('slidemode:photo:'+page,'Фото с лекции','chip'+(useClean?'':' sel'),'','')+
  btn('slidemode:clean:'+page,'Чистый слайд','chip'+(useClean&&!useStyled?' sel':''),'',clean?'':'disabled title="Для этого слайда чистая версия ещё не готова"')+
  btn('slidemode:styled:'+page,'Стиль сайта','chip'+(useStyled?' sel':''),'',clean?'':'disabled title="Для этого слайда версия ещё не готова"')+
 '</div>'
 const body=useClean
  ?'<div class="photo clean-frame">'+renderCleanSlide(clean,n,page,useStyled)+'</div>'
  :'<button data-act="zoom" class="photo" aria-label="Увеличить слайд"><img alt="Лекция '+n+', слайд '+page+'" src="data:image/webp;base64,'+deck[page-1]+'"></button>'
 return '<div class="slidebar">'+prev+pick+next+'</div>'+body+'<div class="split slide-foot">'+toggle+'<div class="row" style="gap:14px">'+btn('zoom','Увеличить','textlink','Search')+ext(ghPdf(n),'Оригинал PDF')+'</div></div>'
}
function showSlide(page){
 const box=$('#deck')
 if(!box||!A.slides[id-11]?.[page-1])return
 box.innerHTML=slidePanel(id-10,page)
 anchor='s'+page
 history.replaceState(null,'','#theory/'+id+'/'+anchor)
 box.scrollIntoView({block:'nearest'})
}
function zoomSlide(){
 const el=$('#modal')
 const cleanEl=$('#deck .clean-slide')
 el.classList.add('zoomed')
 if(cleanEl){
  el.classList.add('zoomed-clean')
  el.innerHTML=btn('close',icon('X'),'close','','aria-label="Закрыть"')+'<div class="clean-zoom">'+cleanEl.outerHTML+'</div>'
 }else{
  el.innerHTML=btn('close',icon('X'),'close','','aria-label="Закрыть"')+'<img alt="Слайд крупным планом" src="'+$('#deck img').src+'">'
 }
 el.onclose=()=>{el.classList.remove('zoomed','zoomed-clean');el.onclose=null}
 el.showModal()
}
function theoryView(n){
 const isNote=n<=10,k=n-10,book=supplements.find(s=>s.book===n)
 const options=(titles,offset)=>titles.map((v,i)=>'<option value="'+(offset+i)+'" '+(n===offset+i?'selected':'')+'>'+pad(i+1)+' · '+esc(v)+'</option>').join('')
 const pick='<select class="mb" id="bookpick" aria-label="Конспект или лекция"><optgroup label="Конспект к рубежке">'+options(chapterNames,1)+'</optgroup><optgroup label="Лекции и презентации">'+options(lectures.map(l=>l[0]),11)+'</optgroup><optgroup label="Разборы тем">'+options(supplements.map(s=>s.title),supplements[0].book)+'</optgroup></select>'
 const related=book?[book.t]:isNote?noteTopics.flatMap((list,i)=>list.some(x=>x>=noteStarts[n-1]&&x<(noteStarts[n]||Infinity))?[i+1]:[]):ids(lectures[k-1][1])
 const rail=panel('<h3>Темы экзамена</h3>'+related.map(t=>link('topic/'+t,pad(t)+' · '+topic[t-1].short,'rail')).join('')+'<h3 class="mt">Конспект к рубежке</h3>'+listing(chapterNames,n,'theory')+'<h3 class="mt">Лекции и презентации</h3>'+lectures.map(([title],i)=>link('theory/'+(i+11),pad(i+1)+' · '+esc(title),'rail '+(n===i+11?'sel':''))).join('')+'<h3 class="mt">Разборы тем</h3>'+supplements.map(s=>link('theory/'+s.book,esc(s.title),'rail '+(n===s.book?'sel':''))).join(''),'compact')
 const part=(rows,starts,num,prefix)=>{
  const start=starts[num-1],items=rows.slice(start-1,starts[num]?starts[num]-1:undefined)
  const links=items.flatMap((s,j)=>/^#+ /.test(s)?[link('theory/'+n+'/'+prefix+(start+j),esc(plainText(s)),'rail')]:[])
  return panel((links.length?fold('Содержание раздела',links.join('')):'')+termHelp(items.join(' ')),'compact')+panel(renderNotes(items,start,prefix),'reading')
 }
 let body
 if(book){
  const t=topic[book.t-1]
  body=part(book.rows,[1],1,'a')+panel('<h3>Источники и практика</h3>'+linksFor(book.docs)+'<div class="actions">'+link('topic/'+book.t,'К теме '+book.t)+link('cards/'+book.t,'Карточки темы','btn primary')+(book.t===11?t.labs.map(j=>link('lab/'+j,esc(labs[j-1].name))).join(''):'')+'</div>')
 }
 else if(isNote)body=part(notes,noteStarts,n,'n')
 else{
  const page=/^s\d+$/.test(anchor)?Number(anchor.slice(1)):1
  body=panel('<div id="deck">'+slidePanel(k,page)+'</div>')
  body+=part(manuscript,lectureStarts,k,'g')
  if(k===7)body+=panel(['transaction1','transaction2'].map(key=>'<img loading="lazy" src="'+A.figures[key]+'" alt="Иллюстрация из материалов лекции 7">').join(''),'reading')
  if(k<=2)body+=panel('<h2>Дополнительный конспект · Лекция '+k+'</h2>'+renderNotes(extraNotes[k-1],1,'a'),'reading')
 }
 const navLinks='<div class="split">'+(n>1?link('theory/'+(n-1),'Назад','textlink','ArrowLeft'):'')+(n<bookNames.length?link('theory/'+(n+1),esc(bookNames[n])+icon('ArrowRight'),'textlink'):'')+'</div>'
 return lead(esc(bookNames[n-1]),book?esc(book.intro):isNote?'Конспект по БД к рубежке 11.12 · @AlexBest11. Пометки преподавателей и вопросы сохранены.':esc(lectures[k-1][2]),book?'Разбор темы '+pad(book.t):isNote?'Конспект · '+pad(n)+' / 10':'Лекция '+pad(k)+' / 11 · A1bic/database_lectures')+
 '<div class="columns"><div class="stack"><div>'+pick+'<div class="row" style="gap:16px;flex-wrap:wrap">'+link('sources','Источники и уточнения','textlink','BookOpen')+'<button type="button" class="textlink" data-act="exportbook:'+n+'">'+dlIcon+'Скачать .md</button></div></div>'+(isNote?simDirectory([0,2,3,3,4,5,6,7,8,9,10][n]):book?simDirectory(book.t):'')+(n===5?walkDirectory():'')+body+navLinks+'</div><div class="stack stick">'+rail+'</div></div>'
}
function searchTheory(q,put){
 simFind(q,put)
 for(const [id,items] of Object.entries(indexWalks)){
  items.forEach(([name,goal,rows,sql],i)=>{
   if(normalize([name,goal,...rows.flat(),sql].join(' ')).includes(q))put('topic/'+cards[id].t+'/c'+id+(i?'-'+i:''),'Пошаговый пример',name)
  })
 }
 for(const [id,note] of Object.entries(topicNotes))if(normalize(note.join(' ')).includes(q))put('topic/'+cards[id].t+'/c'+id,'Пояснение',note[0])
 function scan(rows,url,label){
  let block=0
  rows.forEach((s,i)=>{
   if(s.trim().startsWith('```')){block=block?0:i+1;return}
   if(s.startsWith('![](')||/^\|[\- :|]+$/.test(s))return
   const text=plainText(s).replace(/^[-|>]\s*/,'').trim()
   const at=normalize(text).indexOf(q)
   if(at<0)return
   const start=Math.max(0,at-34),end=at+q.length+80
   put(url(block||i+1),label+' · '+(i+1),(start?'…':'')+text.slice(start,end)+(end<text.length?'…':''))
  })
 }
 supplements.forEach(s=>scan(s.rows,j=>'theory/'+s.book+'/a'+j,s.title))
 scan(notes,noteUrl,'Конспект к рубежке')
 scan(manuscript,chapterUrl,'Лекции')
 extraNotes.forEach((rows,i)=>scan(rows,j=>'theory/'+(11+i)+'/a'+j,'Дополнение '+(i+1)))
 if(q.length>=3)slideText.forEach((deck,i)=>deck.forEach((s,j)=>{
  if(normalize(s).includes(q))put('theory/'+(11+i)+'/s'+(j+1),'Слайд '+(j+1)+' · распознанный текст',lectures[i][0])
 }))
}
