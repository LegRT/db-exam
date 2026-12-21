const jsonSteps=lines(RAW.jsonsteps)
const jsonStart=labs.length+1
for(const [i,[name,task,answer,predict,hint]] of jsonSteps.entries()){
 const l={id:labs.length+1,t:2,name,task:task+' '+predict,hint,answer,demo:true,from:'compare/1/json'+i,jsn:true}
 labs.push(l)
}
const sampleMeta={channel:'app',tags:['vip','gift'],delivery:{days:2}}
function pathExplorer(n=0){
 const variants=[
 ["meta","jsonb",sampleMeta,'Вся колонка meta содержит объект с тремя ключами.'],
 ["meta->'tags'","jsonb",sampleMeta.tags,'Внутри JSONB остался массив. Выбери элемент по его индексу.'],
 ["meta->'tags'->>0","text",sampleMeta.tags[0],'Индекс 0 выбирает первую метку. Последняя стрелка извлекла текст.'],
 ["meta->'delivery'","jsonb",sampleMeta.delivery,'У объекта delivery есть собственный ключ days.'],
 ["meta #>> '{delivery,days}'","text",String(sampleMeta.delivery.days),'Получили текст. С ним нельзя складывать дни без явного преобразования.'],
 ["(meta #>> '{delivery,days}')::int + 1","integer",sampleMeta.delivery.days+1,'Выполнили числовое сложение. В результате три дня.']
 ]
 const [expr,type,v,desc]=variants[n]
 return '<div class="wrap">'+['Документ','Массив','Первая метка','Доставка','Срок','Ещё день'].map((s,i)=>btn('path:'+i,s,'chip '+(n===i?'sel':''))).join('')+'</div>'+code('SELECT '+expr+' FROM orders WHERE id=11;')+tab(['Что вернётся','Тип PostgreSQL'],[[v,type]])+callout(desc,'teal')
}
function jsonIntro(){
 const ddl="CREATE TABLE orders (\n  id int PRIMARY KEY,\n  client_id int REFERENCES clients(id),\n  day date NOT NULL,\n  total int NOT NULL CHECK (total >= 0),\n  status text NOT NULL CHECK (status IN ('paid','new','cancelled')),\n  meta jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(meta)='object')\n);"
 return '<p><b>Простыми словами.</b> В строке заказа есть ячейка, в которую можно положить сразу несколько связанных деталей. Для доставки там будет срок, для самовывоза — код пункта выдачи. SQL умеет читать отдельные значения внутри этой ячейки.</p>'+
 fold('Строгое определение и устройство таблицы','<p><b>JSON (JavaScript Object Notation)</b> — текстовый формат записи данных. <b>JSONB (двоичное представление JSON)</b> — тип PostgreSQL, который хранит разобранное значение JSON во внутреннем формате. Сервер проверяет вход при записи. При чтении не требуется заново разбирать исходный текст. Для поиска по содержимому доступны индексы.</p><p>Вот определение таблицы, которая уже создана в редакторе. Прочитай последнюю строку с именем meta.</p>'+code(ddl)+'<p><b>NOT NULL</b> запрещает пропуск всей ячейки. <b>DEFAULT</b> подставляет пустой объект {}, когда колонку пропустили при вставке. <b>CHECK</b> оставляет допустимыми только объекты. Сам тип jsonb также допускает числа, массивы и другие значения JSON.</p><p>Сумма нужна для каждого заказа и участвует в отчётах. Для неё подойдёт обычная числовая колонка с проверкой. Срок курьерской доставки зависит от способа получения, поэтому его можно положить в meta. Если срок станет обязательным для каждого заказа, пересмотри это решение.</p>')
}
function compare(){
 return lead('JSONB в PostgreSQL','Разберём поля одного заказа, научимся читать, фильтровать и менять их. В конце сравним два способа хранить тот же заказ.','11 шагов · учебная таблица orders')+
 '<div class="stack">'+panel('<h2>Одна строка, одна колонка с документом</h2>'+jsonIntro()+'<p>Заказ 11 оплачен на 900 ₽. Его обычные поля проверяет схема таблицы. В колонке <b>meta</b> лежат дополнительные сведения о покупке. Внутри объекта можно хранить строку, число, логическое значение, массив, другой объект и null.</p>'+tab(['id','client_id','total','status','meta'],[[11,1,900,'paid','↓ JSONB']])+'<div class="grid"><div>'+code(JSON.stringify(sampleMeta,null,2))+'</div><div><h3 class="mt">Как прочитать запись</h3><p><b>{ }</b> — объект с парами «ключ и значение». Ключ channel хранит строку app.</p><p><b>[ ]</b> — массив. В tags две метки, их номера 0 и 1.</p><p><b>delivery</b> — вложенный объект. days хранит число 2.</p></div></div><p>Нажимай на шаги и следи за типом результата.</p><div id="jsonpath">'+pathExplorer()+'</div><div class="actions">'+link('compare/1/stores','Сразу к сравнению с MongoDB','textlink','Columns3')+'</div>')+
 panel('<h2>От чтения к изменению</h2><p class="desc">Сначала предскажи результат. В редакторе можно изменить запрос и вернуться к текущему шагу. Примеры с записью сами выполняют откат.</p>'+jsonSteps.map(([title,text,sql,q,ans],i)=>'<details class="jsonlesson" id="json'+i+'" '+(anchor==='json'+i||(!anchor&&!i)?'open':'')+'><summary>'+tag(pad(i+1),'gray')+esc(title)+'</summary><div><p>'+esc(text)+'</p>'+code(sql)+'<b>'+esc(q)+'</b>'+fold('Проверить прогноз',callout(esc(ans),'teal'))+'<div class="actions">'+link('lab/'+(jsonStart+i),'Открыть в редакторе','btn primary','Play')+'</div></div></details>').join(''))+
 panel('<h2>Шпаргалка по операторам</h2>'+tab(['Оператор','Результат','Прочитай вслух'],[['->','jsonb','Достань значение, оставь в JSONB'],['->>','text','Достань как обычный текст'],['#> / #>>','jsonb / text','Пройди сразу по нескольким ключам'],['?','boolean','Есть такой ключ или строка в массиве на этом уровне?'],['@>','boolean','Содержит ли документ этот фрагмент?'],['jsonb_set','jsonb','Верни копию с изменённым полем']])+'<div class="wrap mt">'+[2,15,16,23].map(i=>link('lab/'+i,'№ '+i+' · '+labs[i-1].name,'chip')).join('')+'</div><p class="desc">Дополнение к конспекту по документации PostgreSQL. В примерах используется тип jsonb.</p>'+linksFor(['datatype-json','functions-json']))+
 termHelp('JSON JSONB SQL GIN B-tree BSON OLTP')+'<div id="stores">'+compareStores()+'</div></div>'
}
