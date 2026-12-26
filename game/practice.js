"use strict";
// Reuse the course bundle, including its PostgreSQL worker and both test fixtures.
const practice=(()=>{
 const el=id=>document.getElementById(id);
 const dialog=el('sqlExam'),query=el('query'),out=el('feedback');
 let worker,task,graded=false,pending=false,correct;
 const tasks=[];
 function dispose(){worker?.terminate();worker=null}
 function ask(data){
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{dispose();reject(Error('Превышено время ожидания. Попробуй ещё раз.'))},data.init?60000:12000);
   worker.onerror=()=>{clearTimeout(timer);dispose();reject(Error('Ошибка запуска PostgreSQL'))};
   worker.onmessage=({data})=>{
    clearTimeout(timer);
    if(data.error)reject(Error(data.error));else resolve(data)
   };
   worker.postMessage(data)
  })
 }
 async function load(){
  if(worker)return;
  const response=await fetch('../index.html',{signal:AbortSignal.timeout(60000)});
  if(!response.ok)throw Error('HTTP '+response.status);
  const html=await response.text();
  const assets=JSON.parse(html.split('id="assets">')[1].split('</script>')[0]);
  const data=JSON.parse(html.match(/const RAW=([^\r\n]+);/)[1]);
  const lessons=data.courses.split(/\r?\n/).filter(l=>l&&!l.startsWith('@')).map(l=>l.split('|'));
  const list=data.labs.trim().split(/\r?\n/).filter(Boolean)
   .map(l=>l.split('|').map(v=>v.replaceAll('\\n','\n')))
   .filter(row=>row[5]!=='demo')
   .map(([t,title,q,hint,a],i)=>({
    t:+t,title,q,hint,a,
    notes:lessons.filter(l=>+l[5]===i+1).map(l=>l[1]+' — '+l[4]).join('\n\n')
   }));
  if(!list.length)throw Error('Задачи не найдены');
  el('ddl').textContent=data.schema;
  const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(assets.worker),c=>c.charCodeAt(0))],{type:'text/javascript'}));
  try{
   worker=new Worker(url);
   await ask({init:[...assets.blobs,data.schema,data.extra]});
   if(!tasks.length)tasks.push(...list)
  }catch(err){dispose();throw err}
  finally{URL.revokeObjectURL(url)}
 }
 function prepare(c){
  task=c;graded=false;correct=false;
  el('taskName').textContent=c.title;el('taskBody').textContent=c.q;
  query.value='';query.readOnly=false;out.textContent='';
  el('lesson').hidden=true;el('lesson').open=false;el('tables').open=false;el('continueSQL').hidden=true;
  el('leaveSQL').hidden=el('sqlActions').hidden=false
 }
 function table(r){
  return [r.cols.join('  │  '),...r.rows.slice(0,20).map(row=>row.map(v=>
   v===null?'NULL':typeof v==='object'?JSON.stringify(v):String(v)).join('  │  ')),
   'Строк: '+r.rows.length].join('\n')
 }
 function grade(ok,text){
  stopHints();graded=true;correct=ok;query.readOnly=true;
  el('sqlActions').hidden=el('leaveSQL').hidden=true;
  out.textContent=text+(ok?'':'\n\nВариант решения\n'+task.a);
  el('lesson').hidden=!task.notes;el('lessonText').textContent=task.notes;
  el('continueSQL').hidden=false;el('continueSQL').focus()
 }
 async function execute(submit){
  if(graded||pending)return;
  const sql=query.value.trim();
  if(!/^(select|with)\b/i.test(sql)){out.textContent='Начни запрос с SELECT или WITH.';return}
  pending=true;el('sqlActions').inert=true;el('leaveSQL').disabled=true;query.readOnly=true;
  out.textContent='Выполняю…';
  try{
   await load();
   // Even preview runs inside the worker’s isolated test transaction.
   const r=await ask({sql,ref:task.a});
   if(!submit)out.textContent=table(r.result[0]);
   else if(r.test)grade(true,'НИКИТА / Верно на обоих наборах данных.\n'+table(r.result[0]));
   else grade(false,'НИКИТА / Результат отличается'+(r.second?' на втором наборе данных':'')+'.\nТвой результат\n'+table(r.got)+'\n\nОжидалось\n'+table(r.expected))
  }catch(err){out.textContent=err.message+'\nХод не потрачен.'}
  finally{
   pending=false;el('sqlActions').inert=false;el('leaveSQL').disabled=false;
   query.readOnly=graded;out.scrollIntoView({block:'nearest'})
  }
 }
 dialog.oncancel=e=>{if(graded||pending)e.preventDefault()};
 el('trySQL').onclick=()=>execute(false);
 el('sendSQL').onclick=()=>execute(true);
 el('giveUp').onclick=()=>grade(false,'НИКИТА / Пропуск. Мой ход.');
 el('continueSQL').onclick=()=>{dialog.close();fire(correct)};
 query.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();execute(false)}};
 return {load,prepare,tasks,dispose}
})();
