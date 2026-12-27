// 3-step SQL Detective quest built directly on the real src/schema.sql shop data.
const detectiveCases=[
 {
  tag:'Улика 1 / 3',
  title:'Заказ-призрак без владельца',
  story:'В отчёте выручки лишние 200 ₽, но в таблице clients такого покупателя нет. Найди id оплаченного заказа с пустым client_id.',
  sql:"SELECT id, total, status, meta->>'channel' AS channel\nFROM orders\nWHERE client_id IS NULL AND status = 'paid';",
  answer:'17',
  options:[['14','заказ 14'],['16','заказ 16'],['17','заказ 17']],
  explain:'Заказ 17 (200 ₽, канал web, 2026-12-04) — гостевой: client_id = NULL. INNER JOIN по clients молча потерял бы его.'
 },
 {
  tag:'Улика 2 / 3',
  title:'Отменённый заказ без товаров',
  story:'Кто-то оформил заказ на 100 ₽, отменил его, и в таблице items от него не осталось ни одной строки. Какой это заказ?',
  sql:"SELECT o.id, c.name, o.status, o.total\nFROM orders o\nLEFT JOIN clients c ON c.id = o.client_id\nWHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.order_id = o.id);",
  answer:'16',
  options:[['15','заказ 15'],['16','заказ 16'],['12','заказ 12']],
  explain:'Заказ 16 у Майи (Тула, status = cancelled, meta = \'{}\'). Антисоединение NOT EXISTS находит его за один проход.'
 },
 {
  tag:'Улика 3 / 3',
  title:'Ловушка с двумя видами null',
  story:'У одного заказа ключ channel физически есть в JSONB, но значение внутри — JSON null. Оператор ->> вернёт обычный SQL NULL. Кто владелец заказа?',
  sql:"SELECT o.id, c.name, (o.meta ? 'channel') AS has_key,\n       jsonb_typeof(o.meta->'channel') AS json_type\nFROM orders o\nJOIN clients c ON c.id = o.client_id\nWHERE (o.meta ? 'channel') AND o.meta->'channel' = 'null'::jsonb;",
  answer:'Макс',
  options:[['Ира','Ира'],['Макс','Макс'],['Майя','Майя']],
  explain:'Заказ 14 принадлежит Максу (Тула). Ключ channel присутствует, его JSON-тип — null, а не отсутствие ключа как в заказе 16.'
 }
]
let detState=null
const detTxt=s=>typeof applyDbText==='function'?applyDbText(s):s
const detAnswer=c=>detTxt(c.answer)
function openDetective(){
 detState={i:0,solved:0,picked:null}
 renderDetective()
}
function renderDetective(){
 const dlg=$('#modal'),s=detState
 if(!dlg||!s)return
 dlg.classList.add('det-dlg')
 dlg.onclose=()=>{dlg.classList.remove('det-dlg');dlg.onclose=null}
 if(s.i>=detectiveCases.length){
  const chick=s.solved===3?'815':'1658'
  dlg.innerHTML=`<div class="split mb"><span class="eyebrow" style="color:#F5A6F0">SQL-детектив</span>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
  <div class="result-head">${mascot(chick,'chick-md','')}<div><div class="neon-num neon-score">${s.solved}/3</div><p class="desc">${s.solved===3?'Дело раскрыто — все три аномалии найдены!':'Неплохо! Можно переиграть и добить все улики.'}</p></div></div>
  <div class="actions">${btn('detective:start','Заново','btn primary','RotateCcw')}${btn('close','Закрыть','btn')}</div>`
  if(!dlg.open)dlg.showModal()
  return
 }
 const c=detectiveCases[s.i],ans=detAnswer(c),ok=s.picked===ans
 const themeTag=typeof DB_THEMES!=='undefined'&&DB_THEMES[dbTheme]?' · '+DB_THEMES[dbTheme].label:''
 dlg.innerHTML=`<div class="split mb"><span class="eyebrow" style="color:#F5A6F0">SQL-детектив · ${c.tag}${esc(themeTag)}</span>${btn('close',icon('X'),'close','','aria-label="Закрыть"')}</div>
 <div class="mb">${indicator(s.i+(s.picked?1:0),detectiveCases.length)}</div>
 <h3 style="margin:0 0 8px;font-size:19px">${esc(detTxt(c.title))}</h3>
 <p style="margin:0 0 14px;color:var(--text-2);font-size:14px;line-height:1.6">${esc(detTxt(c.story))}</p>
 ${fold('Показать SQL-запрос улики',code(c.sql)+`<div class="wrap">${btn('detective:try','Открыть в редакторе','btn','SquareTerminal')}</div>`,false,'det-sql')}
 <div class="det-opts mt">${c.options.map(([val,label])=>{const v=detTxt(val),lbl=detTxt(label);return `<button class="btn${s.picked?(v===ans?' positive':v===s.picked?' det-wrong':''):''}" data-act="detective:pick:${esc(v)}" ${s.picked?'disabled':''}>${esc(lbl)}</button>`}).join('')}</div>
 ${s.picked?`<div class="sprint-res ${ok?'ok':'bad'} mt"><b>${ok?'Точно в цель!':'Не та улика'}</b><p>${esc(detTxt(c.explain))}</p></div><div class="actions">${btn('detective:next',s.i+1<detectiveCases.length?'Следующая улика':'Итог дела','btn primary','ArrowRight')}</div>`:''}`
 if(!dlg.open)dlg.showModal()
}
function loadDetectiveSql(){
 const c=detectiveCases[detState?.i||0]
 if(!c)return
 $('#modal')?.close?.()
 location.hash='lab/1'
 set('sql-1',c.sql)
 setTimeout(()=>{const ed=$('#editor');if(ed){ed.value=c.sql;ed.focus()}},80)
}
