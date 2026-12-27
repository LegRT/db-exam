import { tasks,topics,questions } from 'course'
import { checkFields } from './cases.js'
import { $,esc,btn,icon,pad } from './widgets.js'

const pool=[
  ...questions.map(q=>({...q,type:q.fields?'cases':'theory'})),
  ...topics.flatMap(t=>t.cards.map((c,i)=>({
    id:'term-'+t.id+'-'+i,topic:t.id,type:'terms',answer:c.name,
    q:c.detail || c.brief,follow:'Пример',explanation:c.example || c.brief
  })))
]
const labels={cases:'Кейсы',theory:'Теория',terms:'Понятия'}
const shuffle=values=>{
  const copy=values.slice()
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
const group=(topic,type)=>pool.filter(q=>q.topic===topic && q.type===type)
const question=id=>pool.find(q=>q.id===id)
const caption=q=>q.name || (q.type==='terms'?q.answer:q.q)
const countDone=(list,done)=>list.filter(item=>done.has(item.id)).length
function options(item) {
  // Choose distractors from the same exam topic and prefer similar terminology.
  const words=s=>new Set(s.toLowerCase().match(/[\p{L}0-9_]{4,}/gu) || [])
  const vocabulary=words(item.answer+' '+item.q)
  const score=q=>[...words(q.answer+' '+q.q)].filter(w=>vocabulary.has(w)).length
  const rest=shuffle(group(item.topic,item.type).filter(q=>q.answer!==item.answer))
  rest.sort((a,b)=>score(b)-score(a))
  return shuffle([item.answer,...rest.slice(0,item.type==='terms'?3:2).map(q=>q.answer)])
}
export function examPanel({get,save,openSQL,update,startSQL}) {
  const panel=$('exam')
  const correct=new Set(get('passed',[]))
  const mistakes=new Set(get('mistakes',[]))
  let current=question(get('current-question','case-0')) || question('case-0')
  let round=get('round',null)
  if (round && !round.ids.every(question)) round=null
  const list=()=>group(current.topic,current.type)
  const tally=()=>({total:pool.length+tasks.length,passed:correct.size+get('done',[]).length})
  function choose(q) {
    current=q
    save('current-question',q.id)
    render()
  }
  function begin(ids) {
    round={ids,answers:[]}
    save('round',round)
    choose(question(ids[0]))
  }
  function select(topic,type) {
    round=null
    save('round',null)
    const items=group(topic,type)
    choose(items.find(item=>!correct.has(item.id)) || items[0])
  }
  function nav() {
    const sqlDone=new Set(get('done',[]))
    return `<aside class="exam-nav panel"><h2><span class="green">&gt;&gt;</span> ТЕМЫ ЭКЗАМЕНА</h2>
      <div class="exam-links">${topics.map(t=>{
        const set=pool.filter(x=>x.topic===t.id).concat(tasks.filter(x=>x.topic===t.id))
        const solved=set.filter(x=>correct.has(x.id)||sqlDone.has(x.id)).length
        return btn('pick-'+t.id,'<span>'+pad(t.id)+'</span>'+esc(t.short)+'<small>'+solved+'/'+set.length+'</small>',!round&&current.topic===t.id?'chosen':'')
      }).join('')}</div>
      <div class="exam-footer">
      ${btn('sqlround',icon('SquareTerminal')+(get('sql-round',null)?'Продолжить SQL-круг':'SQL-круг · 11 задач'),'primary')}
      ${btn('circle',icon('ListChecks')+'11 кейсов + 11 вопросов','outline')}
      ${btn('mistakes','Ошибки ('+mistakes.size+')','outline','',!mistakes.size)}
      <small>// Оба круга охватывают все 11 тем.</small></div></aside>`
  }
  function tabs() {
    const t=current.topic
    const sql=tasks.filter(x=>x.topic===t)
    const buttons=Object.entries(labels).map(([key,label])=>{
      const items=group(t,key)
      return btn('kind-'+key,label+' <small>'+countDone(items,correct)+'/'+items.length+'</small>',current.type===key?'on':'')
    })
    return '<nav class="kinds">'+buttons.join('')+
      btn('sql-list','SQL <small>'+countDone(sql,new Set(get('done',[])))+'/'+sql.length+'</small>'+icon('ArrowUpRight',14))+'</nav>'
  }
  function fields() {
    if (!current.fields) return `<fieldset><legend>${current.type==='terms'?'Выбери понятие':'Выбери ответ из конспекта'}</legend>
      ${options(current).map((text,i)=>`<label class="choice"><input type="radio" name="f0" required value="${esc(text)}">
      <span class="letter">${String.fromCharCode(65+i)}</span><span>${esc(text)}</span></label>`).join('')}</fieldset>`
    return current.fields.map(([label,answer,...others],i)=>
      `<label class="field"><span>${esc(label)}</span>${typeof answer==='number'?
        '<input type="text" inputmode="numeric" name="f'+i+'" required pattern="[0-9]+" placeholder="Введите число">':
        '<select required name="f'+i+'"><option value="">Выбери вариант</option>'+
        shuffle([answer,...others]).map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>'}</label>`).join('')
  }
  function summary() {
    const score=round.answers.filter(Boolean).length
    return `<div class="exam-body panel"><h2><span class="green">&gt;&gt;</span> ИТОГ · ${score} / ${round.ids.length}</h2>
      <p>Открой вопрос, чтобы повторить его с разбором.</p>
      ${round.ids.map((id,i)=>{
        const q=question(id)
        return btn('review-'+i,icon(round.answers[i]?'CircleCheck':'X')+pad(q.topic)+' · '+esc(caption(q)),round.answers[i]?'green review':'error review')
      }).join('')}${btn('exit','К темам','outline')}</div>`
  }
  function render() {
    update()
    if (round && round.answers.length===round.ids.length) {
      panel.innerHTML=nav()+summary()
      return
    }
    const items=list(),index=items.indexOf(current)
    const t=topics[current.topic-1]
    panel.innerHTML=nav()+`<div class="exam-body panel">
      <div class="exam-title"><h2><span class="green">&gt;&gt; ${pad(t.id)}</span> ${esc(t.title)}</h2>
      ${round?btn('exit','[ВЫЙТИ]','quiet'):''}</div>
      ${round?'<p class="cyan">// Круг · '+(round.answers.length+1)+' / '+round.ids.length+'</p>':tabs()}
      <div class="numbers">${round?'':items.map((q,i)=>btn('pickq-'+i,pad(i+1),(q===current?'chosen ':'')+(mistakes.has(q.id)?'wrong':correct.has(q.id)?'passed':''))).join('')}</div>
      <div class="eyebrow">${esc(labels[current.type])} · ${pad(index+1)}${current.optional?' · Дополнительно':''}
      ${correct.has(current.id)?' <span class="green">[зачтено]</span>':''}</div>
      ${current.name?'<h3>'+esc(current.name)+'</h3>':''}
      <p class="question">${esc(current.q)}</p>
      <form id="exam-form">${fields()}<div class="exam-actions">
      <button class="primary" type="submit">[ПРОВЕРИТЬ]</button></div></form>
      <div id="feedback" aria-live="polite"></div></div>`
    $('exam-form').onsubmit=submit
  }
  function submit(e) {
    e.preventDefault()
    const form=e.target
    const fields=current.fields || [['',current.answer]]
    const data=new FormData(form)
    const checks=checkFields(fields,fields.map((_,i)=>data.get('f'+i)))
    const passed=checks.every(Boolean)
    form.querySelectorAll('input,select').forEach(el=>{el.disabled=true})
    form.querySelectorAll('.field').forEach((el,i)=>{
      el.classList.add(checks[i]?'passed':'wrong')
      if (!checks[i]) el.insertAdjacentHTML('beforeend','<small>Ответ — '+esc(fields[i][1])+'</small>')
    })
    form.querySelectorAll('.choice').forEach(el=>{
      const input=el.querySelector('input')
      if(input.value===current.answer) el.classList.add('passed')
      else if(input.checked) el.classList.add('wrong')
    })
    form.querySelector('.exam-actions').remove()
    if (passed) {
      correct.add(current.id)
      mistakes.delete(current.id)
    } else {
      mistakes.add(current.id)
      correct.delete(current.id)
    }
    save('passed',[...correct])
    save('mistakes',[...mistakes])
    if (round) {
      round.answers.push(passed)
      save('round',round)
    }
    panel.querySelector('.exam-nav').outerHTML=nav()
    if(!round) {
      panel.querySelector('.kinds').outerHTML=tabs()
      const chosen=panel.querySelector('.numbers .chosen')
      chosen.classList.toggle('passed',passed)
      chosen.classList.toggle('wrong',!passed)
      panel.querySelector('.eyebrow .green')?.remove()
    }
    update()
    const explanation=(q,a)=>q&&a?'<h4>'+esc(q)+'</h4><p>'+esc(a)+'</p>':''
    $('feedback').innerHTML=`<div class="notice ${passed?'pass':'fail'}">${icon(passed?'CircleCheck':'TriangleAlert')}
      ${passed?'Верно':current.fields?'Верно '+checks.filter(Boolean).length+' из '+checks.length:'Пока неверно'}</div>
      <div class="exam-actions">${btn('advance',round && round.ids.length===round.answers.length?'[ИТОГ]':'[ДАЛЬШЕ]','outline')}
      ${!passed && !round?btn('retry','[ЕЩЁ РАЗ]','quiet'):''}</div>
      ${current.fields?explanation('Разбор',current.answer):''}
      ${explanation(current.follow,current.explanation)}${explanation(current.q2,current.a2)}`
    $('feedback').scrollIntoView({block:'nearest'})
  }
  function next() {
    if (round) {
      if(round.answers.length===round.ids.length) return render()
      return choose(question(round.ids[round.answers.length]))
    }
    const items=list(),i=items.indexOf(current)
    if(i+1<items.length) return choose(items[i+1])
    select(current.topic%11+1,current.type)
  }
  panel.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.action
    if (!action) return
    e.stopPropagation()
    const [key,value]=action.split('-')
    switch (key) {
      case 'pick': return select(+value,current.type)
      case 'kind': return select(current.topic,value)
      case 'pickq': return choose(list()[+value])
      case 'sql': return openSQL(current.topic)
      case 'sqlround':return startSQL()
      case 'retry':return render()
      case 'advance':return next()
      case 'exit': return select(current.topic,current.type)
      case 'review':{
        const q=question(round.ids[+value])
        round=null
        save('round',null)
        return choose(q)
      }
      case 'mistakes':return begin([...mistakes].filter(question))
      case 'circle':return begin(topics.flatMap(t=>['cases','theory'].map(type=>
        shuffle(group(t.id,type).filter(q=>!q.optional))[0].id)))
    }
  })
  return {tally,show(){
    if (round && round.answers.length<round.ids.length) current=question(round.ids[round.answers.length])
    render()
  }}
}
