const canonical = rows => JSON.stringify(rows, (_,v) => typeof v==='bigint' ? String(v) : v)
const array = {rowMode:'array'}

export async function prepare(db, task, shop) {
  await db.exec(shop)
  if (task.setup) await db.exec(task.setup)
}

async function compare(db, sql, reference, changes) {
  await db.exec(changes ? 'BEGIN' : 'BEGIN READ ONLY')
  try {
    if (changes) await db.exec(changes+'; ANALYZE orders')
    const expected = await db.query(reference,[],array)
    const actual = await db.query(sql,[],array)
    const ok = expected.fields.length===actual.fields.length &&
      canonical(expected.rows)===canonical(actual.rows)
    return {ok,actual,expected}
  } finally {
    await db.exec('ROLLBACK')
  }
}

async function checkQuery(db, task, sql, extra) {
  const first = await compare(db, sql, task.answer)
  const result = first.ok ? await compare(db,sql,task.answer,task.extra || extra) : first
  if (result.ok) return {ok:true,output:[first.actual]}
  const index = result.actual.rows.findIndex((r,i)=>canonical(r)!==canonical(result.expected.rows[i]))
  const mismatch = index>=0 ? index : Math.min(result.actual.rows.length,result.expected.rows.length)
  return {
    ok:false,
    reason:(first.ok?'Второй':'Первый')+' набор данных. '+
      (result.actual.fields.length!==result.expected.fields.length
        ? 'Ожидалось столбцов — '+result.expected.fields.length+'.'
        : 'Различие в строке '+(mismatch+1)+'. Проверь значения и порядок строк.'),
    output:[{...result.actual,label:'Твой ответ'},{...result.expected,label:'Ожидалось'}]
  }
}

export async function grade(db,task,sql,extra) {
  if (task.kind==='query') return checkQuery(db,task,sql,extra)
  const output = await db.exec(sql,array)
  const fail = reason => ({ok:false,output,reason:reason || task.reason})
  if (db.isInTransaction()) return fail('Сначала заверши транзакцию командой COMMIT или ROLLBACK.')
  let position = 0
  for (const command of task.commands || []) {
    const found = output.findIndex((r,i)=>i>=position && r.command===command)
    if (found<0) return fail()
    position=found+1
  }
  if (['insert','kv'].includes(task.id) && output.filter(r=>r.command==='INSERT').length!==1) return fail()
  if (task.returning && !output.some(r=>r.fields.length && canonical(r.rows)===canonical(task.returning)
      && (task.id==='rollback' || r.command===task.tag))) return fail()
  if (task.updates) {
    const updates=output.filter(r=>r.command==='UPDATE')
    if (updates.some(r=>r.fields.length!==1) || canonical(updates.map(r=>r.rows))!==canonical(task.updates)) return fail()
  }
  if (task.planPatterns || task.plan) {
    const plan = output.filter(r=>r.command==='EXPLAIN').flatMap(r=>r.rows).join('\n')
    if (task.planPatterns?.some(pattern=>!plan.includes(pattern))) return fail()
    if (task.plan && ![/on (public\.)?events\b/i,/client_id = 17/,/actual .*rows=40\b/i,/Buffers:/].every(re=>re.test(plan))) return fail()
  }
  if (task.verify) {
    await db.exec('BEGIN; RESET ROLE; SET LOCAL search_path = public, pg_catalog;')
    try {
      if (task.probe) await db.exec(task.probe)
      if ((await db.query(task.verify,[],array)).rows[0]?.[0]!==true) return fail()
    } catch (e) {
      return fail(task.reason+' '+e.message)
    } finally { await db.exec('ROLLBACK') }
  }
  return {ok:true,output}
}
