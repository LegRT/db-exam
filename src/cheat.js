// One-screen ultra-dense exam cheatsheet ("Шпаргалка", shortcut: S).
const cheatRows=[
 [1,'DIKW и модели','Данные → Информация → Знание → Мудрость · 3 уровня: внешняя, концептуальная, внутренняя'],
 [2,'Модели и файлы','Реляционная (OLTP, JOIN), документная (Mongo, 16 МБ), графовая (рёбра), колоночная (OLAP) · BLOB → Object Storage'],
 [3,'SQL и JOIN','FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT · фильтр правой таблицы в ON, не в WHERE'],
 [4,'6 норм. форм','1НФ атомарно · 2НФ полная · 3НФ нет транзитив. · НФБК детерминант = СК · 4НФ без ↠ · 5НФ без ложных тройных JOIN'],
 [5,'Индексы и LSM','B-tree (=, диапазоны) · Hash (=) · GIN (JSONB/массив/FTS) · GiST (гео/k-NN) · BRIN (логи) · LSM + Bloom (быстрая запись)'],
 [6,'Транзакции PG','Нет грязного чтения даже в RU · RC: новый снимок на SELECT · RR: нет фантомов, есть write skew · SER (SSI): ловит всё'],
 [7,'Планы запросов','EXPLAIN ANALYZE запускает запрос · читай снизу вверх · cost ≠ мс · следи за rows estimate vs actual и loops'],
 [8,'Безопасность','CONNECT → USAGE → SELECT → RLS USING · владелец обходит RLS без FORCE · TDE диск, E2E клиент'],
 [9,'Распределённые','CAP при разрыве: CP vs AP · кворум R+W>N + версии · 2PC блокируется при падении координатора после PREPARE'],
 [10,'Базы знаний','Факт + правило (вывод) vs RAG (поиск похожих фрагментов) · RDF триплеты, OWL онтологии, SPARQL'],
 [11,'VIEW и триггеры','VIEW пересчитывается всегда · MATERIALIZED VIEW — снимок до REFRESH · STATEMENT сработает даже на 0 строк']
]
function openCheat(){
 const dlg=$('#modal')
 if(!dlg)return
 dlg.classList.add('cheat-dlg')
 dlg.innerHTML=`<div class="split mb"><div class="row" style="gap:10px"><span class="eyebrow" style="color:#F5A6F0">Шпаргалка · все 11 тем</span><kbd class="cheat-kbd">S</kbd></div>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="cheat-grid">${cheatRows.map(([id,title,text])=>`<a class="cheat-item" href="#topic/${id}"><span class="cheat-num">${pad(id)}</span><div><b>${title}</b><p>${text}</p></div></a>`).join('')}</div>
 <div class="split mt"><span class="sm muted">Клик по теме сразу открывает разбор и схемы</span>${btn('sprint:start','Разминка · 5 вопросов','btn','Zap')}</div>`
 dlg.onclose=()=>{dlg.classList.remove('cheat-dlg');dlg.onclose=null}
 dlg.showModal()
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
 document.addEventListener('keydown',e=>{
  if(isLight()||e.ctrlKey||e.metaKey||e.altKey)return
  const tag=e.target?.tagName
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return
  if(e.key?.toLowerCase()==='s'){if($('#modal')?.open&&$('#modal').classList.contains('arcade-modal'))return;e.preventDefault();const dlg=$('#modal');if(dlg?.open&&dlg.classList.contains('cheat-dlg'))dlg.close();else openCheat()}
 })
}
