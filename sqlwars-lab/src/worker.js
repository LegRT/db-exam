import { importTable } from './import.js'
import { PGlite } from '@electric-sql/pglite'
import { grade, prepare } from './grader.js'
import { tasks, shop, extra } from 'course'

let db
let resources
const bundled = async file => {
  if (self.localFiles) {
    const bytes=Uint8Array.from(atob(self.localFiles[file]), c=>c.charCodeAt(0))
    if (file.endsWith('.gz')) return new Response(bytes)
    return new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip')))
  }
  const response = await fetch(new URL(file,import.meta.url))
  if (!response.ok) throw Error('Не удалось открыть '+file)
  return response
}
// A file:// worker in WebKit cannot reliably read a blob:null URL.
async function bundleFile(name) {
  const buffer=await (await bundled(name)).arrayBuffer()
  return {arrayBuffer:async()=>buffer.slice(0),type:name.endsWith('.gz')?'application/x-gzip':'application/octet-stream'}
}
async function open(task, database, seed, first) {
  if (db) await db.close()
  resources ??= Promise.all([
    ...['pglite.wasm','initdb.wasm'].map(async name=>WebAssembly.compile(await (await bundled(name)).arrayBuffer())),
    bundleFile('pglite.data'),
    bundleFile('empty.tar.gz')
  ])
  const [pgliteWasmModule,initdbWasmModule,fsBundle,loadDataDir]=await resources
  const config = task ? {loadDataDir} : {dataDir:'idb://sqlwars-lab-v1', database}
  const create = options=>PGlite.create({...options,pgliteWasmModule,initdbWasmModule,fsBundle})
  try {
    db=await create(first ? {...config,loadDataDir} : config)
  } catch(e) {
    if (!first || !e.message.includes('Database already exists')) throw e
    // Storage for a previous file may already exist even if local preferences were cleared.
    db=await create(config)
    return
  }
  if (task) await prepare(db, task, shop)
  else if (seed) await db.exec(shop)
}

async function inspect() {
  const {rows:[state]} = await db.query(`SELECT current_database() AS database, current_user AS role,
    (SELECT array_agg(datname ORDER BY datname) FROM pg_catalog.pg_database WHERE datallowconn AND NOT datistemplate) AS databases`)
  const {rows:tables} = await db.query(`SELECT n.nspname AS schema, c.relname AS name, c.relkind AS kind,
    coalesce(json_agg(json_build_object('name',a.attname, 'type',pg_catalog.format_type(a.atttypid,a.atttypmod),
    'key',EXISTS(SELECT FROM pg_catalog.pg_index i WHERE i.indrelid=c.oid AND i.indisprimary AND a.attnum=ANY(i.indkey)))
    ORDER BY a.attnum) FILTER(WHERE a.attnum IS NOT NULL),'[]'::json) AS columns
    FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    LEFT JOIN pg_catalog.pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
    WHERE c.relkind IN ('r','p','v','m','f') AND n.nspname NOT IN ('pg_catalog','information_schema')
      AND n.nspname NOT LIKE 'pg_toast%'
    GROUP BY n.nspname,c.relname,c.relkind ORDER BY n.nspname,c.relname`)
  return {...state,tables,transaction:db.isInTransaction()}
}

function format(result) {
  return {
    command:result.command, label:result.label, affected:result.affectedRows,
    fields:result.fields.map(f=>f.name), count:result.rows.length, rows:result.rows.slice(0,250)
  }
}

self.onmessage = async ({data:{action,id,database,seed,first,sql}}) => {
  const task = tasks.find(t=>t.id===id)
  const response = {}
  try {
    if (action==='close') {
      if (db) await db.close()
      postMessage({closed:true})
      return
    }
    if (action==='init' || action==='check') await open(task,database,seed,first)
    const start=performance.now()
    const notices=[]
    if (action==='check') Object.assign(response,await grade(db,task,sql,extra))
    else if (action==='import' && !task) response.output = await importTable(db,sql)
    else {
      const query = action==='init' ? task?.preview : sql
      response.output = query ? await db.exec(query,{rowMode:'array',onNotice:n=>notices.push(n.message)}) : []
    }
    response.elapsed=Math.round(performance.now()-start)
    response.notices=notices
    response.output=response.output.slice(-30).map(format)
  } catch (e) {
    response.error = [e.code, e.message || String(e),e.detail,e.hint,e.position?'Позиция '+e.position:''].filter(Boolean).join(' · ')
    response.code=e.code
  }
  if (db && !db.closed) {
    response.transaction=db.isInTransaction()
    try {response.state = await inspect()} catch (e) {
      // An aborted transaction must stay open so the user can ROLLBACK TO a savepoint.
      response.metaError=e.message
    }
  }
  postMessage(response)
}
