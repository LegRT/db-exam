import {PGlite} from '@electric-sql/pglite'
let db,base,extra
const inflate=async b=>new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
const canon=x=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?String(v):v)
async function select(sql){
  const res=await db.query(sql,[],{rowMode:'array'})
  return {rows:res.rows, cols:res.fields.map(f=>f.name)}
}
async function check(sql,ref){
  const expected=await select(ref)
  const got=await select(sql)
  return [canon(expected.rows)===canon(got.rows)&&expected.cols.length===got.cols.length,expected,got]
}
self.onmessage=async e=>{
 const {init,sql,ref}=e.data
 try{
  if(init){
    base=init[3];extra=init[4]
    const [p,i,d]=await Promise.all(init.slice(0,3).map(inflate))
    db=await PGlite.create({pgliteWasmModule:await WebAssembly.compile(p),initdbWasmModule:await WebAssembly.compile(i),fsBundle:new Blob([d])})
    await db.exec(base)
    postMessage({ready:true,version:(await db.query('show server_version')).rows[0].server_version})
    return
  }
  if(ref){
    const fixtures=base.replaceAll('CREATE TABLE ','CREATE TEMP TABLE ')
    await db.exec('ROLLBACK; BEGIN; '+fixtures)
    const [ok,expected,got]=await check(sql,ref)
    await db.exec('ROLLBACK; BEGIN; '+fixtures)
    await db.exec(extra)
    const [ok2,expected2,got2]=await check(sql,ref)
    await db.exec('ROLLBACK')
    postMessage({result:[got],test:ok&&ok2,expected:ok?expected2:expected,got:ok?got2:got,second:ok})
  }else{
    const output=await db.exec(sql,{rowMode:'array'})
    postMessage({result:output.slice(-10).map(r=>({cols:r.fields.map(f=>f.name),rows:r.rows.slice(0,150),count:r.rows.length,changed:r.affectedRows}))})
  }
 }catch(err){
    if(db&&ref)try{await db.exec('ROLLBACK')}catch{}
    postMessage({error:[err.code,err.message||err.name||String(err),err.detail,err.hint,err.position?'Позиция '+err.position:''].filter(Boolean).join(' · ')})
 }
}
