// SQL exercises paired with situations in the exam bank.
export const applied=[
  {
    topic:1,id:'enroll',tag:'M:N',name:'Запись на дисциплину',
    task:'Студент может выбрать несколько курсов. Создай таблицу `enrollment(student_id int, course_id int, grade int)`. Первые два поля ссылаются на id в students и courses и образуют первичный ключ. Оценку можно поставить позже.',
    setup:'CREATE TABLE students(id int PRIMARY KEY); CREATE TABLE courses(id int PRIMARY KEY); INSERT INTO students VALUES(1),(2); INSERT INTO courses VALUES(10),(20);',
    hint:'Оценка относится к конкретной паре значений. Задай обе ссылки через REFERENCES и общий PRIMARY KEY после списка столбцов.',
    answer:`CREATE TABLE enrollment (
  student_id int REFERENCES students(id),
  course_id int REFERENCES courses(id),
  grade int,
  PRIMARY KEY (student_id, course_id)
);`,
    probe:'INSERT INTO enrollment VALUES (1,10,NULL),(1,20,5),(2,10,3);',
    verify:`SELECT
      bool_or(contype='p' AND pg_get_constraintdef(oid) IN ('PRIMARY KEY (student_id, course_id)','PRIMARY KEY (course_id, student_id)'))
      AND bool_or(contype='f' AND confrelid='students'::regclass AND pg_get_constraintdef(oid) LIKE 'FOREIGN KEY (student_id)%')
      AND bool_or(contype='f' AND confrelid='courses'::regclass AND pg_get_constraintdef(oid) LIKE 'FOREIGN KEY (course_id)%')
      AND (SELECT count(*)=3 AND bool_and(atttypid='int'::regtype) FROM pg_attribute WHERE attrelid='enrollment'::regclass AND attname IN ('student_id','course_id','grade'))
      FROM pg_constraint WHERE conrelid='enrollment'::regclass`,
    reason:'Нужны составной первичный ключ, две ссылки и возможность записать студента без оценки.'
  },
  {
    topic:1,id:'dikw',tag:'DIKW',name:'Запас до поставки',kind:'query',
    task:'В таблице `supplies` известны остаток stock, расход в сутки demand и ожидание поставки в днях lead_days. Для каждого товара выведи sku, число полных дней запаса и логический признак дефицита до поставки. Сортируй по sku. Если запаса хватает ровно до поставки, дефицита нет.',
    setup:"CREATE TABLE supplies(sku text,stock int,demand int,lead_days int); INSERT INTO supplies VALUES ('ticket',18,6,4),('tea',10,5,2);",
    extra:"INSERT INTO supplies VALUES ('cup',14,5,3),('sugar',30,2,1)",
    hint:'При делении двух целых PostgreSQL отбрасывает дробную часть. Для дефицита сравни stock с demand * lead_days.',
    answer:'SELECT sku, stock / demand AS days_left,\n       stock < demand * lead_days AS shortage\nFROM supplies ORDER BY sku;'
  },
  {
    topic:2,id:'delivery',tag:'JSONB',name:'Срок и первая метка',kind:'query',
    task:'Для всех заказов выведи id, число дней доставки по пути delivery.days в meta и логический признак того, что первая метка tags равна vip. Сохрани NULL для отсутствующих путей. Сортируй по id.',
    hint:'Оператор #>> извлекает текст по пути. Для сравнения первой метки используй индекс 0.',
    answer:"SELECT id, (meta #>> '{delivery,days}')::integer,\n       meta->'tags'->>0 = 'vip'\nFROM orders ORDER BY id;",
    extra:`UPDATE orders SET meta='{"delivery":{"days":11},"tags":["gift","vip"]}' WHERE id=14`
  },
  {
    topic:3,id:'sets',tag:'EXCEPT',name:'Только в первом наборе',kind:'query',
    task:'Найди разность R − S для таблиц `r(x)` и `s(x)`. Верни один столбец без повторов по возрастанию. Учти NULL и дубликаты.',
    setup:'CREATE TABLE r(x int); CREATE TABLE s(x int); INSERT INTO r VALUES (1),(2); INSERT INTO s VALUES (2),(3);',
    extra:'INSERT INTO r VALUES (NULL),(4),(4),(2); INSERT INTO s VALUES (NULL),(1)',
    hint:'EXCEPT убирает повторы и учитывает совпавшие NULL. NOT IN при NULL может вернуть UNKNOWN.',
    answer:'SELECT x FROM r\nEXCEPT\nSELECT x FROM s\nORDER BY x;'
  },
  {
    topic:4,id:'four-nf',tag:'4НФ',name:'Языки и курсы',
    task:'Преподаватель ведёт каждый свой курс на каждом из своих языков. Разложи `teaching(person,lang,course)` на две таблицы `languages(person,lang)` и `classes(person,course)` без дублей. Исходную таблицу оставь для проверки.',
    setup:`CREATE TABLE teaching AS SELECT 'Ира' AS person,lang,course
      FROM (VALUES ('ru'),('en')) l(lang) CROSS JOIN (VALUES ('SQL'),('C'),('Go')) c(course);
      INSERT INTO teaching VALUES ('Лев','ru','SQL');`,
    hint:'Создай две таблицы через CREATE TABLE AS SELECT DISTINCT. Соедини их по person и проверь, что восстановлены все исходные строки.',
    answer:'CREATE TABLE languages AS\nSELECT DISTINCT person,lang FROM teaching;\nCREATE TABLE classes AS\nSELECT DISTINCT person,course FROM teaching;',
    verify:`SELECT (SELECT count(*) FROM languages)=3 AND (SELECT count(*) FROM classes)=4
      AND NOT EXISTS (SELECT * FROM teaching EXCEPT ALL SELECT person,lang,course FROM languages JOIN classes USING(person))
      AND NOT EXISTS (SELECT person,lang,course FROM languages JOIN classes USING(person) EXCEPT ALL SELECT * FROM teaching)
      AND (SELECT count(*) FROM teaching)=7`,
    reason:'Ожидаются 3 связи с языками и 4 связи с курсами. Соединение должно дать ровно исходные 7 строк.'
  },
  {
    topic:5,id:'recent',tag:'INCLUDE',name:'Индекс для ленты оплат',
    task:'В orders создай частичный B-tree индекс для последних десяти оплат клиента. Ключи идут в порядке client_id, day DESC, id DESC. Включи total как дополнительное поле и оставь в индексе только paid.',
    hint:'После списка ключей укажи INCLUDE (total), затем WHERE. Порядок id нужен при равных датах.',
    answer:"CREATE INDEX recent_payments\nON orders(client_id, day DESC, id DESC)\nINCLUDE(total) WHERE status = 'paid';",
    verify:`SELECT EXISTS(SELECT FROM pg_indexes WHERE tablename='orders' AND indexdef LIKE '%USING btree (client_id, day DESC, id DESC) INCLUDE (total) WHERE (status = ''paid''::text)')`,
    reason:'Проверь порядок и направление ключей, поле INCLUDE и условие частичного индекса.'
  },
  {
    topic:5,id:'archive-index',tag:'BRIN',name:'Архив датчиков',
    task:'Таблица `samples` заполняется по времени. Создай BRIN-индекс на поле taken_at, затем выведи EXPLAIN запроса с фильтром по этому полю. На малом объёме возможен Seq Scan.',
    setup:"CREATE TABLE samples AS SELECT i AS id, timestamp '2026-01-01' + i * interval '1 minute' AS taken_at FROM generate_series(1,10000) i;",
    hint:'Метод указывается после имени таблицы через USING. Индекс хранит краткие сводки по диапазонам блоков.',
    answer:"CREATE INDEX samples_time ON samples USING brin(taken_at);\nEXPLAIN SELECT * FROM samples\nWHERE taken_at >= timestamp '2026-01-07';",
    commands:['EXPLAIN'],planPatterns:['samples','taken_at'],
    verify:"SELECT EXISTS(SELECT FROM pg_indexes WHERE tablename='samples' AND indexdef LIKE '%USING brin (taken_at)%')",
    reason:'Нужны BRIN по taken_at и план выборки из samples с условием по времени.'
  },
  {
    topic:6,id:'reserve',tag:'UPDATE',name:'Последняя кружка',
    task:'В stock осталась одна кружка. Выполни подряд два условных UPDATE, каждый пытается списать одну кружку только при n > 0 и вернуть остаток n через RETURNING. Чай не трогай. Две попытки выполняются последовательно в одной сессии.',
    setup:"CREATE TABLE stock(sku text PRIMARY KEY, n int CHECK(n>=0)); INSERT INTO stock VALUES ('cup',1),('tea',3);",
    hint:'Проверяй условие прямо в UPDATE. Первое списание вернёт ноль, второе не вернёт строк.',
    answer:"UPDATE stock SET n=n-1 WHERE sku='cup' AND n>0 RETURNING n;\nUPDATE stock SET n=n-1 WHERE sku='cup' AND n>0 RETURNING n;",
    updates:[[[0]],[]],
    verify:`SELECT jsonb_object_agg(sku,n)='{"cup":0,"tea":3}'::jsonb FROM stock`,
    reason:'Первый UPDATE должен вернуть 0, второй — пустой результат с тем же столбцом. У чая должно остаться 3 единицы.'
  },
  {
    topic:7,id:'loops',tag:'EXPLAIN',name:'Погрешность плана',kind:'query',
    task:'В `plan_nodes` записаны оценка строк estimated, фактическое среднее actual и число циклов loops. Выведи id, общее ожидаемое и фактическое количество строк за все циклы и отношение actual к estimated без целочисленного усечения. При нулевой оценке верни NULL. Отсортируй по id.',
    setup:'CREATE TABLE plan_nodes(id int,estimated int,actual int,loops int); INSERT INTO plan_nodes VALUES (1,3,90,40),(2,2,3,2);',
    extra:'INSERT INTO plan_nodes VALUES (3,0,10,2),(4,4,1,7)',
    hint:'rows в выводе плана относится к одному проходу. Для отношения используй double precision и NULLIF.',
    answer:'SELECT id, estimated * loops, actual * loops,\n       actual::double precision / NULLIF(estimated,0)\nFROM plan_nodes ORDER BY id;'
  },
  {
    topic:7,id:'selectivity',tag:'ANALYZE',name:'Редкое значение',kind:'query',
    task:'В `stats` даны размер таблицы n, доля NULL null_frac, число различных ненулевых значений nd и суммарная доля двух частых значений top2. Остальные распределены равномерно. Для каждой строки выведи id и ожидаемое количество строк для одного редкого значения, округлённое до целого. Порядок по id.',
    setup:'CREATE TABLE stats(id int, n int, null_frac numeric, nd int, top2 numeric); INSERT INTO stats VALUES (1,50000,0.1,102,0.5);',
    extra:'INSERT INTO stats VALUES (2,2000,0.2,12,0.3),(3,900,0,9,0.5)',
    hint:'Из единицы вычти долю NULL и top2. Раздели остаток на nd − 2 и умножь на размер таблицы.',
    answer:'SELECT id, round(n*(1-null_frac-top2)/(nd-2))::int\nFROM stats ORDER BY id;'
  },
  {
    topic:8,id:'columns',tag:'REVOKE',name:'Суммы без телефонов',
    task:'Роль `auditor` читает всю таблицу `payments(id,phone,total)`. Оставь ей чтение только столбца total. Столбцы id и phone должны быть недоступны.',
    setup:'CREATE TABLE payments(id int, phone text, total int); CREATE ROLE auditor; GRANT SELECT ON payments TO auditor;',
    hint:'Сначала отзови SELECT на таблицу. Затем укажи список доступных столбцов после SELECT в GRANT.',
    answer:'REVOKE SELECT ON payments FROM auditor;\nGRANT SELECT(total) ON payments TO auditor;',
    verify:`SELECT has_column_privilege('auditor','payments','total','SELECT') AND NOT has_column_privilege('auditor','payments','phone','SELECT') AND NOT has_column_privilege('auditor','payments','id','SELECT')`,
    reason:'Проверь эффективные права роли auditor на все три столбца через has_column_privilege.'
  },
  {
    topic:9,id:'quorum',tag:'КВОРУМ',name:'Гарантия пересечения',kind:'query',
    task:'В `clusters(id,n,r,w)` для каждой конфигурации вычисли, гарантировано ли пересечение чтения и записи, затем минимальный размер пересечения. Выведи id, логический признак и размер по возрастанию id. Это расчёт для фиксированного набора узлов.',
    setup:'CREATE TABLE clusters(id int,n int,r int,w int); INSERT INTO clusters VALUES (1,5,2,3),(2,5,3,3);',
    extra:'INSERT INTO clusters VALUES (3,9,2,2),(4,7,6,5)',
    hint:'Для гарантии нужно строгое неравенство R + W > N. Размер пересечения не может быть отрицательным.',
    answer:'SELECT id, r+w>n, greatest(0,r+w-n)\nFROM clusters ORDER BY id;'
  },
  {
    topic:10,id:'ready',tag:'ВЫВОД',name:'Готовность к отправке',kind:'query',
    task:'Факты представлены таблицами `paid(id)` и `in_stock(id)`. По правилу Paid(x) ∧ Stock(x) → Ready(x) выведи без повторов все доказуемо готовые id по возрастанию.',
    setup:'CREATE TABLE paid(id int); CREATE TABLE in_stock(id int); INSERT INTO paid VALUES (11),(12); INSERT INTO in_stock VALUES (12),(13);',
    extra:'INSERT INTO in_stock VALUES (11),(11); INSERT INTO paid VALUES (14)',
    hint:'Достаточно пересечь два набора фактов. Отсутствие доказательства не означает ложности факта в открытом мире.',
    answer:'SELECT id FROM paid\nINTERSECT\nSELECT id FROM in_stock\nORDER BY id;'
  },
  {
    topic:10,id:'retrieval',tag:'RAG',name:'Поиск применимой инструкции',kind:'query',
    task:'В `docs(id,region,valid,allowed,x,y)` найди два ближайших к точке (1,0) документа для RU. Используй лишь действующие и доступные документы. Верни id по возрастанию евклидова расстояния, при равенстве по id.',
    setup:"CREATE TABLE docs(id int,region text,valid bool,allowed bool,x int,y int); INSERT INTO docs VALUES (1,'RU',false,true,1,0),(2,'RU',true,true,3,0),(3,'US',true,true,1,1),(4,'RU',true,true,1,3),(5,'RU',true,false,1,0);",
    extra:"INSERT INTO docs VALUES (6,'RU',true,true,1,2),(7,'RU',true,true,1,1)",
    hint:'Сначала WHERE для применимости. Корень не меняет порядок расстояний, достаточно (x−1)² + y².',
    answer:"SELECT id FROM docs\nWHERE region='RU' AND valid AND allowed\nORDER BY (x-1)*(x-1)+y*y, id LIMIT 2;"
  },
  {
    topic:11,id:'refresh',tag:'REFRESH',name:'Обновление витрины',
    task:'Материализованное представление `revenue` хранит сумму оплаченных заказов. Оплати заказ № 14 командой UPDATE и обнови сохранённый результат. Итоговый столбец называется amount.',
    setup:"CREATE MATERIALIZED VIEW revenue AS SELECT sum(total) AS amount FROM orders WHERE status='paid';",
    hint:'После смены статуса нужен REFRESH MATERIALIZED VIEW. Сравни SELECT из revenue до и после обновления.',
    answer:"UPDATE orders SET status='paid' WHERE id=14;\nREFRESH MATERIALIZED VIEW revenue;\nSELECT * FROM revenue;",
    commands:['UPDATE','REFRESH'],
    verify:"SELECT (SELECT status='paid' FROM orders WHERE id=14) AND (SELECT amount=3500 FROM revenue) AND EXISTS(SELECT FROM pg_matviews WHERE matviewname='revenue')",
    reason:'Сначала обнови статус, затем выполни REFRESH. В revenue должна сохраниться сумма 3500.'
  }
]
