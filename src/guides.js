const guides=lines(RAW.dayguides).map(([d,prompt,answer,refs,sample])=>({day:+d,prompt,answer,refs:refs.split(','),sample}))
const guideFor=(n,j)=>guides.filter(x=>x.day===n)[j]
function guideName(url){
 const [p,i,k]=url.split('/')
 if(p==='lab')return '№ '+i+' · '+labs[i-1].name
 if(p==='topic')return 'Тема '+i+' · '+topic[i-1].short
 if(p==='theory')return !k?bookNames[i-1]:'Конспект · '+plainText(notes[+k.slice(1)-1])
 if(p==='courses')return courses.find(c=>c.id===+i).title
 return nav.find(a=>a[0]===p)[1]
}
function dayGuide(n,j){
 const g=guideFor(n,j)
 return '<details id="guide'+j+'" class="guide" '+(anchor==='guide'+j?'open':'')+'><summary>Как решить и проверить себя</summary><div><p>'+esc(g.prompt)+'</p>'+fold('Показать разбор'+(g.sample?' и пример':''),callout(esc(g.answer),'teal')+(g.sample?code(g.sample):''),false,'solution')+termHelp(g.prompt+' '+g.answer)+'<div class="wrap mt">'+g.refs.map(url=>link(url,esc(guideName(url)),'chip')).join('')+'</div></div></details>'
}
const checkQuestions=lines(RAW.checks).map(([row,t,source,ans,follow,more])=>({
 row:+row,t:+t,source,q:plainText(notes[+row-1]).replace(/^- \[ \] /,'').replaceAll(';',','),ans,follow,more,optional:+row>=1122||+row===610
}))
const checkByLine=new Map(checkQuestions.map(x=>[x.row,x]))
function sourceLinks(q){
 if(!q.source)return link('topic/'+q.t,'Тема '+q.t,'textlink','BookOpen')
 return q.source.split(',').map(r=>link(noteUrl(+r.split('-')[0]),'Конспект · '+r.replace('-','–'),'textlink','BookOpen')).join(' ')
}
function answerBlock(q){
 return callout(esc(q.ans),'teal')+fold('Уточнение · '+esc(q.follow),esc(q.more))+termHelp(q.q+' '+q.ans)+'<div class="wrap mt">'+sourceLinks(q)+'</div>'
}
function checkInline(n){
 const q=checkByLine.get(n)
 return fold(esc(q.q),answerBlock(q),anchor==='n'+n,'qa')
}
function topicQuestions(n){
 const checked=checkQuestions.filter(q=>q.t===n)
 const practice=cases.filter(q=>q.t===n)
 return panel('<h2>Проверь себя</h2><p class="desc">Сформулируй ответ вслух и только потом раскрой разбор.</p>'+checked.map(q=>fold(esc(q.q)+(q.optional?' · дополнительно':''),answerBlock(q),anchor==='n'+q.row,'qa')).join('')+practice.map(q=>fold('Практика · '+esc(q.q),answerBlock(q),false,'qa')).join('')+'<div class="actions">'+link('bank/'+n,'Все вопросы темы','textlink','Library')+'</div>')
}
const arangoTasks=lines(RAW.arango)
function arangoPractice(){
 return panel('<h2>ArangoDB · задачи 594–609</h2><p class="desc">Упражнения по мотивам SQLWars. Запросы относятся к учебной схеме выше. Названия полей, формат ответа и ограничения сверь в исходной задаче. Для № 601 дополнительно вводим коллекцию Claims.</p>'+arangoTasks.map(([title,prompt,answer,query],i)=>{
  const num=594+i
  return '<details id="a'+num+'" '+(anchor==='a'+num?'open':'')+'><summary>№ '+num+' · '+esc(title)+'</summary><div><p>'+esc(prompt)+'</p>'+fold('Разобрать решение на AQL',callout(esc(answer),'teal')+code(query))+ext('https://sqlwars.ru/problems/'+num,'Условие на SQLWars')+'</div></details>'
 }).join(''))
}
function guideSearch(q,match,put){
 if(!q)return
 arangoTasks.forEach((v,i)=>{if(match((594+i)+' '+v.join(' ')))put('courses/7/a'+(594+i),'ArangoDB','№ '+(594+i)+' · '+v[0])})
 terms.forEach((v,i)=>{if(match(v.join(' ')))put('glossary/1/word'+i,'Словарь',v[0]+' · '+v[1]+' ('+v[2]+')')})
 for(const [i,d] of days.entries())d.tasks.forEach(([min,t,s],j)=>{
  const g=guideFor(i+1,j)
  if(match([t,s,g.prompt,g.answer,g.sample].join(' ')))put('plan/'+(i+1)+'/guide'+j,'День '+(i+1),t)
 })
 jsonSteps.forEach((v,i)=>{if(match(v.join(' ')))put('compare/1/json'+i,'JSONB',v[0])})
 for(const x of oral)if(match([x.q,x.ans,x.follow,x.more].join(' ')))put('bank/'+x.t+'/q'+x.id,'Банк · тема '+x.t,x.q)
}
