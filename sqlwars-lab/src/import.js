// SQLWars displays formatted text. Its result grid does not expose database types.
const validName=name=>name && !name.includes('\0') && new TextEncoder().encode(name).length<=63
function columnNames(fields) {
  const seen=new Set()
  return fields.map((field,i)=>{
    let name=field.trim()
    if (!validName(name) || seen.has(name)) name='col_'+(i+1)
    while (seen.has(name)) name+='_'
    seen.add(name)
    return name
  })
}
export async function visibleTables() {
  const {port1,port2}=new MessageChannel()
  const results=await new Promise(resolve=>{
    const timeout=setTimeout(()=>resolve([]),1500)
    port1.onmessage=e=>{clearTimeout(timeout); resolve(e.data)}
    parent.postMessage('sqlwars-lab-tables','*',[port2])
  })
  port1.close()
  if (!Array.isArray(results)) return []
  return results.filter(t=>Array.isArray(t?.fields) && t.fields.length>0 && t.fields.length<=100 &&
    t.fields.every(field=>typeof field==='string') && Array.isArray(t.rows) && t.rows.length>0 &&
    t.rows.length<=5000 && t.rows.every(row=>Array.isArray(row) && row.length===t.fields.length &&
      row.every(v=>typeof v==='string'))).map(t=>({...t,fields:columnNames(t.fields)}))
}

export function infer(rows,column) {
  const values=rows.map(row=>row[column]).filter(v=>v!=='')
  if (!values.length) return 'text'
  if (values.every(x=>/^-?(0|[1-9]\d{0,30})(\.\d+)?$/.test(x))) {
    return values.every(x=>!x.includes('.') && +x<=2147483647 && +x>=-2147483648)?'integer':'numeric'
  }
  if (values.every(x=>/^(true|false)$/i.test(x))) return 'boolean'
  return 'text'
}

const ident=name=>'"'+name.replaceAll('"','""')+'"'
export async function importTable(db,{name,fields,rows,typed,emptyNull}) {
  if (!validName(name) || fields.some(field=>!validName(field))) throw Error('Имя таблицы или столбца должно занимать от 1 до 63 байт.')
  if (db.isInTransaction()) throw Error('Заверши текущую транзакцию перед импортом.')
  const table='public.'+ident(name)
  const columns=fields.map((field,i)=>{
    const type=typed?infer(rows,i):'text'
    const value=emptyNull?"NULLIF(item->>"+i+",'')":"item->>"+i
    return '('+value+')::'+type+' AS '+ident(field)
  })
  // Bind all cell values as one JSON document. Never execute SQL from the page.
  await db.query('CREATE TABLE '+table+' AS SELECT '+columns.join(',')+
    ' FROM jsonb_array_elements($1::jsonb) AS source(item)',[JSON.stringify(rows)])
  return db.exec('SELECT * FROM '+table+' LIMIT 250',{rowMode:'array'})
}
