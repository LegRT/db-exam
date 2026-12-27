// Keep card identifiers independent of display names and preserve the original notes.
const terms=lines(RAW.terms)
const termAliases=new Map()
terms.forEach(([abbr],i)=>abbr.split(' / ').forEach(s=>termAliases.set(s.toUpperCase(),i)))
const termPattern=new RegExp('(?<![\\p{L}\\p{N}_])('+[...termAliases.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}\\p{N}_])','giu')
function termIds(s){
 const found=[...s.matchAll(termPattern)].filter(m=>m[0].length>2||m[0]===m[0].toUpperCase())
 return [...new Set(found.map(m=>termAliases.get(m[0].toUpperCase())))].filter(i=>i!=null)
}
function termRow(i,anchor=true){
 const [abbr,en,ru]=terms[i]
 return '<div class="word" '+(anchor?'id="word'+i+'"':'')+'><b>'+esc(abbr)+'</b><span>'+esc(en)+' <span class="muted">('+esc(ru)+')</span></span></div>'
}
function termHelp(s){
 const hit=termIds(s)
 return hit.length?fold('Расшифровки · '+hit.slice(0,5).map(i=>terms[i][0].split(' / ')[0]).join(', ')+(hit.length>5?' и ещё '+(hit.length-5):''),hit.map(i=>termRow(i,false)).join('')+link('glossary','Весь словарь','textlink','BookOpen'),false,'termhelp'):''
}
const allTitles=RAW.titles.split('\n')
cards.forEach(c=>{c.alias=c.name;c.name=allTitles[c.id]||c.name})
const topicNames=['Database Design and DIKW (базы данных и моделирование)','Data Models (модели данных)','SQL and Relational Algebra (SQL, реляционная модель и алгебра)','Normalization (нормализация и нормальные формы)','Indexes and Storage (индексы и хранение)','Transactions and Concurrency (транзакции и конкурентный доступ)','Query Planning and Profiling (планирование, статистика и профилирование)','Database Security (безопасность и модели доступа)','Distributed Databases (распределённые базы данных)','Базы знаний и вывод (Knowledge Bases and Inference)','Функции, процедуры, триггеры и представления (Stored Routines, Triggers and Views)']
topic.forEach((t,i)=>{t.alias=t.title;t.title=topicNames[i]})
function glossaryResults(q){
 const list=terms.map((v,i)=>[v,i]).filter(([v])=>normalize(v.join(' ')).includes(normalize(q))).sort(([a],[b])=>a[0].localeCompare(b[0],'en',{numeric:true}))
 return list.map(([,i])=>termRow(i)).join('')||'<p class="muted">Совпадений нет. Попробуй часть слова или перевод.</p>'
}
function glossary(){
 return lead('Словарь','Сокращение, полное название и перевод. Введи, например, «изоляция», GIN или ACID.',terms.length+' терминов')+panel('<input type="search" id="wordFilter" placeholder="Найти термин или перевод" aria-label="Найти в словаре"><div id="words" class="mt">'+glossaryResults('')+'</div>')
}
const clarifications={
 1:'В конспекте разобраны D, I и K. W означает Wisdom (мудрость), то есть применение знания для решения с учётом цели. Например, ускорить поставку, если потери от дефицита выше доплаты.',
 11:'Relational (реляционная) описывает логическую модель, Columnar (колоночное хранение) — физическое размещение. В сравнении лекции подразумевается строковое хранение для OLTP. Реляционная аналитическая СУБД тоже может хранить данные по столбцам.',
 20:'Из 1000 строк подошли 20. Мощность результата равна 20, селективность предиката у планировщика равна 20/1000 = 0,02.',
 22:'DEFAULT подставляет значение при пропуске, CHECK проверяет условие. Для обязательного поля добавь NOT NULL. Неизвестный результат CHECK допускается.',
 41:'Для каждой нетривиальной зависимости X → Y определитель X должен быть суперключом. Минимальность здесь не требуется. Проверь все потенциальные ключи, даже если первичный простой.',
 45:'Например, итог заказа можно получить из позиций. Если сумма сохранена отдельно, определи, кто её пересчитает при изменении количества и как проверить расхождение.',
 55:'Latch (защёлка) кратковременно защищает внутреннюю структуру. Row lock (блокировка строки) координирует транзакции.',
 83:'Права на public зависят от версии и настроек. С PG 15 в новой базе у PUBLIC по умолчанию нет CREATE в этой схеме. Объект не становится общедоступным только из-за своего расположения.',
 102:'Сначала проверь, выводится ли факт из правил. Если нельзя установить ни факт, ни его отрицание, при открытом мире ответ останется неизвестным. Открытость самой базы знаний означает возможность запросить новые сведения.',
 110:'SELECT INTO STRICT требует ровно одну строку. Ноль строк даёт NO_DATA_FOUND, две — TOO_MANY_ROWS. Атрибут функции STRICT касается NULL в аргументах. После команды FOUND хранит логический признак, ROW_COUNT — число строк.',
 129:'Уточни, какие ключи допустимы. Если машина не входит ни в один потенциальный ключ и пара (сотрудник, дата) не суперключ, эта зависимость нарушает уже 3НФ.'
}
function guidedCard(c,training){
 const extra=clarifications[c.id]
 const related=(mergedCards.get(c.id)||[]).map(id=>{
  const original=cards[id]
  if(training&&!practiceSource(original))return ''
  const source=practiceSource(original)?'':excerptPanel(original)
  return fold(esc(topicNotes[id][0]),'<p>'+esc(topicNotes[id][1])+'</p>'+source)
 }).join('')
 return topicAdditions(c,training)+originalCard(c,training)+related+(extra?callout('<b>Как уточнить на экзамене</b><p>'+esc(extra)+'</p>','teal'):'')+termHelp(c.name+' '+(c.sourceOnly?c.alias:c.strict+' '+c.ex))+(c.id===12?link('compare','JSONB с нуля','textlink','BookOpen'):'')
}
