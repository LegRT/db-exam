import { PGlite } from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import { material } from './materials.mjs'
import { grade,prepare } from './src/grader.js'

const {shop,extra,topics,tasks} = material()
assert.equal(topics.length,11)
assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length)
assert.ok(topics.every(t=>t.cards.length && tasks.some(x=>x.topic===t.id)))
const root = await PGlite.create()
const loadDataDir = await root.dumpDataDir('none')
await root.close()
let failures=0
for(const task of tasks) {
  if (process.argv[2] && task.id!==process.argv[2]) continue
  const db = await PGlite.create({loadDataDir})
  try {
    await prepare(db,task,shop)
    assert.equal((await grade(db,task,'SELECT 42',extra)).ok,false,'Принят пустой ответ')
    const result = await grade(db,task,task.answer,extra)
    assert.equal(result.ok,true,result.reason+' '+JSON.stringify(result.output).slice(0,1000))
    console.log('✓',task.id,task.name)
  } catch(e) { failures++; console.error('✗',task.id,e.message) }
  finally {await db.close()}
}
assert.equal(failures,0)

for (const [id,sql] of [
  ['lab-1','SELECT * FROM clients WHERE id<=4 ORDER BY id'],
  ['grant','CREATE ROLE analyst; GRANT SELECT, DELETE ON orders TO analyst;'],
  ['rls',"ALTER TABLE orders ENABLE ROW LEVEL SECURITY; CREATE POLICY incomplete ON orders TO reader USING (id IN (11,12,13,15,17))"],
  ['explain','ANALYZE events; EXPLAIN SELECT * FROM events WHERE client_id=17;'],
  ['btree','CREATE INDEX ix ON events(id); EXPLAIN SELECT * FROM events WHERE client_id=17;'],
  ['savepoint','UPDATE stock SET n=4 WHERE sku=\'tea\'']
]) {
  const task=tasks.find(t=>t.id===id)
  const fresh=await PGlite.create({loadDataDir})
  try {
    await prepare(fresh,task,shop)
    assert.equal((await grade(fresh,task,sql,extra)).ok,false,id+' принят неверный ответ')
  } finally {await fresh.close()}
}
console.log('Проверены решения и неверные варианты ответов.')
for(const demo of topics.flatMap(t=>t.demos)) {
  const db=await PGlite.create({loadDataDir})
  try {
    await db.exec(shop)
    const result=await db.exec(demo.answer)
    assert.ok(result.length,demo.name)
    console.log('✓',demo.name)
  } finally {await db.close()}
}
const {questions}=material()
const {checkFields}=await import('./src/cases.js')
assert.equal(questions.length,134)
assert.equal(questions.filter(t=>t.fields).length,22)
assert.equal(questions.filter(t=>t.optional).length,6)
assert.equal(new Set(questions.map(q=>q.id)).size,questions.length)
assert.equal(topics.flatMap(t=>t.cards).length,163)
assert.equal(tasks.length,56)
for (const topic of topics) {
  const items=questions.filter(q=>q.topic===topic.id)
  assert.equal(items.filter(q=>q.fields).length,2)
  assert.ok(items.filter(q=>!q.fields).length>=3)
  assert.ok(topic.cards.every(c=>c.name && c.detail.trim()))
  for(const q of items) {
    assert.ok(q.q && q.answer && q.follow && q.explanation)
    if(!q.fields) continue
    const values=q.fields.map(field=>String(field[1]))
    assert.ok(checkFields(q.fields,values).every(Boolean))
    assert.ok(checkFields(q.fields,[]).every(value=>!value))
    assert.ok(checkFields(q.fields,q.fields.map(field=>field[2]??'99')).every(value=>!value))
  }
}
console.log('✓ Проверены 134 вопроса, из них 22 кейса, и 163 карточки.')
