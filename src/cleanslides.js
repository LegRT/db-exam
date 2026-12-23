// Crisp 1:1 HTML/CSS recreations of original lecture slides (16:9, container-scaled with cqi).
// Keys use "<lectureNumber>:<slideNumber>", matching A.slides[n-1][page-1].
const lec1=(t,items)=>({cls:'cs-lec1',title:t,body:'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'})
const lec2=(t,sub,items)=>({cls:'cs-lec2',title:t,sub,body:'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'})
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
 }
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
