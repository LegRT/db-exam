// Serialize work per iframe. Only one tab can write the persistent PGlite cluster.
let worker, release, pending
const source=document.getElementById('local-worker')
const workerURL=source ? URL.createObjectURL(new Blob([source.textContent],{type:'text/javascript'}))
  : new URL('worker.js',import.meta.url)
async function acquire() {
  if (release) return
  await new Promise((resolve,reject)=>{
    navigator.locks.request('sqlwars-lab-v1',{ifAvailable:true},lock=>{
      if (!lock) return reject(new Error('Песочница открыта в другой вкладке. Закрой её и нажми «Подключиться».'))
      return new Promise(unlock=>{ release=unlock; resolve() })
    }).catch(reject)
  })
}
function stop() {
  worker?.terminate()
  worker=null
  release?.()
  release=null
}

function request(data) {
  if (!worker) worker=new Worker(workerURL,{type:source?'classic':'module'})
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>abort('Время ожидания истекло. Сеанс остановлен. Подключись заново.'),30000)
    const finish=()=>{clearTimeout(timer); pending=null}
    function abort(message) {
      finish()
      stop()
      reject(new Error(message))
    }
    pending=abort
    worker.onmessage=e=>{finish(); resolve(e.data)}
    worker.onerror=e=>abort(e.message || 'Ошибка запуска PostgreSQL')
    worker.postMessage(data)
  })
}
export function cancel() {
  pending?.('Запрос остановлен. Подключись заново для продолжения.')
}
export async function connect(id,database,seed,first) {
  if (worker) {
    if (release) await request({action:'close'})
    if (!id && release) { worker.terminate(); worker=null }
    else stop()
  }
  if (!id) await acquire()
  return request({action:'init',id,database,seed,first})
}
export function execute(action,id,sql) {
  if(!worker) throw Error('Подключись к базе заново.')
  return request({action,id,sql})
}
