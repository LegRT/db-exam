// Optional, personal sync. Only the authenticated user's dedicated private repo is eligible.
const remoteName='db-exam-progress', progressFile='study-v1.json'
const syncScope=storageKey+'-sync'
let syncUser=null, syncText='', syncState='', syncBusy=false, syncTimer, syncRevision=0, syncQueued=false, lastPush=0, lastOK=0, refreshDeferred=false
const friendly=message=>Object.assign(new Error(message),{publicMessage:message})
function validProgress(b){
 if(!b||b.format!==storageKey||!b.data||typeof b.data!=='object'||Array.isArray(b.data))throw friendly('Неверный формат прогресса. Удалённая копия сохранена без изменений.')
 const clean={}
 for(const [k,d] of Object.entries(b.data)){
  if(!/^(task|lab|topic|lesson|err|note|due|streak|sql|exam|mark|answer|daynote|case|qgrade|visit|proof)-[a-z0-9-]+$/.test(k)||!Number.isSafeInteger(d?.at)||d.at<0||!['string','number','boolean'].includes(typeof d.v)||String(d.v).length>150000)throw friendly('Неверная запись в файле. Перезапись отменена.')
  clean[k]={v:d.v,at:d.at}
 }
 return clean
}
function mergeState(local,other){
 const merged={...local}
 let changes=0
 for(const [k,x] of Object.entries(other)){
  const prev=merged[k]
  if(!prev||x.at>prev.at||x.at===prev.at&&JSON.stringify(x.v)>JSON.stringify(prev.v)){
   merged[k]=x;changes++
  }
 }
 return {merged,changes}
}
function encodeProgress(state){
 const s=JSON.stringify({format:storageKey,data:state})
 const bytes=new TextEncoder().encode(s)
 if(bytes.length>950000)throw friendly('Объём прогресса превысил 950 КБ. Сохрани резервную копию и сократи большие черновики.')
 let text=''
 for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(text)
}
function decodeProgress(file){
 if(!file)return {}
 if(file.type!=='file'||file.name!==progressFile||file.encoding!=='base64'||!file.content||!file.sha||file.size>950000)throw friendly('Файл на GitHub имеет неподходящий формат или размер. Запись отменена.')
 try{return validProgress(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0)))))}
 catch{throw friendly('GitHub вернул повреждённую копию или файл другой версии. Данные не перезаписаны.')}
}
async function ghRequest(token,path,body,allowMissing=false){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),16000)
 try{
  const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+token}
  if(body)headers['Content-Type']='application/json'
  const response=await fetch('https://api.github.com'+path,{method:body?'PUT':'GET',headers,body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal})
  if(response.status===404&&allowMissing)return null
  if(!response.ok){
   const msg={401:'Токен недействителен или истёк. Отключи синхронизацию и подключи новый токен.',403:'Нет разрешения на действие или достигнут лимит GitHub. Проверь Contents → Read and write.',404:'Личный db-exam-progress не найден. Проверь имя и доступ токена к этому репозиторию.',409:'Конфликт версий. Попробуем ещё раз.',422:'GitHub отклонил обновление. Проверь ветку, разрешения и повтори позже.',429:'Лимит GitHub. Повторим синхронизацию позже.'}
   throw Object.assign(friendly(msg[response.status]||'GitHub временно недоступен. Повторим позже.'),{status:response.status})
  }
  return await response.json()
 }finally{clearTimeout(timeout)}
}
async function checkPrivate(local){
 const me=await ghRequest(local.token,'/user')
 if(!/^[a-z0-9-]+$/i.test(me.login)||!Number.isSafeInteger(me.id)||local.uid&&local.uid!==me.id)throw friendly('Сменился аккаунт GitHub. Синхронизация остановлена.')
 const path='/repos/'+me.login+'/'+remoteName, repoInfo=await ghRequest(local.token,path)
 if(repoInfo.private!==true||repoInfo.visibility!=='private'||repoInfo.owner?.id!==me.id||repoInfo.full_name?.toLowerCase()!==(me.login+'/'+remoteName).toLowerCase()||repoInfo.fork||repoInfo.archived||repoInfo.disabled||!Number.isSafeInteger(repoInfo.id)||local.rid&&local.rid!==repoInfo.id)throw friendly('Требуется твой отдельный приватный репозиторий db-exam-progress. В публичный или чужой репозиторий ничего не записано.')
 return {uid:me.id,rid:repoInfo.id,login:me.login,path}
}
async function exchange(user,isCurrent=()=>true){
 for(let attempt=0;attempt<3;attempt++){
  const meta=await checkPrivate(user)
  if(!isCurrent())return
  const path=meta.path+'/contents/'+progressFile
  const file=await ghRequest(user.token,path,null,true)
  const remote=decodeProgress(file)
  if(!isCurrent())return
  const {merged,changes}=mergeState(data,remote)
  if(changes){
   data=merged;save();syncRefresh()
  }
  if(!mergeState(remote,merged).changes)return
  const body={message:'Update private study progress',content:encodeProgress(merged)}
  if(file)body.sha=file.sha
  try{
   if(!isCurrent())return
   await ghRequest(user.token,path,body)
   lastPush=stamp();return
  }catch(err){
   if(![409,422].includes(err.status)||attempt===2)throw err
  }
 }
}
// A non-exportable profile key protects the stored credential from accidental plain-text export.
// Code running in this origin can use the key. Never enable this on a shared browser profile.
async function localVault(mode,value){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open(syncScope,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('device')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('device',mode==='read'?'readonly':'readwrite'),os=tx.objectStore('device')
   const req=mode==='read'?os.get('login'):mode==='clear'?os.delete('login'):os.put(value,'login')
   tx.oncomplete=()=>resolve(req.result)
   tx.onabort=tx.onerror=()=>reject(tx.error)
  })
 }finally{db.close()}
}
async function wrapLogin(user){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(user)))
 return {key,iv,cipher}
}
async function readLogin(box){
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:box.iv},box.key,box.cipher)))
}
function syncStatus(state,text){
 syncState=state;syncText=text
 const node=$('#syncStatus')
 if(node){node.dataset.state=state;node.textContent=text}
 updateSaveStatus()
}
function syncRefresh(){
 updateErrorCount()
 if(route==='lab'){
  const editor=$('#editor')
  if(editor&&document.activeElement!==editor&&!pending)editor.value=get('sql-'+id,editor.value)
  else refreshDeferred=true
  return
 }
 if(!['plan','topics','topic','courses','errors'].includes(route))return
 if(document.activeElement?.tagName==='TEXTAREA'||$('#modal').open||$('#side').classList.contains('open')){refreshDeferred=true;return}
 refreshDeferred=false;refreshKeep()
}
function scheduleCloud(){
 syncRevision++
 if(!syncUser)return
 syncStatus('wait','Изменения на устройстве. Ожидается отправка в GitHub.')
 clearTimeout(syncTimer)
 syncTimer=setTimeout(()=>runSync(),Math.max(2600,lastPush+11000-stamp()))
}
async function runSync(){
 if(!syncUser)return
 if(syncBusy){syncQueued=true;return}
 clearTimeout(syncTimer)
 const user=syncUser,rev=syncRevision
 syncBusy=true;syncStatus('wait','Сверяю изменения с GitHub…')
 try{
  await exchange(user,()=>syncUser===user)
  if(syncUser!==user)return
  lastOK=stamp()
  syncStatus('ok','Синхронизировано · '+new Date(lastOK).toLocaleTimeString('ru-RU')+' · '+user.login+'/'+remoteName)
 }catch(e){
  if(syncUser===user)syncStatus('error',e.publicMessage||'Связь с GitHub прервалась. Продолжай локально, повторим при подключении.')
 }finally{
  syncBusy=false
  if(syncUser&&(syncQueued||rev!==syncRevision)){syncQueued=false;scheduleCloud()}
 }
}
async function setupSync(){
 const input=$('#githubToken'),token=input.value.trim(),remember=$('#rememberSync').checked
 if(!/^github_pat_[A-Za-z0-9_]{20,}$/.test(token)){syncStatus('error','Нужен fine-grained token только для db-exam-progress. Пароль и классический токен не подходят.');return}
 if(syncBusy||syncUser)return
 const connect=$('#syncConnect');connect.disabled=true;syncBusy=true;input.value=''
 syncStatus('wait','Проверяю личный репозиторий и его видимость…')
 try{
  const meta=await checkPrivate({token})
  const owner=localStorage.getItem(syncScope+'-owner')
  if(owner&&owner!==String(meta.uid))throw friendly('В этом профиле уже есть прогресс другого аккаунта. Используй отдельный профиль браузера.')
  const next={token,...meta,remember}
  if(remember){
   try{await localVault('save',await wrapLogin(next))}
   catch{throw friendly('Браузер не разрешил запомнить подключение. Сними отметку «Запомнить» и повтори.')}
  }else await localVault('clear').catch(()=>{})
  localStorage.setItem(syncScope+'-owner',String(meta.uid))
  if(remember)localStorage.setItem(syncScope+'-active','1');else localStorage.removeItem(syncScope+'-active')
  syncUser=next
  if(route==='transfer')render()
 }catch(e){syncStatus('error',e.publicMessage||'Не удалось проверить GitHub. Проверь сеть и разрешения браузера.')}
 finally{syncBusy=false;connect.disabled=false}
 if(syncUser)runSync()
}
async function disconnectCloud(){
 syncUser=null;clearTimeout(syncTimer);syncQueued=false
 let removed=true
 try{await localVault('clear')}catch{removed=false}
 try{localStorage.removeItem(syncScope+'-active')}catch{}
 syncStatus(removed?'':'error',removed?'Синхронизация отключена. Локальная и личная копии сохранены.':'Проверь хранилище браузера и отзови токен в настройках GitHub.')
 if(route==='transfer')render()
}
async function autoSync(){
 if(typeof window==='undefined'||typeof indexedDB==='undefined')return
 window.addEventListener('focus',()=>{if(stamp()-lastOK>7000)runSync()})
 window.addEventListener('online',()=>runSync())
 window.addEventListener('storage',e=>{
  if(e.key===syncScope+'-active'&&!e.newValue){syncUser=null;clearTimeout(syncTimer);syncStatus('','Отключено в другой вкладке.');if(route==='transfer')render()}
  if(e.key===storageKey&&e.newValue){
   try{
    const {merged,changes}=mergeState(data,validProgress({data:JSON.parse(e.newValue),format:storageKey}))
    if(changes){data=merged;syncRefresh()}
   }catch{}
  }
 })
 document.addEventListener('focusout',()=>{if(refreshDeferred)setTimeout(()=>{if(refreshDeferred){refreshDeferred=false;syncRefresh()}},80)})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||syncState==='wait')runSync()})
 setInterval(()=>{if(!document.hidden&&syncUser&&!syncBusy)runSync()},45000)
 try{
  if(!localStorage.getItem(syncScope+'-active'))return
  const box=await localVault('read')
  if(!box||syncUser)return
  const previous=await readLogin(box)
  if(String(previous.uid)!==localStorage.getItem(syncScope+'-owner'))throw Error()
  syncUser=previous
  if(route==='transfer')render()
  runSync()
 }catch{syncStatus('error','Повторно подключи GitHub в этом профиле. Локальные записи доступны.')}
}
function transfer(){
 const create='https://github.com/new?name=db-exam-progress&visibility=private'
 const tokenLink='https://github.com/settings/personal-access-tokens/new?name=DB-Exam-'+(stamp()%100000)+'&description=Personal+study+progress&expires_in=14&contents=write'
 const status='<div role="status" id="syncStatus" data-state="'+syncState+'" class="syncStatus">'+esc(syncText||'Прогресс остаётся на устройстве до подключения.')+'</div>'
 const connected=syncUser?'<h2>Личный GitHub · '+esc(syncUser.login)+'</h2>'+status+'<p>Приложение сверяет записи после изменений, при возвращении во вкладку и каждые 45 секунд, пока окно активно. '+(syncUser.remember?'Этот браузер запомнил подключение.':'Подключение действует до закрытия страницы.')+'</p><div class="wrap">'+btn('syncnow','Синхронизировать сейчас','btn primary','RefreshCw')+btn('unlink','Отключить на устройстве','btn')+ext('https://github.com/'+syncUser.login+'/'+remoteName,'Моя копия')+'</div><p class="desc">Отключение сохраняет твои данные. Для полного отзыва доступа '+ext('https://github.com/settings/personal-access-tokens','удали токен в GitHub')+'.</p>':''
 const setup=syncUser?'':'<h2>Подключение через GitHub</h2>'+status+
 '<div class="source"><h3>1. Создай личное хранилище один раз</h3><p>В своём аккаунте создай <b>db-exam-progress</b>. Выбери <b>Private</b>, включи Add README. Не добавляй участников. На втором устройстве пропусти этот шаг.</p>'+ext(create,'Создать репозиторий','btn')+'</div>'+
 '<div class="source"><h3>2. Разреши доступ с этого устройства</h3><p>В GitHub выбери <b>Only select repositories</b> и только <b>db-exam-progress</b>. Нужны <b>Contents → Read and write</b> и стандартное чтение Metadata. Остальные разрешения оставь выключенными. Выбери срок и нажми Generate token. Для ноутбука создай второй токен с теми же ограничениями.</p>'+ext(tokenLink,'Открыть настройки fine-grained token','btn')+'</div>'+
 '<div class="source"><h3>3. Соедини устройства</h3><p>Вставь токен здесь. Он отправляется напрямую в API GitHub. Широкие права этому тренажёру не нужны. Не отправляй токен в чат и не добавляй в Git.</p>'+
 '<label class="syncField" for="githubToken">Личный токен для одного репозитория</label><input id="githubToken" class="syncInput" type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false" autocapitalize="off">'+
 '<p><label><input type="checkbox" id="rememberSync"> Запомнить на моём личном устройстве</label></p><p class="desc">Для автоматического подключения после перезапуска отметь этот пункт. Зашифрованный токен и ключ хранятся в профиле браузера. Любой, кто имеет доступ к профилю или управляет кодом сайта, потенциально может воспользоваться разрешением. Подключай только доверенную копию курса и отдельный личный профиль.</p>'+
 btn('connect','Подключить и объединить прогресс','btn primary','RefreshCw','id="syncConnect"')+'</div>'
 return lead('Синхронизация','Курс открыт для всех. Личный прогресс хранится отдельно. Можно заниматься без аккаунта и подключить второе устройство позже.')+
 '<div class="stack">'+panel(connected+setup)+panel('<h2>Что будет сохранено</h2><p>Отметки плана, карточки, ошибки, последние результаты, записи и черновики SQL попадают в study-v1.json в твоём приватном репозитории. Данные записываются с историей Git. Не вставляй в заметки секреты и реальные данные клиентов.</p>'+callout('Каждая запись сравнивается отдельно. При правке одной заметки на двух устройствах побеждает последняя по часам устройств. Перед переключением дождись «Синхронизировано». Вне сети изменения останутся в браузере до следующего открытия с интернетом.','teal')+'<p class="desc">Незаконченный билет и содержимое временной БД живут в текущей вкладке. Каждый профиль браузера используй для одного человека. Файл на диске и сайт имеют разные локальные хранилища. Чтобы перенести прежний прогресс, первым подключи обновлённый файл по привычному пути.</p>')+
 panel('<h2>Резервная копия</h2><p>Записей в этом браузере — '+Object.keys(data).length+'. Можно сохранить копию и восстановить её вручную. Токен в выгрузку не включается.</p><div class="wrap">'+btn('export','Сохранить прогресс','btn','Download')+btn('import','Загрузить прогресс','btn','Upload')+'<input hidden type="file" id="backup" accept="application/json,.json"></div>')+'</div>'
}
