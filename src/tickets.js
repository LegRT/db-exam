// Append to the original 33 questions. Never renumber their progress keys.
const cases=lines(RAW.cases).map(([t,q,ans,follow,more,q2,a2])=>({t:+t,q,ans,follow,more,q2,a2,practical:true}))
const longQuestions=briefs.map(([q,path,ans,follow,more],i)=>({t:i+1,q,ans,follow,more}))
const rubezhkaExtra=lines(RAW.rubezhka).map(([t,q,ans,follow,more])=>({t:+t,q,ans,follow,more,rubezhka:true}))
for(const q of [...checkQuestions,...cases,...longQuestions,...rubezhkaExtra]){q.id=oral.length;oral.push(q)}
const primaryPool=oral.filter(q=>!q.optional)
const kind=q=>q.practical?'Практика':q.optional?'Маятин · дополнительно':q.row||q.rubezhka?'Рубежка':'Устно'
const bankLink=q=>'bank/'+q.t+'/q'+q.id
function bank(n){
 const qs=n?oral.filter(q=>q.t===n):oral
 const row=q=>'<details class="qa" id="q'+q.id+'" '+(anchor==='q'+q.id?'open':'')+'><summary>'+tag(kind(q),q.practical?'mint':'gray')+' '+esc(q.q)+'</summary><div>'+answerBlock(q)+(q.q2?fold('Ещё уточнение · '+esc(q.q2),esc(q.a2)):'')+'<div class="wrap mt">'+btn('single:'+q.id,'Ответить на время','btn','Timer')+(q.source?link('topic/'+q.t,'Тема '+q.t,'textlink'):'')+'</div></div></details>'
 return '<div class="stack">'+lead('Банк вопросов','В каждом разборе есть ответ и уточнение. Дополнительные вопросы другого потока оставлены для самостоятельного чтения.')+
 '<div class="split">'+link('exam','К генератору билетов','btn primary','Shuffle')+tag(qs.length+' вопросов')+'</div>'+practiceBar('bank',n)+
 topic.filter(t=>!n||t.id===n).map(t=>panel('<h2 class="mb">'+pad(t.id)+' · '+esc(t.short)+'</h2>'+qs.filter(q=>q.t===t.id).map(row).join(''))).join('')+'</div>'
}
const modes={
 full:['Полный круг','Все 11 тем · до 33 минут'],
 short:['Билет','2 вопроса и 1 задача · 9 минут'],
 practice:['Практика','5 задач по разным темам · 15 минут'],
 hard:['Работа над ошибками','До 5 недавних ошибок из журнала']
}
function variant(q){
 // Only change the follow-up to one that belongs to the same question.
 if(q.q2&&Math.random()<0.5)return {...q,follow:q.q2,more:q.a2}
 return {...q}
}
function selectTicket(n,mode){
 const pick=(t,p=false)=>{
  const candidates=primaryPool.filter(q=>q.t===t&&!!q.practical===p)
  const fresh=candidates.filter(q=>q.id!==get('visit-'+t,-1))
  return shuffle(fresh.length?fresh:candidates)[0]
 }
 const topics=shuffle(topic.map(t=>t.id))
 let qs
 if(mode==='hard')qs=mistakes().filter(([k])=>k.startsWith('err-oral-')).map(([k])=>oral[+k.split('-')[2]]).filter(q=>q&&!q.optional).slice(0,5)
 else if(mode==='practice')qs=topics.slice(0,5).map(t=>pick(t,true))
 else if(n)qs=[...shuffle(primaryPool.filter(q=>q.t===n&&!q.practical)).slice(0,2),pick(n,true)]
 else if(mode==='short')qs=[pick(topics[0]),pick(topics[1]),pick(topics[2],true)]
 else qs=topics.map((t,i)=>pick(t,i===3||i===8))
 return qs.map(variant)
}
function generateExam(n,mode='full',question=null){
 const qs=question?[variant(question)]:selectTicket(n,mode)
 if(!qs.length){toast('Устных ошибок пока нет. Выбери другой режим.');return false}
 const key=question?'one-'+question.id:mode==='full'?String(n):mode
 exam={qs,i:0,scores:[],phase:0,written:'',deadline:0,mode,key,n,question,number:qs.map(q=>pad(q.id+1)).join(' · ')}
 return true
}
function examSetup(n){
 const button=(key,title,desc)=>'<button data-act="ticket:'+key+'" class="ticketChoice"><span>'+icon(key==='practice'?'SquareTerminal':'Shuffle')+'<b>'+title+'</b></span><small>'+desc+'</small></button>'
 return panel('<h2>Собери вариант</h2><p class="desc">Случайные вопросы по темам и практические ситуации. На ответ две минуты, затем одна на уточнение. Сверяйся после обеих попыток.</p><div class="ticketChoices">'+(n?button('full','Билет по теме '+n,'Два вопроса и практическая задача'):Object.entries(modes).map(([k,v])=>button(k,...v)).join(''))+'</div><p class="desc">2 балла за точный ответ с примером и уточнением, 1 за неполный, 0 за ошибку. Таймер служит ориентиром.</p>'+link('bank/'+n,'Банк вопросов · '+(n?oral.filter(q=>q.t===n).length:oral.length),'textlink','Library'))
}
function prepTicket(mode,question){
 if(!generateExam(route==='exam'?id:0,mode,question))return
 clearInterval(examTick)
 if(question){$('#root').innerHTML='<div class="study stack">'+lead('Тренировка одного вопроса')+'<div id="round"></div>'+link(bankLink(question),'К разбору','textlink')+'</div>'}
 redrawExam()
}
function examIntro(e){
 return panel('<div class="split">'+tag(e.question?'Один вопрос':e.n?'Тема '+e.n:modes[e.mode][0])+'<b>'+e.qs.length+' × 3 мин</b></div><h2 class="mt">Твой вариант</h2><p class="desc">Номера вопросов в банке · '+esc(e.number)+'</p>'+e.qs.map((q,i)=>'<div class="split source"><b>'+pad(i+1)+' · '+esc(topic[q.t-1].short)+'</b>'+tag(kind(q),q.practical?'mint':'gray')+'</div>').join('')+'<div class="actions">'+btn('startexam','Начать экзамен','btn primary','Play')+(e.question?'':btn('ticket:'+e.mode,'Другой вариант','btn','Shuffle')+btn('chooseexam','К режимам','textlink'))+'</div>')
}
