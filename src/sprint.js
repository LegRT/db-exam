// Quick 5-question True/False blitz ("Разминка") for active recall without exam pressure.
const sprintPool=[
 ['Фильтр правой таблицы в WHERE после LEFT JOIN сохраняет клиентов без заказов.',false,'WHERE выполняется после JOIN и пропускает только TRUE — строки с NULL отсеиваются, превращая LEFT JOIN в INNER JOIN.'],
 ['В PostgreSQL даже уровень READ UNCOMMITTED не допускает грязного чтения.',true,'MVCC показывает только зафиксированные версии строк; READ UNCOMMITTED в PostgreSQL работает как READ COMMITTED.'],
 ['Фильтр Блума может дать ложноотрицательный ответ (сказать «нет», когда ключ есть).',false,'Ложноотрицательных ответов не бывает: если хотя бы один бит равен 0, ключа в этом SSTable точно нет.'],
 ['Отношение с простым первичным ключом в 3НФ автоматически находится в НФБК.',true,'Если все ключи простые, ни один нетривиальный определитель не может быть частью составного ключа.'],
 ['Уровень REPEATABLE READ в PostgreSQL полностью защищает от write skew.',false,'RR устраняет фантомы, но пропускает запись в разные строки при общем инварианте (нужен SERIALIZABLE или блокировка).'],
 ['Классический двухфазный коммит (2PC) может заблокироваться при падении координатора после PREPARE.',true,'Участники уже пообещали YES и держат блокировки до получения решения COMMIT/ABORT от координатора.'],
 ['Прозрачное шифрование (TDE) защищает данные от SQL-инъекций.',false,'Для работающего сервера файлы уже расшифрованы: SQL-запросы возвращают открытые данные.'],
 ['Алиас столбца из SELECT можно использовать в WHERE того же запроса.',false,'WHERE выполняется раньше SELECT, поэтому алиасы SELECT видны только в ORDER BY (и в некоторых диалектах в GROUP BY).'],
 ['NO ACTION у отложенного внешнего ключа проверяется при COMMIT, а RESTRICT — сразу.',true,'DEFERRABLE INITIALLY DEFERRED работает для NO ACTION, но RESTRICT нельзя отложить.'],
 ['При N=5, W=3, R=2 пересечение множеств записи и чтения гарантировано.',false,'3 + 2 = 5, а нужно строго больше N (R + W > N), например W=3 и R=3.'],
 ['TIMESTAMPTZ хранит момент времени в UTC и конвертирует его под часовой пояс сессии.',true,'Поэтому для логов, оплат и аудита используют TIMESTAMPTZ, а не TIMESTAMP.'],
 ['VIEW автоматически сохраняет снимок данных и требует REFRESH после UPDATE.',false,'Это делает MATERIALIZED VIEW. Обычный VIEW каждый раз пересчитывает запрос по актуальным данным.'],
 ['Команда INSERT ... ON CONFLICT DO UPDATE атомарно заменяет пару SELECT → INSERT/UPDATE.',true,'Это встроенный UPSERT в PostgreSQL без гонки между проверкой и вставкой.'],
 ['В 5НФ проверка соединения трёх попарных проекций всегда даёт исходную таблицу без лишних строк.',false,'Без явного бизнес-правила (зависимости соединения) JOIN проекций способен породить фиктивные тройки.']
]
let sprintState=null
function startSprint(){
 sprintState={qs:shuffle(sprintPool).slice(0,5),i:0,score:0,streak:0,answered:false,pick:null}
 renderSprint()
}
function renderSprint(){
 const dlg=$('#modal'),s=sprintState
 if(!dlg||!s)return
 dlg.classList.add('sprint-modal')
 if(s.i>=s.qs.length){
  const chick=s.score===5?'815':s.score>=3?'1658':'1557'
  const msg=s.score===5?'Чистая победа — все 5 в точку!':s.score>=3?'Крепко, повтори промахи перед экзаменом.':'Отличная разминка — как раз отловили пробелы.'
  dlg.innerHTML=`<div class="split mb"><span class="eyebrow" style="color:#F5A6F0">Быстрая разминка</span>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
  <div class="result-head">${mascot(chick,'chick-md','')}<div><div class="neon-num neon-score">${s.score}/${s.qs.length}</div><p class="desc">${msg}</p></div></div>
  <div class="actions">${btn('sprint:start','Ещё 5 вопросов','btn primary','Shuffle')}${btn('close','Закрыть','btn')}</div>`
  if(!dlg.open)dlg.showModal()
  return
 }
 const [q,ans,why]=s.qs[s.i],ok=s.answered&&s.pick===ans
 dlg.innerHTML=`<div class="split mb"><div class="row" style="gap:10px"><span class="eyebrow" style="color:#F5A6F0">Вопрос ${s.i+1} из ${s.qs.length}</span>${s.streak>=2?`<span class="tag">${s.streak} подряд</span>`:''}</div>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="mb">${indicator(s.i+(s.answered?1:0),s.qs.length)}</div>
 <h3 class="sprint-q">${esc(q)}</h3>
 ${s.answered?`<div class="sprint-res ${ok?'ok':'bad'}"><b>${ok?'Верно!':'Неверно'}</b><p>${esc(why)}</p></div><div class="actions">${btn('sprint:next',s.i+1<s.qs.length?'Дальше':'Итог','btn primary','ArrowRight')}</div>`:
 `<div class="sprint-btns"><button class="btn" data-act="sprint:true">Верно</button><button class="btn" data-act="sprint:false">Неверно</button></div>`}`
 dlg.onclose=()=>{dlg.classList.remove('sprint-modal');dlg.onclose=null}
 if(!dlg.open)dlg.showModal()
}
function answerSprint(val){
 const s=sprintState
 if(!s||s.answered)return
 s.answered=true;s.pick=val
 const right=s.qs[s.i][1]===val
 if(right){s.score++;s.streak++;if(typeof sparkBurst==='function')sparkBurst($('[data-act="sprint:'+(val?'true':'false')+'"]'))}
 else s.streak=0
 renderSprint()
}
