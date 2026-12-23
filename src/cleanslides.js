// Crisp 1:1 HTML/CSS recreations of original lecture slides (16:9, container-scaled with cqi).
// Keys use "<lectureNumber>:<slideNumber>", matching A.slides[n-1][page-1].
const lec1=(t,items)=>({cls:'cs-lec1',title:t,body:'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'})
const lec2=(t,sub,items)=>({cls:'cs-lec2',title:t,sub,body:'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'})
const tbl=(head,rows,cls='',cap='')=>(cap?'<div class="cs-tcap">'+cap+'</div>':'')+'<table class="cs-tbl '+cls+'"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>{const rc=r._c?' class="'+r._c+'"':'';const cells=r._c?r.cells:r;return '<tr'+rc+'>'+cells.map(c=>typeof c==='object'?'<td class="'+c.c+'">'+c.t+'</td>':'<td>'+c+'</td>').join('')+'</tr>'}).join('')+'</tbody></table>'
function vennSvg(mode,x,y){
 // mode: 'left','inner','right','leftOnly','rightOnly','full','fullOuter'
 const cxA=x+42,cxB=x+88,cy=y+42,r=36
 const id='v'+mode
 const green='#8CC13F',stroke='#4A4A4A'
 const fillA=(mode==='left'||mode==='leftOnly'||mode==='full'||mode==='fullOuter')?green:'none'
 const fillB=(mode==='right'||mode==='rightOnly'||mode==='full'||mode==='fullOuter')?green:'none'
 const fillI=(mode==='inner'||mode==='left'||mode==='right'||mode==='full')?green:'#FFFFFF'
 return `<defs>
  <clipPath id="${id}A"><circle cx="${cxA}" cy="${cy}" r="${r}"/></clipPath>
  <clipPath id="${id}B"><circle cx="${cxB}" cy="${cy}" r="${r}"/></clipPath>
 </defs>
 <circle cx="${cxA}" cy="${cy}" r="${r}" fill="${fillA}"/>
 <circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fillB}"/>
 <circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fillI}" clip-path="url(#${id}A)"/>
 <circle cx="${cxA}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="2.6"/>
 <circle cx="${cxB}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="2.6"/>
 <text x="${cxA-14}" y="${cy+7}" font-size="21" font-weight="700" text-anchor="middle" fill="${fillA===green?'#FFFFFF':stroke}">A</text>
 <text x="${cxB+14}" y="${cy+7}" font-size="21" font-weight="700" text-anchor="middle" fill="${fillB===green?'#FFFFFF':stroke}">B</text>`
}
const LEC3_JOIN_SVG=`<svg viewBox="0 0 960 410" xmlns="http://www.w3.org/2000/svg" class="cs-join-svg" aria-label="SQL JOIN diagram">
 <text x="480" y="34" font-size="24" font-weight="800" text-anchor="middle" fill="#1F1F1F" font-family="inherit">SQL JOIN</text>
 <g transform="translate(88,16)">${vennSvg('left',0,0)}</g>
 <text x="98" y="122" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="98" y="135" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">LEFT JOIN TableB B</text>
 <text x="98" y="148" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key;</text>

 <g transform="translate(415,82)">${vennSvg('inner',0,0)}</g>
 <text x="480" y="188" font-size="10.2" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A INNER JOIN TableB B ON A.key = B.key;</text>

 <g transform="translate(742,16)">${vennSvg('right',0,0)}</g>
 <text x="752" y="122" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="752" y="135" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">RIGHT JOIN TableB B</text>
 <text x="752" y="148" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key;</text>

 <g transform="translate(88,176)">${vennSvg('leftOnly',0,0)}</g>
 <text x="98" y="282" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="98" y="295" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">LEFT JOIN TableB B</text>
 <text x="98" y="308" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key</text>
 <text x="98" y="321" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">WHERE B.key IS NULL;</text>

 <g transform="translate(742,176)">${vennSvg('rightOnly',0,0)}</g>
 <text x="752" y="282" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="752" y="295" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">RIGHT JOIN TableB B</text>
 <text x="752" y="308" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key</text>
 <text x="752" y="321" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">WHERE A.key IS NULL;</text>

 <g transform="translate(260,248)">${vennSvg('full',0,0)}</g>
 <text x="325" y="354" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A LEFT JOIN TableB B</text>
 <text x="325" y="367" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">UNION</text>
 <text x="325" y="380" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A RIGHT JOIN TableB B</text>

 <g transform="translate(570,248)">${vennSvg('fullOuter',0,0)}</g>
 <text x="635" y="354" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A LEFT JOIN TableB B</text>
 <text x="635" y="367" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">UNION</text>
 <text x="635" y="380" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A RIGHT JOIN TableB B</text>
 <text x="635" y="393" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">WHERE A.key IS NULL OR B.key IS NULL</text>
</svg>`
const CLEAN_SLIDES={
 '1:1':lec1('Логический уровень',[
  'Для реляционной модели: «Сущность Пользователь превращается в таблицу users с полями: id (число), email (текст), password_hash (текст)».',
  'Проектируется структура, но ещё без привязки к производительности и конкретной СУБД.'
 ]),
 '1:2':lec1('Физический уровень',[
  'На какие диски будут положены данные?',
  'Какие индексы создать для ускорения поиска?',
  'Как партиционировать данные?'
 ]),
 '2:1':lec2('Модели данных','Выбор',[
  'Это решение определяет, насколько система будет производительной, масштабируемой, гибкой и в конечном итоге — успешной.',
  'Неверный выбор модели данных подобен выбору неправильного фундамента для здания'
 ]),
 '2:2':lec2('Реляционная','Особенности',[
  'Организует данные в виде двухмерных таблиц.',
  'Используют структурированный язык запросов (SQL) для запросов.',
  'ACID - свойства'
 ]),
 '2:3':lec2('Реляционная','Преимущества',[
  'Благодаря механизму ключей, ограничений и транзакций обеспечивается целостность и непротиворечивость данных.',
  'Использование SQL как стандарта облегчает разработку и поддержку приложений, а также миграцию данных между системами.',
  'Процесс нормализации позволяет устранить избыточность данных и аномалии'
 ]),
 '2:4':lec2('Реляционная','Недостатки',[
  'Изменение структуры таблиц на работающей системе может быть сложной и дорогой операцией.',
  'Горизонтальное масштабирование реляционных баз данных зачастую сложнее реализовать по сравнению с некоторыми NoSQL решениями',
  'Сложные JOIN-запросы на огромных таблицах могут выполняться медленно.',
  'Неэффективна для хранения иерархических (древовидных) или графовых данных.'
 ]),
 '2:5':lec2('Реляционная','Применение',[
  'OLTP-системы',
  'Системы с высокими требованиями к целостности',
  'Данные четко структурированы'
 ]),
 '2:6':lec2('Реляционная','Реализации',[
  'Postgres',
  'MySQL',
  'SQLite',
  'MariaDB',
  'Microsoft SQL Server',
  'Oracle DB',
  'YDB (Распределенная СУБД)'
 ]),
 '2:7':lec2('Колоночная','Особенности',[
  'Вместо того чтобы хранить каждую запись целиком, данные организуются по столбцам.',
  'Относятся к семейству NoSQL'
 ]),
 '2:8':lec2('Колоночная','Преимущества',[
  'Высокая производительность аналитических запросов',
  'Эффективное сжатие данных',
  'Улучшенная производительность ввода-вывода',
  'При горизонтальном масштабировании почти линейное увеличение производительности'
 ]),
 '2:9':lec2('Колоночная','Недостатки',[
  'Операции, характерные для OLTP-систем, работают менее эффективно',
  'При частых изменениях данных могут возникать дополнительные сложности в синхронизации и обеспечении целостности данных между столбцами.'
 ]),
 '2:10':lec2('Колоночная','Реализации',[
  'Cassandra',
  'ScyllaDB',
  'Google BigQuery',
  'ClickHouse (колоночная реляционная СУБД)'
 ]),
 '2:11':lec2('Документоориентированная','Преимущества',[
  'Возможность изменения структуры документов без необходимости модифицировать общую схему базы данных',
  'Документы в формате JSON или BSON естественным образом отображаются на объекты в ЯП',
  'Простота горизонтальной масштабируемости'
 ]),
 '2:12':lec2('Документоориентированная','Недостатки',[
  'Ограничения целостности данных',
  'Сложность запросов',
  'Потенциальная избыточность'
 ]),
 '2:13':lec2('Документоориентированная','Применение',[
  'Хранения логов',
  'OLTP-системы',
  'Разработка MVP',
  'Данные неструктурированы',
  'Обработка больших объемов данных'
 ]),
 '2:14':lec2('Графовая','Особенности',[
  'Вместо традиционных таблиц, как в реляционных базах данных, здесь основными объектами являются: узлы, ребра, свойства',
  'Относятся к семейству NoSQL'
 ]),
 '2:15':lec2('Графовая','Преимущества',[
  'Запросы, направленные на поиск путей, обход графа или анализ связей, выполняются очень быстро.',
  'Нет жестко фиксированной схемы',
  'Легко добавлять новые типы связей и узлов без необходимости пересмотра всей структуры данных'
 ]),
 '2:16':lec2('Ключ-значение','Особенности',[
  'Данные организованы в виде пар «ключ–значение»',
  'Значение может быть произвольного типа'
 ]),
 '2:17':lec2('Ключ-значение','Преимущества',[
  'Операции получения, вставки и удаления данных осуществляются за (O(1))',
  'Быстрые и требуют мало ресурсов'
 ]),
 '2:18':lec2('Ключ-значение','Недостатки',[
  'Не подходят для сложных запросов, агрегаций или выборок по значениям внутри хранимых данных',
  'Не поддерживается сложное моделирование связей между данными'
 ]),
 '2:19':lec2('Ключ-значение','Применение',[
  'Кэширование данных',
  'Хранение сессионных данных',
  'Реализация очередей',
  'Хранение конфигурационных данных'
 ]),
 '2:20':lec2('Ключ-значение','Реализации',[
  'Redis',
  'Memcached',
  'Etcd',
  'Kafka (Брокер сообщений)'
 ]),
 '2:21':lec2('Временные ряды','Преимущества',[
  'Оптимизация на высокую скорость записи',
  'Позволяет легко делать агрегации и интерполяции',
  'Хранение больших объемов данных',
  'Быстрый доступ к данным за определённые временные интервалы'
 ]),
 '2:22':lec2('Временные ряды','Применение',[
  'Мониторинг и логирование',
  'Финансовые рынки',
  'Интернет вещей'
 ]),
 '2:23':lec2('Векторная','Особенности',[
  'Данные сохраняются в виде векторов вещественных чисел'
 ]),
 '2:24':lec2('Векторная','Преимущества',[
  'Позволяют быстро выполнять запросы поиска похожих векторов благодаря специальным индексам и алгоритмам (напр. Hierarchical Navigable Small World)'
 ]),
 '2:25':lec2('Векторная','Применение',[
  'Рекомендательные системы',
  'Поиск по смыслу',
  'Кластеризация'
 ]),
 '2:26':lec2('Векторная','Реализации',[
  'Pinecone',
  'Milvus'
 ]),
 '2:27':lec2('Хранилище данных','Особенности',[
  'предназначены для работы с файлами, такими как документы, изображения, видео, аудиофайлы.',
  'располагаются в каталогах и подкаталогах',
  'Хранит помимо файла - метаданные',
  'Доступ к файлам осуществляется по их именам и путям в файловой системе'
 ]),
 '2:28':lec2('Хранилище данных','Преимущества',[
  'Интеграция с операционными системами и стандартными программами для работы с файлами',
  'Позволяет выстраивать сложные модели доступа',
  'Позволяет разворачивать CDN (Content Delivery Network)'
 ]),
 '2:29':lec2('Хранилище данных','Недостатки',[
  'Поиск данных осуществляется по именам файлов и метаданным, а не по содержимому'
 ]),
 '2:30':lec2('Хранилище данных','Применение',[
  'Хранение слабоструктурированной информации (картинки, видео, документы, чертежи, аудио)'
 ]),
 '2:31':lec2('Хранилище данных','Реализации',[
  'Amazon S3',
  'MinIO'
 ]),
 '3:1':lec2('Реляционная модель','Атрибут',[
  'У каждого атрибута должно быть уникальное имя в пределах своей таблицы',
  'В каждом кортеже содержится значение атрибута, которое принадлежит домену атрибута.'
 ]),
 '3:2':lec2('Реляционная модель','Виды атрибутов',[
  'Простой',
  'Составной',
  'Однозначный',
  'Многозначный',
  'Производный'
 ]),
 '3:3':lec2('Реляционная модель','Типы данных',[
  'Целочисленные типы (smallint, int, bigint)',
  'С плавающей точкой (real, double)',
  'Строки (varchar, char, text)',
  'Дата и время (date, time, timestamp, interval)',
  'Логический (bool)',
  'Геометрические типы (point, path, line)',
  'json'
 ]),
 '3:4':lec2('Реляционная модель','Null',[
  'SELECT 1 = NULL вернет NULL',
  '1 &lt;&gt; NULL вернет NULL',
  'SELECT 1 IS NULL вернет 0',
  'NULL is NULL вернет 1'
 ]),
 '3:5':lec2('Реляционная модель','Числовые типы',[
  'Фиксированные(SMALLINT, INT, BIGINT)',
  'DECIMAL(M, D)',
  'Плавающая точка (REAL, DOUBLE)',
  'Денежный',
  'Автоинкрементные(SMALLSERIAL, SERIAL, BIGSERIAL)'
 ]),
 '3:6':lec2('DML','',[
  'SELECT - выборка данных',
  'INSERT - вставка новых данных',
  'UPDATE - обновление данных',
  'DELETE - удаление данных',
  'MERGE - слияние данных'
 ]),
 '3:7':lec2('DDL','',[
  'CREATE TABLE',
  'ALTER TABLE',
  'DROP',
  'TRUNCATE'
 ]),
 '3:8':{
  cls:'cs-lec2 cs-lec3-code',
  title:'SELECT',
  sub:'Кусочек документации PostgreSQL 16',
  body:`<pre class="cs-pre">[ WITH [ RECURSIVE ] <i>with_query</i> [, ...] ]
SELECT [ ALL | DISTINCT [ ON ( <i>expression</i> [, ...] ) ] ]
    [ * | <i>expression</i> [ [ AS ] <i>output_name</i> ] [, ...] ]
    [ FROM <i>from_item</i> [, ...] ]
    [ WHERE <i>condition</i> ]
    [ GROUP BY [ ALL | DISTINCT ] <i>grouping_element</i> [, ...] ]
    [ HAVING <i>condition</i> ]
    [ WINDOW <i>window_name</i> AS ( <i>window_definition</i> ) [, ...] ]
    [ { UNION | INTERSECT | EXCEPT } [ ALL | DISTINCT ] <i>select</i> ]
    [ ORDER BY <i>expression</i> [ ASC | DESC | USING <i>operator</i> ] [ NULLS { FIRST | LAST } ] [, ...] ]
    [ LIMIT { <i>count</i> | ALL } ]
    [ OFFSET <i>start</i> [ ROW | ROWS ] ]
    [ FETCH { FIRST | NEXT } [ <i>count</i> ] { ROW | ROWS } { ONLY | WITH TIES } ]
    [ FOR { UPDATE | NO KEY UPDATE | SHARE | KEY SHARE }
      [ OF <i>table_name</i> [, ...] ] [ NOWAIT | SKIP LOCKED ] [...] ]</pre>`
 },
 '3:9':{
  cls:'cs-lec2 cs-lec3-from',
  title:'FROM',
  sub:'Выбор таблицы',
  body:`<div class="cs-sql">SELECT *
FROM SCHEMA.TABLE</div>
<div class="cs-sql">SELECT {a1, a2}
FROM SCHEMA.TABLE</div>
<div class="cs-sql">SELECT * FROM (SELECT id, name FROM employees) AS emp_sub;</div>`
 },
 '3:10':{
  cls:'cs-lec2 cs-lec3-join',
  title:'JOIN',
  sub:'Объединение',
  body:LEC3_JOIN_SVG
 },
 '4:1':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Выборка',
  body:`<ul><li>Выборка (унарная операция). Применяется к одному отношению и определяет результирующее отношение, которое содержит только те кортежи из исходного отношения, которые удовлетворяют заданному условию (предикату). σ<sub>предикат</sub>(R)</li></ul>
  <div class="cs-l4-row">
   <span class="cs-l4-math">σ<sub>Возраст≥34</sub>(Персоны)</span>
   <svg viewBox="0 0 280 120" class="cs-l4-svg" aria-label="Схема выборки">
    <rect x="4" y="4" width="272" height="112" fill="#ECECEC" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="44" y="6" width="38" height="108" fill="#929CE2"/>
    <rect x="122" y="6" width="76" height="108" fill="#929CE2"/>
    <g stroke="#7A7A7A" stroke-width="1.5"><line x1="44" y1="6" x2="44" y2="114"/><line x1="82" y1="6" x2="82" y2="114"/><line x1="122" y1="6" x2="122" y2="114"/><line x1="198" y1="6" x2="198" y2="114"/></g>
    <g font-size="14" font-weight="600" text-anchor="middle" fill="#222">
     <text x="24" y="26">A1</text><text x="63" y="26" fill="#fff">A2</text><text x="102" y="26">A3</text>
     <text x="141" y="26" fill="#fff">A4</text><text x="179" y="26" fill="#fff">A5</text><text x="218" y="26">A6</text><text x="255" y="26">A7</text>
    </g>
   </svg>
   <span></span>
  </div>
  <div class="cs-l4-sql-center">SELECT * FROM "Персоны" WHERE "Возраст" &gt;= 34</div>`
 },
 '4:2':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Проекция',
  body:`<ul><li>Проекция (унарная операция). Применяется к одному отношению и определяет новое отношение, содержащее вертикальное подмножество исходного отношения, создаваемое посредством извлечения значений указанных атрибутов и исключения из результата строк-дубликатов. Π<sub>a1,...,an</sub>(R)</li></ul>
  <div class="cs-l4-row">
   <span class="cs-l4-math">Π<sub>Возраст,Вес</sub>(Персоны)</span>
   <svg viewBox="0 0 180 140" class="cs-l4-svg cs-l4-sq" aria-label="Схема проекции">
    <defs><pattern id="l4h" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#7A7A7A" stroke-width="2"/></pattern></defs>
    <rect x="18" y="6" width="144" height="128" fill="#F2F2F2" stroke="#7A7A7A" stroke-width="4"/>
    <rect x="44" y="8" width="28" height="124" fill="url(#l4h)" stroke="#7A7A7A" stroke-width="2"/>
    <rect x="108" y="8" width="28" height="124" fill="url(#l4h)" stroke="#7A7A7A" stroke-width="2"/>
   </svg>
   <span></span>
  </div>
  <div class="cs-l4-sql-center">SELECT "Возраст", "Вес" FROM "Персоны"</div>`
 },
 '4:3':{
  cls:'cs-lec2 cs-l4-diag cs-l4-compact',
  title:'Реляционная алгебра',
  sub:'Объединение',
  body:`<div class="cs-l4-top-sql">SELECT * FROM "Персоны" UNION SELECT * FROM "Персонажи"</div>
  <ul><li>Объединение. Объединение двух отношений R и S определяет новое отношение, которое включает все кортежи, содержащиеся только в R, все кортежи, содержащиеся только в S и кортежи, содержащиеся одновременно в R и в S с исключением дубликатов. R и S должны быть совместимы по объединению, то есть состоять из одинакового количества атрибутов и каждая пара соответствующих атрибутов должна иметь одинаковый домен. Для совместимости можно предварительно применить проекцию. Имена атрибутов могут не совпадать – главное, чтобы совпадали домены. R ∪ S</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <span class="cs-l4-math">Персоны∪Персонажи</span>
   <svg viewBox="0 0 140 130" class="cs-l4-svg cs-l4-sq" aria-label="Схема объединения">
    <defs><pattern id="l4u" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#7A7A7A" stroke-width="1.6"/></pattern></defs>
    <text x="70" y="14" font-size="11" font-weight="700" text-anchor="middle" fill="#444">Объединение</text>
    <rect x="26" y="22" width="62" height="58" fill="url(#l4u)" stroke="#7A7A7A" stroke-width="2.2"/>
    <rect x="44" y="54" width="62" height="62" fill="url(#l4u)" stroke="#7A7A7A" stroke-width="2.2"/>
   </svg>
   <svg viewBox="0 0 170 92" class="cs-l4-venn" aria-label="Диаграмма объединения">
    <circle cx="38" cy="30" r="24" fill="#9BCB58" stroke="#5E7342" stroke-width="1.5"/>
    <circle cx="38" cy="60" r="24" fill="#E39B9B" stroke="#8C5959" stroke-width="1.5" fill-opacity=".9"/>
    <text x="78" y="51" font-size="22" fill="#555" text-anchor="middle">→</text>
    <circle cx="122" cy="30" r="24" fill="#9BCB58"/>
    <circle cx="122" cy="60" r="24" fill="#9BCB58"/>
    <path d="M98.5,35 A24,24 0 1,1 145.5,35 A24,24 0 1,1 98.5,35" fill="none" stroke="#5E7342" stroke-width="1.2" opacity=".4"/>
   </svg>
  </div>`
 },
 '4:4':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Пересечение',
  body:`<ul><li>Пересечение. Операция пересечения определяет отношение, которое содержит кортежи, присутствующие как в отношении R, так и в отношении S. Отношения R и S должны быть совместимы по объединению. R∩S</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <span class="cs-l4-math">Персоны∩Персонажи</span>
   <svg viewBox="0 0 160 155" class="cs-l4-svg cs-l4-sq" aria-label="Схема пересечения">
    <defs><pattern id="l4x" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0,0 L8,8 M8,0 L0,8" stroke="#7A7A7A" stroke-width="1.4"/></pattern></defs>
    <text x="80" y="16" font-size="13" font-weight="700" text-anchor="middle" fill="#444">Пересечение</text>
    <rect x="26" y="28" width="76" height="72" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="52" y="72" width="76" height="72" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="52" y="72" width="50" height="28" fill="url(#l4x)" stroke="#7A7A7A" stroke-width="2"/>
   </svg>
   <pre class="cs-l4-sql">SELECT * FROM "Персоны"
NATURAL JOIN "Персонажи"</pre>
  </div>`
 },
 '4:5':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Разность',
  body:`<ul><li>Разность двух отношений R и S состоит из кортежей, которые имеются в отношении R, но отсутствуют в отношении S. Отношения R и S должны быть совместимы по объединению. R−S</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <div class="cs-l4-stack">
    <span class="cs-l4-math">Персоны\Персонажи</span>
    <svg viewBox="0 0 160 88" class="cs-l4-venn" aria-label="Диаграмма разности">
     <circle cx="34" cy="28" r="22" fill="#9BCB58" stroke="#5E7342" stroke-width="1.3"/>
     <circle cx="34" cy="56" r="22" fill="#E39B9B" stroke="#8C5959" stroke-width="1.3" fill-opacity=".9"/>
     <text x="72" y="48" font-size="20" fill="#555" text-anchor="middle">→</text>
     <defs><mask id="l4diffM"><rect width="160" height="88" fill="#fff"/><circle cx="116" cy="56" r="22" fill="#000"/></mask></defs>
     <circle cx="116" cy="28" r="22" fill="#9BCB58" stroke="#5E7342" stroke-width="1.3" mask="url(#l4diffM)"/>
    </svg>
   </div>
   <svg viewBox="0 0 150 150" class="cs-l4-svg cs-l4-sq" aria-label="Схема разности">
    <defs><pattern id="l4d" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#7A7A7A" stroke-width="1.6"/></pattern></defs>
    <text x="75" y="16" font-size="13" font-weight="700" text-anchor="middle" fill="#444">Разность</text>
    <rect x="24" y="28" width="76" height="72" fill="url(#l4d)" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="48" y="70" width="76" height="70" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="3"/>
   </svg>
   <pre class="cs-l4-sql">SELECT * FROM "Персоны"
NATURAL LEFT JOIN "Персонажи"
WHERE "Персонажи" IS NULL</pre>
  </div>`
 },
 '4:6':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Произведение',
  body:`<ul><li>Декартово произведение. Операция декартова произведения определяет новое отношение, которое является результатом конкатенации (сцепления) каждого кортежа из отношения R с каждым кортежем из отношения S. R×S. В чистом виде применяется редко, но служит основой для построения соединений.</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <span class="cs-l4-math">Мультфильмы×Каналы</span>
   <svg viewBox="0 0 210 148" class="cs-l4-svg" aria-label="Декартово произведение">
    <text x="105" y="15" font-size="12" font-weight="700" text-anchor="middle" fill="#444">Декартово произведение</text>
    <path d="M36,42 L36,28 L104,28 L104,42 M70,28 L170,28 L170,42" fill="none" stroke="#7A7A7A" stroke-width="1.5"/>
    <rect x="20" y="42" width="32" height="58" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="2"/>
    <text x="36" y="59" font-size="12" text-anchor="middle" fill="#222">a</text><text x="36" y="75" font-size="12" text-anchor="middle" fill="#222">b</text><text x="36" y="91" font-size="12" text-anchor="middle" fill="#222">c</text>
    <rect x="88" y="42" width="32" height="42" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="2"/>
    <text x="104" y="60" font-size="12" text-anchor="middle" fill="#222">x</text><text x="104" y="76" font-size="12" text-anchor="middle" fill="#222">y</text>
    <rect x="148" y="42" width="44" height="98" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="2"/>
    <g font-size="11.5" text-anchor="middle" fill="#222">
     <text x="170" y="57">a  x</text><text x="170" y="72">a  y</text><text x="170" y="87">b  x</text>
     <text x="170" y="102">b  y</text><text x="170" y="117">c  x</text><text x="170" y="132">c  y</text>
    </g>
   </svg>
   <pre class="cs-l4-sql">SELECT * FROM "Персоны", "Персонажи"</pre>
  </div>`
 },
 '4:7':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Деление',
  body:`<ul><li>Определяет отношение, состоящее из множества кортежей отношения R, которые определены на атрибуте C, соответствующем комбинации всех кортежей отношения S, где C – множество атрибутов, имеющихся в отношении R, но отсутствующих в отношении S.</li></ul>
  <div class="cs-l4-div-grid">
   <div class="cs-l4-div-note">
    <b>Реляционное деление</b>
    <div class="cs-l4-div-lead">Рассмотрим следующую задачу.</div>
    <div class="cs-l4-div-quote">Определить производителей, которые выпускают модели всех типов (схема "Компьютерная фирма").</div>
    <p>Ключевым словом здесь является "всех", т.е. производитель в таблице Product должен иметь модели каждого типа, т.е. и PC, и Laptop, и Printer.</p>
    <p>Как раз для решения подобных задач в реляционную алгебру Коддом была введена специальная операция реляционного деления (DIVIDE BY).</p>
    <p>С помощью этой операции наша задача решается очень просто [1]:</p>
    <code>1.  Product[maker, type] DIVIDE BY Product[type]</code>
   </div>
   <svg viewBox="0 0 210 144" class="cs-l4-svg" aria-label="Схема деления">
    <rect x="10" y="8" width="26" height="106" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <rect x="36" y="8" width="26" height="106" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <g font-size="11.5" text-anchor="middle" fill="#222">
     <text x="23" y="25">А</text><text x="23" y="42">А</text><text x="23" y="59">А</text><text x="23" y="76">Б</text><text x="23" y="93">В</text><text x="23" y="108">В</text>
     <text x="49" y="25">Г</text><text x="49" y="42">Д</text><text x="49" y="59">Е</text><text x="49" y="76">Д</text><text x="49" y="93">Е</text><text x="49" y="108">Д</text>
    </g>
    <rect x="88" y="30" width="26" height="58" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <text x="101" y="54" font-size="11.5" text-anchor="middle" fill="#222">Г</text><text x="101" y="72" font-size="11.5" text-anchor="middle" fill="#222">Д</text>
    <path d="M49,114 L49,130 L101,130 L101,88" fill="none" stroke="#7A7A7A" stroke-width="1.4"/>
    <polygon points="124,53 146,53 146,45 162,59 146,73 146,65 124,65" fill="#9FA8C7" stroke="#5E688A" stroke-width="1"/>
    <rect x="170" y="43" width="26" height="32" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <text x="183" y="64" font-size="12" font-weight="700" text-anchor="middle" fill="#222">А</text>
   </svg>
   <div class="cs-l4-stack">
    <span class="cs-l4-math">Мультфильмы÷Каналы</span>
    <pre class="cs-l4-sql cs-l4-sql-sm">SELECT "Код_Мульта", "Название_Мульта"
FROM "Мультфильмы"
JOIN "Каналы" USING ("Название_Канала")
GROUP BY "Код_Мульта", "Название_Мульта"
HAVING COUNT(DISTINCT "Название_Канала") = (
  SELECT COUNT(DISTINCT "Название_Канала") FROM "Каналы"
)</pre>
   </div>
  </div>`
 },
 '4:8':{
  cls:'cs-lec2 cs-l4-diag cs-l4-compact',
  title:'Реляционная алгебра',
  sub:'Соединение',
  body:`<div class="cs-l4-join-head">
   <span class="cs-l4-math">Мультфильмы⋈Каналы</span>
   <svg viewBox="0 0 260 88" class="cs-l4-svg cs-l4-join-mini" aria-label="Схема соединения">
    <text x="130" y="13" font-size="11" font-weight="700" text-anchor="middle" fill="#444">Соединение</text>
    <path d="M40,26 L40,20 L124,20 L124,26 M82,20 L214,20 L214,26" fill="none" stroke="#7A7A7A" stroke-width="1.3"/>
    <rect x="16" y="26" width="48" height="52" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <rect x="100" y="26" width="48" height="52" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <rect x="184" y="26" width="60" height="52" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <g font-size="9.5" text-anchor="middle" fill="#222">
     <text x="40" y="42">a1  b1</text><text x="40" y="56">a2  b2</text><text x="40" y="70">a3  b3</text>
     <text x="124" y="42">b1  c1</text><text x="124" y="56">b2  c2</text><text x="124" y="70">b4  c3</text>
     <text x="214" y="42">a1  b1  c1</text><text x="214" y="56">a2  b2  c2</text>
    </g>
   </svg>
  </div>
  <ul>
   <li>Тета-соединение. Определяет отношение, которое содержит кортежи из декартова произведения отношений R и S, удовлетворяющие предикату F. Где предикат F имеет вид R.ai Θ S.bi, где вместо тета может быть указана одна из операций сравнения (&lt;, &lt;= и т.д.). R ⋈<sub>F</sub> S</li>
   <li>Если используются только сравнения по равенству, то такое соединение называется соединением по эквивалентности.</li>
   <li>Естественное соединение – соединение по эквивалентности двух отношений, выполненное по всем общим атрибутам, из результатов которого исключается по одному экземпляру каждого общего атрибута. R ⋈ S</li>
  </ul>
  <pre class="cs-l4-sql cs-l4-sql-br">SELECT *
FROM "Мультфильмы"
JOIN "Каналы" ON ("Название_Канала" = "Код_Канала")</pre>`
 },
 '4:9':lec2('Критика Дейта','Избыточность',[
  'Достаточно всего лишь пяти',
  'Пересечение, Соединение, Деление выводятся',
  'Соединение(A, B) = Проекция(Выборка(Декартово_Произведение(A, B), условие))'
 ]),
 '4:10':lec2('Критика Дейта','Недостаточность',[
  'Переименование атрибутов',
  'Вычисление новых атрибутов',
  'Агрегирующие функции (SUM, AVG)',
  'Присваивание результатов временным отношениям'
 ]),
 '4:11':lec2('Реляционное исчисление','Задача',[
  'Задача: Получить номера и города поставщиков, поставляющих деталь P2.',
  'S (Поставщики): П# (номер), Город_П (город), ...',
  'SP (Поставки): П# (номер поставщика), Д# (номер детали), ...'
 ]),
 '4:12':lec2('SELECT','Синтаксический порядок',[
  'SELECT DISTINCT',
  'FROM table1',
  'JOIN table2 ON table1.id = table2.id',
  'WHERE condition1',
  'GROUP BY column1',
  'HAVING aggregate_function(column2) &gt; value',
  'ORDER BY column1',
  'LIMIT 10'
 ]),
 '4:13':lec2('Выбор типа','TIMESTAMP',[
  'Повторяющиеся события в рамках одного часового пояса',
  'Даты из прошлого, где часовой пояс или неважен'
 ]),
 '5:1':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'Аномалия добавления',
  body:'<ul><li>Невозможно добавить данные об одном объекте, не добавив данные о другом.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Имя','Фамилия','Курс','Предмет','Оценка','Дата Экзамена'],[
    ['Илон','Маск','2','Базы данных','5','22.06.2023'],
    ['Илон','Маск','2','Программирование','4','22.06.2023'],
    ['Линус','Торвальд','2','Базы данных','4','25.06.2023'],
    ['Линус','Торвальд','2','Программирование','5','25.06.2023'],
    {_c:'row-green',cells:['?','?','?','Математика','?','30.06.2023']}
   ])+'</div>'
 },
 '5:2':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'Аномалия удаления',
  body:'<ul><li>При удалении одних данных мы невольно теряем другие.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Имя','Фамилия','Курс','Предмет','Оценка','Дата Экзамена'],[
    ['Илон','Маск','2','Базы данных','5','22.06.2023'],
    ['Илон','Маск','2','Программирование','4','22.06.2023'],
    ['Линус','Торвальд','2','Базы данных','4','25.06.2023'],
    ['Линус','Торвальд','2','Программирование','5','25.06.2023'],
    {_c:'row-red',cells:['Линус','Торвальд','2','Математика','5','30.06.2023']}
   ])+'</div>'
 },
 '5:3':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'Аномалия обновления',
  body:'<ul><li>Чтобы изменить какое-то значение, нам приходится обновлять его в нескольких местах.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Имя','Фамилия','Курс','Предмет','Оценка','Дата Экзамена'],[
    [{t:'Илона',c:'cell-blue'},'Маск','2','Базы данных','5','22.06.2023'],
    ['Илон','Маск','2','Программирование','4','22.06.2023'],
    ['Линус','Торвальд','2','Базы данных','4','25.06.2023'],
    ['Линус','Торвальд','2','Программирование','5','25.06.2023']
   ])+'</div>'
 },
 '5:4':lec2('Нормализация','Функциональная зависимость',[
  'Функциональная зависимость A -&gt; B означает, что каждому значению атрибута A соответствует ровно одно значение атрибута B. Говоря проще, зная A, мы однозначно определяем B.',
  'НомерПаспорта -&gt; ФИО (Зная номер паспорта, мы найдем только одного человека).',
  'НомерЗаказа -&gt; ДатаЗаказа, Сумма (Зная номер заказа, мы узнаем его дату и сумму).'
 ]),
 '5:5':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Первая нормальная форма',
  body:'<ul><li>Переменная отношения находится в первой нормальной форме тогда и только тогда, когда в любом допустимом значении отношения каждый его кортеж содержит только одно значение каждого из атрибутов.</li></ul>'+
   '<div class="cs-l5-3">'+
    '<div><div class="cs-badge bad">Повторяющиеся группы</div>'+tbl(['ИСУ','Фамилия','Номер 1','Номер 2'],[
     ['1234','Маск','111-11-11',''],
     ['2452','Торвальд','222-22-22','444-44-44'],
     ['2132','Гейтс','','333-33-33']
    ],'xs')+'</div>'+
    '<div><div class="cs-badge bad">Неатомарные атрибуты</div>'+tbl(['ИСУ','Фамилия','Номер 1'],[
     ['1234','Маск','111-11-11'],
     ['2452','Торвальд','222-22-22,444-44-44'],
     ['2132','Гейтс','']
    ],'xs')+'</div>'+
    '<div><div class="cs-badge ok">1-ая нормальная форма</div>'+tbl(['ИСУ','Фамилия','Номер'],[
     ['1234','Маск','111-11-11'],
     ['2452','Торвальд','222-22-22'],
     ['2452','Торвальд','444-44-44'],
     ['2132','Гейтс','333-33-33']
    ],'xs')+'</div>'+
   '</div>'+
   '<div class="cs-l5-foot">Отношение находится в первой нормальной форме (1НФ) тогда и только тогда, когда<ul><li>в отношении нет повторяющихся групп (атрибутов с одинаковым смыслом)</li><li>все атрибуты атомарны</li><li>у отношения есть ключ</li></ul></div>'
 },
 '5:6':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Вторая нормальная форма',
  body:'<ul><li>Переменная отношения находится во второй нормальной форме тогда и только тогда, когда она находится в первой нормальной форме и каждый неключевой атрибут неприводимо зависит от каждого её потенциального ключа.</li></ul>'+
   '<div class="cs-l5-2">'+
    '<div>'+tbl(['ИСУ','Имя','Фамилия','Курс','Предмет','Оценка'],[
     ['1234','Илон','Маск','2','Базы данных','4'],
     ['1234','Илон','Маск','2','Программирование','5'],
     ['2452','Линус','Торвальд','2','Базы данных','5'],
     ['2452','Линус','Торвальд','2','Программирование','5']
    ],'sm','Потенциальный ключ — {ИСУ, Предмет}')+'</div>'+
    '<div class="cs-l5-stack">'+
     tbl(['ИСУ','Имя','Фамилия','Курс'],[['1234','Илон','Маск','2'],['2452','Линус','Торвальд','2']],'sm')+
     tbl(['ИСУ','Предмет','Оценка'],[['1234','Базы данных','5'],['1234','Программирование','4'],['2452','Базы данных','5'],['2452','Программирование','5']],'sm')+
    '</div>'+
   '</div>'
 },
 '5:7':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Третья нормальная форма',
  body:'<ul><li>Переменная отношения находится в третьей нормальной форме, когда она находится во второй нормальной форме, и отсутствуют транзитивные функциональные зависимости неключевых атрибутов от ключевых.</li></ul>'+
   '<div class="cs-l5-2">'+
    '<div>'+tbl(['Преподаватель','Кафедра','Номер'],[
     ['Иванов','ИС','111-11-11'],
     ['Петров','ИС','111-11-11'],
     ['Сидоров','ИКТ','222-22-22']
    ],'sm')+'</div>'+
    '<div class="cs-l5-stack">'+
     tbl(['Преподаватель','Кафедра'],[['Иванов','ИС'],['Петров','ИС'],['Сидоров','ИКТ']],'sm')+
     tbl(['Кафедра','Номер'],[['ИС','111-11-11'],['ИКТ','222-22-22']],'sm')+
    '</div>'+
   '</div>'
 },
 '5:8':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Нормальная форма Бойса-Кодда',
  body:'<ul><li>Переменная отношения находится в НФБК, когда она находится в третьей нормальной форме и ключевые атрибуты составного ключа не зависят от неключевых атрибутов</li><li>Таблицы с простым первичным ключом, находящиеся в 3НФ, автоматически соответствуют НФБК</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Номер слота','Время начала','Время окончания','Лаба'],[
    ['1','09:30','10:30','1'],
    ['1','11:00','12:00','1'],
    ['1','14:00','15:30','1'],
    ['2','10:00','11:30','1']
   ],'sm','Потенциальные ключи: {Номер слота, Время начала}, {Номер слота, Время окончания}, {Лаба, Время начала}, {Лаба, Время окончания}')+'</div>'+
   '<div class="cs-l5-warn"><b>Проблема:</b> существует функциональная зависимость Тариф → Номер корта. Детерминант (Тариф) не является потенциальным ключом</div>'
 },
 '5:9':lec2('Нормализация','Высшие нормальные формы',[
  'Четвертая нормальная форма (4НФ): Борется с многозначными зависимостями. Это когда один атрибут определяет множество независимых значений других атрибутов.',
  'Пятая нормальная форма (5НФ): Борется с зависимостями соединения без потерь, когда отношение можно без искажений восстановить только из трех и более проекций.'
 ]),
 '5:10':lec2('Нормализация','Многозначные зависимости',[
  'X многозначно определяет Y тогда и только тогда, когда для каждого значения X существует набор значений Y, и этот набор не зависит от значений других атрибутов Z.',
  'Если мы зафиксируем значение X, то получим независимые друг от друга множества соответствующих значений Y и Z.',
  'Многозначная зависимость возникает, когда у одной сущности есть две или более независимых характеристики “многие-ко-многим”.'
 ]),
 '5:11':{
  cls:'cs-lec2 cs-l5 cs-l5-side',
  title:'Нормализация',
  sub:'Пример 4НФ',
  body:'<div class="cs-l5-top-tbl">'+tbl(['Преподаватель','Студент','Предмет'],[
   ['Иванов','Петров','Математика'],
   ['Иванов','Петров','Физика'],
   ['Иванов','Сидоров','Математика'],
   ['Иванов','Сидоров','Физика'],
   ['Петров','Иванов','История']
  ],'xs')+'</div>'+
  '<ul>'+
   '<li>Преподаватель Иванов ведет два предмета (Математика и Физика) и у него два студента (Петров и Сидоров). Чтобы отразить все возможные парные комбинации, нам пришлось создать 4 строки.</li>'+
   '<li>Аномалия Вставки: Чтобы добавить преподавателю Иванову третьего студента, нам нужно будет вставить две новых строки: одну для Математики, другую для Физики.</li>'+
   '<li>Удаление: Если студент Сидоров перестал изучать Физику у Иванова, мы должны удалить только одну строку? Но какую? Удаление одной строки нарушит целостность данных о том, что Иванов ведет и Физику, и что Сидоров у него учится.</li>'+
  '</ul>'
 },
 '5:12':lec2('Нормализация','Пятая нормальная форма',[
  'Отношение находится в 5НФ, если каждая нетривиальная зависимость соединения в нем следует из его потенциальных ключей.',
  'Отношение в 5НФ не может быть без потерь декомпозировано на несколько меньших отношений (на две, три и более), а потом корректно восстановлено. Любая такая попытка приведет либо к потере данных, либо к появлению “фантомных” данных.'
 ]),
 '5:13':{
  cls:'cs-lec2 cs-l5 cs-l5-side',
  title:'Нормализация',
  sub:'Пример 5НФ',
  body:'<div class="cs-l5-top-tbl">'+tbl(['Поставщик','Деталь','Проект'],[
   ['Smith','Болт','A'],
   ['Smith','Гайка','B'],
   ['Jones','Болт','A']
  ],'xs')+'</div>'+
  '<ul>'+
   '<li>Бизнес-правило: “Если поставщик S поставляет деталь P, и деталь P используется в проекте J, и поставщик S работает над проектом J, то поставщик S поставляет деталь P для проекта J”.</li>'+
   '<li>Это правило является циклическим ограничением. Оно означает, что наша таблица должна быть закрыта относительно этого правила. Если существуют три пары (S,P), (P,J) и (S,J), то должна существовать и тройка (S,P,J).</li>'+
   '<li>Аномалия: Если мы попробуем декомпозировать эту таблицу на любые две проекции (например, (Поставщик, Деталь) и (Деталь, Проект)), а потом обратно их соединить, мы получим фиктивные (ложные) строки, которых не было в исходном отношении.</li>'+
  '</ul>'
 },
 '5:14':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Пример staff_property_inspection',
  body:'<ul><li>Отчет о осмотрах объектов недвижимости сотрудниками.</li><li>Проблема: Повторяющиеся группы данных, адрес объекта и имя сотрудника дублируются для каждого осмотра.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['property_no','property_address','inspection_date','inspection_time','comments','staff_no','staff_name','car_registration'],[
    ['PG4','6 Lawrence St...','18-Oct-00','10.00','Need to replace','SG37','Ann Beech','M231JGR'],
    ['PG4','6 Lawrence St...','22-Apr-01','09.00','In good order','SG14','David Ford','M533HDR'],
    ['PG4','6 Lawrence St...','1-Oct-01','12.00','Damp rot in bathroom','SG14','David Ford','N721HFR']
   ],'xs')+'</div>'
 },
 '5:15':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'1 НФ',
  body:'<ul><li>Устранены повторяющиеся группы. Первичный ключ: (property_no, inspection_date).</li><li>Атрибут property_address частично зависит только от property_no, что нарушает 2НФ.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['property_no','inspection_date','inspection_time','property_address','comments','staff_no','staff_name','car_registration'],[
    ['PG4','18-Oct-00','10.00','6 Lawrence St...','Need to replace','SG37','Ann Beech','M231JGR'],
    ['PG4','22-Apr-01','09.00','6 Lawrence St...','In good order','SG14','David Ford','M533HDR'],
    ['PG4','1-Oct-01','12.00','6 Lawrence St...','Damp rot in bathroom','SG14','David Ford','N721HFR']
   ],'xs','staff_property_inspection')+'</div>'
 },
 '5:16':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'2 НФ',
  body:'<ul><li>Устранена частичная зависимость. Неключевые атрибуты зависят от всего первичного ключа.</li><li>Атрибут staff_name транзитивно зависит от первичного ключа через staff_no, что нарушает 3НФ.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['property_no','inspection_date','inspection_time','comments','staff_no','staff_name','car_registration'],[
    ['PG4','18-Oct-00','10.00','Need to replace','SG37','Ann Beech','M231JGR'],
    ['PG4','22-Apr-01','09.00','In good order','SG14','David Ford','M533HDR'],
    ['PG4','1-Oct-01','12.00','Damp rot in bathroom','SG14','David Ford','N721HFR']
   ],'xs','property_inspection')+
   '<div class="cs-l5-subtbl">'+tbl(['property_no','property_address'],[['PG4','6 Lawrence St...'],['PG16','5 Novar Dr...']],'xs','property')+'</div></div>'
 },
 '5:17':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'НФБК',
  body:'<div class="cs-l5-2 cs-l5-pair">'+
   '<div>'+tbl(['property_no','inspection_date','inspection_time','comments','staff_no'],[
    ['PG4','18-Oct-00','10.00','Need to','SG37'],
    ['PG4','22-Apr-01','09.00','In good','SG14'],
    ['PG4','1-Oct-01','12.00','Damp rot in','SG14']
   ],'xs','inspection')+'</div>'+
   '<div>'+tbl(['staff_no','inspection_date','car_registration'],[
    ['SG37','18-Oct-00','M231JGR'],
    ['SG14','22-Apr-01','M533HDR'],
    ['SG14','1-Oct-01','N721HFR']
   ],'xs','staff_car')+'</div>'+
  '</div>'
 },
 '5:18':{
  cls:'cs-lec2 cs-l5-del',
  title:'SQL',
  sub:'DELETE',
  body:`<pre class="cs-del-box">[ WITH [ RECURSIVE ] <i>with_query</i> [, ...] ]
DELETE FROM [ ONLY ] <i>table_name</i> [ * ] [ [ AS ] <i>alias</i> ]
    [ USING <i>from_item</i> [, ...] ]
    [ WHERE <i>condition</i> | WHERE CURRENT OF <i>cursor_name</i> ]
    [ RETURNING [ WITH ( { OLD | NEW } AS <i>output_alias</i> [, ...] ) ]
                { * | <i>output_expression</i> [ [ AS ] <i>output_name</i> ] } [, ...] ]</pre>`
 },
 '5:19':lec2('SQL','ON DELETE',[
  'RESTRICT',
  'NO ACTION',
  'SET NULL',
  'SET DEFAULT'
 ])
}
function getCleanSlide(n,page){
 return CLEAN_SLIDES[n+':'+page]||null
}
function renderCleanSlide(s,n,page){
 const inner=s.html
  ?s.html
  :(s.title?'<div class="cs-title">'+s.title+'</div>':'')+(s.sub?'<div class="cs-sub">'+s.sub+'</div>':'')+(s.body?'<div class="cs-body">'+s.body+'</div>':'')
 return '<div class="clean-slide '+(s.cls||'')+'" aria-label="Чистый слайд '+n+'.'+page+'"><div class="cs-inner">'+inner+'</div></div>'
}
