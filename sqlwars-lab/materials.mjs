import { readFileSync } from 'node:fs'
import { exercises } from './src/exercises.js'
import { cases } from './src/cases.js'
import { applied } from './src/applied.js'

const file = name => readFileSync(new URL('../src/'+name,import.meta.url),'utf8').trim()
const lines = text => text.split(/\r?\n/).filter(Boolean).map(line => line.split('|').map(cell => cell.replaceAll('\\n','\n')))
const plain = text=>text.replaceAll('&#91;','[').replaceAll('\\]',']').replace(/\*\*|\x60/g,'')
  .replace(/^- \[ \] /,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').trim()

export function material() {
  const topics = [], questions=[]
  const notes=file('notes.txt').split(/\r?\n/)
  const add=(id,topic,q,answer,follow,explanation,options={})=>{
    questions.push({id,topic:+topic,q,answer,follow,explanation,...options})
  }
  const sources = ['topics-a',...Array.from({length:8},(_,i)=>'topic'+(i+4))]
  for (const [a,b,c,d] of lines(sources.map(n=>file(n+'.txt')).join('\n'))) {
    const t=topics.at(-1)
    if (a.startsWith('@')) topics.push({id: topics.length+1, title:a.slice(1), short:b, goal:c, cards:[], demos:[]})
    else if (a.startsWith('?')) add('oral-'+questions.length,t.id,a.slice(1),b,c,d)
    else if (a.startsWith('*')) t.project=[a.slice(1),b,c]
    else if (a.startsWith('!')) t.trap=[a.slice(1),b]
    else t.cards.push({name:a, brief:b, detail:c, example:d})
  }
  for(const [num,name,source] of lines(file('recall.txt'))) {
    const [from,to=from]=source.split('-').map(Number)
    const detail=notes.slice(from-1,to).map(plain).filter(Boolean).join('\n')
    topics[num-1].cards.push({name,brief:'Конспект · '+source,detail})
  }
  for(const [num,name,brief,detail,example] of lines(file('extra-cards.txt')))
    topics[num-1].cards.push({name,brief,detail,example})
  for(const [row,n,,answer,follow,why] of lines(file('checks.txt')))
    add('check-'+row,n,plain(notes[row-1]),answer,follow,why,{optional:+row>=1122||+row===610})
  lines(file('brief.txt')).forEach(([q,,answer,follow,why],i)=>add('brief-'+i,i+1,q,answer,follow,why))
  lines(file('rubezhka.txt')).forEach(([n,q,answer,follow,why],i)=>add('rubezhka-'+i,n,q,answer,follow,why))
  lines(file('cases.txt')).forEach(([n,q,answer,follow,why,q2,a2],i)=>{
    const [name,...fields]=cases[i]
    add('case-'+i,n,q,answer,follow,why,{name,fields,q2,a2})
  })
  const tasks = [...exercises,...applied]
  lines(file('labs.txt')).forEach(([n,name,task,hint,answer,mode],index) => {
    const topic = Number(n)
    if (mode==='demo') topics[topic-1].demos.push({name,task,hint,answer})
    else tasks.push({id:'lab-'+(index+1),topic,name,task,hint,answer,kind:'query',tag:'SELECT'})
  })
  tasks.sort((a,b)=>a.topic-b.topic)
  return {topics,tasks,questions,shop:file('schema.sql'),extra:file('extra.sql')}
}
