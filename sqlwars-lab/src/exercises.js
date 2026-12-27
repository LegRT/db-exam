// Each exercise runs in its own short-lived PostgreSQL cluster.
// "verify" returns a boolean. Extra assertions may run SQL to test the student's objects.
const events = `CREATE TABLE events AS
  SELECT i AS id, i%1000 AS client_id, repeat('x',80) AS payload
  FROM generate_series(1,40000) i;
ANALYZE events;`
const stock = "CREATE TABLE stock(sku text PRIMARY KEY, n int CHECK(n>=0)); INSERT INTO stock VALUES ('tea',5),('cup',3);"
const reader = "CREATE ROLE reader NOLOGIN; GRANT USAGE ON SCHEMA public TO reader;"
const facts = `CREATE TABLE students(name text, group_id text);
CREATE TABLE groups(group_id text, faculty text);
INSERT INTO students VALUES ('Аня','К1234'),('Марк','К1235'),('Юля','К1234');
INSERT INTO groups VALUES ('К1234','ИТ'),('К1235','Физика');`
export const exercises = [
  {
    topic:1, id:'insert', name:'Два новых клиента', tag:'INSERT',
    task:'В магазин пришли Лиза и Тимур. Добавь их одним запросом в таблицу `clients`. Сохрани всех прежних клиентов.',
    example:[['id','name','city'],[5,'Лиза','Пермь'],[6,'Тимур','Тула']],
    objective:'В таблице должно стать 6 строк. Проверь результат по возрастанию id.',
    hint:'После INSERT INTO clients (id, name, city) укажи VALUES и две тройки значений через запятую. Строки заключи в одинарные кавычки.',
    starter:'-- Вставь новые строки здесь\n\n\nSELECT id, name, city\nFROM clients\nORDER BY id;',
    preview:'SELECT id, name, city FROM clients ORDER BY id',
    answer:`INSERT INTO clients (id, name, city)
VALUES (5, 'Лиза', 'Пермь'),
       (6, 'Тимур', 'Тула');

SELECT id, name, city
FROM clients
ORDER BY id;`,
    commands:['INSERT'],
    verify:`SELECT jsonb_agg(jsonb_build_array(id,name,city) ORDER BY id) =
      '[[1,"Ира","Казань"],[2,"Макс","Тула"],[3,"Лев",null],[4,"Майя","Тула"],[5,"Лиза","Пермь"],[6,"Тимур","Тула"]]'::jsonb FROM clients`,
    reason:'Сверь id, имена и города всех шести клиентов. Добавь обе строки одним INSERT.'
  },
  {
    topic:1,id:'create-db',name:'Своя база данных',tag:'CREATE DATABASE',
    task:'Создай базу данных `academy`. Выполни только команду создания. В песочнице к новой базе можно подключиться через список баз.',
    hint:'CREATE DATABASE принимает имя без одинарных кавычек. Команда выполняется вне транзакции и отдельно от других команд.',
    answer:'CREATE DATABASE academy;',
    verify:"SELECT EXISTS (SELECT FROM pg_database WHERE datname='academy' AND datallowconn)",
    reason:'В списке доступных баз должна появиться academy.'
  },
  {
    topic:1,id:'users',name:'Учётные записи',tag:'CREATE TABLE',
    task:'Создай таблицу `users` со столбцами `id integer PRIMARY KEY` и `login text NOT NULL UNIQUE`. Добавь пользователей из примера.',
    example:[['id','login'],[1,'ira'],[2,'max']],
    hint:'PRIMARY KEY запрещает NULL и повторы. Для логина нужны оба ограничения, UNIQUE сам по себе допускает NULL.',
    answer:`CREATE TABLE users (
  id integer PRIMARY KEY,
  login text NOT NULL UNIQUE
);
INSERT INTO users VALUES (1,'ira'), (2,'max');
SELECT * FROM users;`,
    verify:`SELECT (SELECT jsonb_agg(jsonb_build_array(id,login) ORDER BY id) FROM users) = '[[1,"ira"],[2,"max"]]'::jsonb
      AND EXISTS(SELECT FROM pg_constraint WHERE conrelid='users'::regclass AND contype='p' AND pg_get_constraintdef(oid)='PRIMARY KEY (id)')
      AND EXISTS(SELECT FROM pg_constraint WHERE conrelid='users'::regclass AND contype='u' AND pg_get_constraintdef(oid)='UNIQUE (login)')
      AND (SELECT attnotnull AND atttypid='text'::regtype FROM pg_attribute WHERE attrelid='users'::regclass AND attname='login')
      AND (SELECT atttypid='integer'::regtype FROM pg_attribute WHERE attrelid='users'::regclass AND attname='id')`,
    reason:'Сверь типы, ключ id, обязательность и уникальность login, а также обе строки.'
  },
  {
    topic:1,id:'drop-db',name:'Удаление старой базы',tag:'DROP DATABASE',
    task:'Ты подключён к `postgres`. Удали ненужную базу `archive` отдельной SQL-командой. Текущая база должна остаться доступной.',
    setup:'CREATE DATABASE archive;',
    hint:'Перед удалением проверь current_database(). Нельзя удалить базу, к которой подключён. Команду удаления запускай отдельно.',
    answer:'DROP DATABASE archive;',
    verify:"SELECT current_database()='postgres' AND NOT EXISTS(SELECT FROM pg_database WHERE datname='archive')",
    reason:'База archive всё ещё видна в pg_database.'
  },
  {
    topic:2,id:'kv',name:'Словарь настроек',tag:'UPSERT',
    setup:"CREATE TABLE settings(k text PRIMARY KEY,v text); INSERT INTO settings VALUES ('theme','light'),('lang','ru');",
    task:'В хранилище ключей и значений `settings(k,v)` одним INSERT установи `theme = dark` и добавь `size = 14`. Сохрани язык. Разреши конфликт ключа через ON CONFLICT.',
    hint:'В DO UPDATE SET присвой столбцу v значение EXCLUDED.v. Это значение из предложенной строки.',
    answer:`INSERT INTO settings (k,v)
VALUES ('theme','dark'), ('size','14')
ON CONFLICT (k) DO UPDATE SET v=EXCLUDED.v
RETURNING *;`,
    commands:['INSERT'],
    verify:`SELECT jsonb_object_agg(k,v)='{"theme":"dark","size":"14","lang":"ru"}'::jsonb FROM settings`,
    reason:'В settings должны остаться три ключа. Обнови theme тем же INSERT, который добавляет size.'
  },
  {
    topic:3,id:'update',name:'Оплата заказа',tag:'UPDATE',
    task:'Заказ № 14 оплачен. Поменяй только его статус в `orders` с `new` на `paid`. Верни id и новый статус через RETURNING.',
    hint:'Ограничь UPDATE условием по id и старому статусу. В RETURNING доступны уже изменённые значения.',
    answer:"UPDATE orders SET status='paid'\nWHERE id=14 AND status='new'\nRETURNING id,status;",
    verify:"SELECT array_agg(status ORDER BY id)=ARRAY['paid','paid','paid','paid','paid','cancelled','paid'] FROM orders",
    returning:[[14,'paid']], reason:'Ожидается одна строка RETURNING со значениями 14 и paid. У остальных статусы прежние.'
  },
  {
    topic:3,id:'delete',name:'Отменённые заказы',tag:'DELETE',
    task:'Удали из `orders` только отменённые заказы (статус `cancelled`). Верни их id через RETURNING.',
    hint:'Сначала проверь условие отбора через SELECT. У заказа № 16 нет дочерних позиций в items.',
    answer:"DELETE FROM orders WHERE status='cancelled'\nRETURNING id;",
    returning:[[16]], verify:'SELECT array_agg(id ORDER BY id)=ARRAY[11,12,13,14,15,17] FROM orders',
    reason:'Должно остаться 6 заказов. В RETURNING нужен только id удалённого заказа.'
  },
  {
    topic:4,id:'normalize',name:'Справочник курсов',tag:'3НФ',
    setup:`CREATE TABLE enrollment(student text, course int, teacher text, PRIMARY KEY(student,course));
INSERT INTO enrollment VALUES ('Ира',1,'Роман'),('Лев',1,'Роман'),('Лев',2,'Алла');`,
    task:'Каждый курс ведёт один преподаватель. Перенеси уникальные пары из `enrollment` в новую таблицу `courses(course integer PRIMARY KEY, teacher text)`. Удали столбец teacher из enrollment и свяжи таблицы внешним ключом по course.',
    hint:'Сначала INSERT с SELECT DISTINCT, затем ALTER TABLE. Восстанови исходное отношение через JOIN USING (course).',
    answer:`CREATE TABLE courses(course integer PRIMARY KEY, teacher text);
INSERT INTO courses SELECT DISTINCT course,teacher FROM enrollment;
ALTER TABLE enrollment DROP COLUMN teacher,
  ADD FOREIGN KEY (course) REFERENCES courses(course);
SELECT * FROM enrollment JOIN courses USING (course);`,
    verify:`SELECT NOT EXISTS(SELECT FROM information_schema.columns WHERE table_name='enrollment' AND column_name='teacher')
      AND EXISTS(SELECT FROM pg_constraint WHERE conrelid='enrollment'::regclass AND contype='f' AND confrelid='courses'::regclass AND pg_get_constraintdef(oid) LIKE 'FOREIGN KEY (course)%')
      AND EXISTS(SELECT FROM pg_constraint WHERE conrelid='courses'::regclass AND contype='p' AND pg_get_constraintdef(oid)='PRIMARY KEY (course)')
      AND (SELECT count(*)=2 FROM courses)
      AND (SELECT jsonb_agg(jsonb_build_array(student,course,teacher) ORDER BY course,student COLLATE "C")
        FROM enrollment JOIN courses USING(course))='[["Ира",1,"Роман"],["Лев",1,"Роман"],["Лев",2,"Алла"]]'::jsonb`,
    reason:'Проверь ключи, отсутствие дублирующего столбца и восстановление всех трёх записей через JOIN.'
  },
  {
    topic:5,id:'btree',name:'Поиск по клиенту',tag:'B-TREE', setup:events,
    task:'В `events` 40 000 событий. Создай обычный B-tree индекс по `client_id`. Посмотри план поиска событий клиента 17 через EXPLAIN.',
    hint:'Метод btree используется по умолчанию. Индекс помогает найти 40 строк из 40 000. Сравни план до и после создания.',
    answer:'CREATE INDEX events_client ON events(client_id);\nEXPLAIN SELECT * FROM events WHERE client_id=17;',
    commands:['EXPLAIN'],
    verify:`SELECT EXISTS(SELECT FROM pg_indexes WHERE tablename='events' AND indexdef LIKE '%USING btree (client_id)')`,
    reason:'Нужны индекс B-tree на events(client_id) и план EXPLAIN.'
  },
  {
    topic:5,id:'partial',name:'Только новые заказы',tag:'ИНДЕКС',
    task:'Создай частичный B-tree индекс на `orders(day)` только для строк со статусом `new`.',
    hint:'Добавь WHERE после списка столбцов индекса. Запрос должен подразумевать его предикат, чтобы планировщик мог применить индекс.',
    answer:"CREATE INDEX pending_day ON orders(day) WHERE status='new';",
    verify:`SELECT EXISTS(SELECT FROM pg_indexes WHERE tablename='orders' AND indexdef LIKE '%USING btree (day) WHERE (status = ''new''::text)')`,
    reason:"Проверь столбец day и предикат WHERE status='new'."
  },
  {
    topic:6,id:'savepoint',name:'Частичный откат',tag:'SAVEPOINT', setup:stock,
    task:'В одной транзакции спиши одну упаковку чая (tea) из `stock`. Поставь точку сохранения, спиши кружку (cup), отмени только второе списание и зафиксируй транзакцию.',
    hint:'Используй BEGIN, SAVEPOINT, ROLLBACK TO и COMMIT. После частичного отката транзакция остаётся открытой.',
    answer:`BEGIN;
UPDATE stock SET n=n-1 WHERE sku='tea';
SAVEPOINT tea_done;
UPDATE stock SET n=n-1 WHERE sku='cup';
ROLLBACK TO tea_done;
COMMIT;
SELECT * FROM stock;`,
    commands:['BEGIN','UPDATE','SAVEPOINT','UPDATE','ROLLBACK','COMMIT'],
    verify:`SELECT jsonb_object_agg(sku,n)='{"tea":4,"cup":3}'::jsonb FROM stock`,
    reason:'Проверь порядок команд и остатки. Должно остаться 4 упаковки чая и 3 кружки.'
  },
  {
    topic:6,id:'rollback',name:'Пробное удаление',tag:'ROLLBACK',setup:stock,
    task:'Начни транзакцию, удали все строки `stock`, запроси count(*) внутри транзакции и откати изменения. Работает одна сессия PostgreSQL.',
    hint:'Перед ROLLBACK SELECT должен вернуть ноль. После отката обе строки снова доступны.',
    commands:['BEGIN','DELETE','SELECT','ROLLBACK'], returning:[[0]],
    answer:'BEGIN;\nDELETE FROM stock;\nSELECT count(*) FROM stock;\nROLLBACK;',
    verify:`SELECT jsonb_object_agg(sku,n)='{"tea":5,"cup":3}'::jsonb FROM stock`,
    reason:'Удали обе строки, выведи 0 через SELECT count(*) и заверши блок командой ROLLBACK.'
  },
  {
    topic:7,id:'explain',name:'Фактический план',tag:'EXPLAIN',setup:events,
    task:'Обнови статистику `events` через ANALYZE. Получи текстовый план с фактическим выполнением и буферами для `SELECT * FROM events WHERE client_id = 17`.',
    hint:'Включи ANALYZE и BUFFERS в скобках после EXPLAIN. Сравни rows в оценке с actual rows. EXPLAIN ANALYZE выполняет запрос, включая изменения данных.',
    commands:['ANALYZE','EXPLAIN'], plan:true,
    answer:'ANALYZE events;\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM events WHERE client_id=17;',
    reason:'Нужны ANALYZE, затем EXPLAIN с фактическими 40 строками из events, фильтром client_id = 17 и данными Buffers.'
  },
  {
    topic:7,id:'stats',name:'Статистика столбца',tag:'PG_STATS', kind:'query',
    task:'Из `pg_stats` выведи имя столбца, долю NULL и оценку числа различных значений для `public.orders.client_id` в таком порядке. Статистика уже собрана.',
    hint:'Поля называются attname, null_frac и n_distinct. Отрицательная оценка n_distinct задаёт долю от числа строк таблицы.',
    answer:"SELECT attname, null_frac, n_distinct\nFROM pg_stats\nWHERE schemaname='public' AND tablename='orders'\n  AND attname='client_id';"
  },
  {
    topic:8,id:'grant',name:'Чтение без записи',tag:'GRANT',
    task:'Создай роль `analyst` без входа. Разреши ей USAGE на схему public и только SELECT на таблицу `orders`. Запись и передача прав другим ролям запрещены.',
    hint:'CREATE ROLE создаёт роль без LOGIN по умолчанию. Доступ к схеме и права на таблицу проверяются отдельно. Проверь чтение через SET ROLE и вернись через RESET ROLE.',
    answer:`CREATE ROLE analyst NOLOGIN;
GRANT USAGE ON SCHEMA public TO analyst;
GRANT SELECT ON orders TO analyst;
SET ROLE analyst;
SELECT * FROM orders;
RESET ROLE;`,
    verify:`SELECT NOT rolcanlogin AND NOT rolsuper AND has_schema_privilege(oid,'public','USAGE')
      AND has_table_privilege(oid,'orders','SELECT')
      AND NOT has_table_privilege(oid,'orders','INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN, SELECT WITH GRANT OPTION')
      FROM pg_roles WHERE rolname='analyst'`,
    reason:'Проверь наличие роли analyst, NOLOGIN, USAGE и SELECT без лишних прав на orders.'
  },
  {
    topic:8,id:'revoke',name:'Отзыв прав',tag:'REVOKE', setup:reader+' GRANT SELECT,UPDATE,DELETE ON orders TO reader;',
    task:'У роли `reader` есть SELECT, UPDATE и DELETE на orders. Отзови оба права изменения, сохрани чтение.',
    hint:'Укажи несколько привилегий через запятую. Получатель в REVOKE указывается после FROM.',
    answer:'REVOKE UPDATE, DELETE ON orders FROM reader;',
    commands:['REVOKE'],
    verify:"SELECT has_table_privilege('reader','orders','SELECT') AND NOT has_table_privilege('reader','orders','UPDATE,DELETE,INSERT')",
    reason:'reader должна читать orders без права добавления, изменения или удаления строк.'
  },
  {
    topic:8,id:'rls',name:'Фильтр для читателя',tag:'RLS',setup:reader+' GRANT SELECT ON orders TO reader;',
    task:'Роль `reader` уже может читать orders. Включи защиту строк и создай для этой роли политику SELECT, показывающую только оплаченные заказы (paid).',
    hint:'После ENABLE ROW LEVEL SECURITY задай CREATE POLICY с USING. Владелец обычно обходит RLS, проверь результат через SET ROLE reader.',
    answer:`ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY paid ON orders FOR SELECT TO reader
  USING (status='paid');
SET ROLE reader;
SELECT id FROM orders ORDER BY id;
RESET ROLE;`,
    probe:`INSERT INTO orders(id,day,total,status) VALUES (40,current_date,100,'paid'),(41,current_date,10,'new'); SET ROLE reader;`,
    verify:`SELECT array_agg(id ORDER BY id)=ARRAY[11,12,13,15,17,40] FROM orders`,
    reason:'Проверь, что reader видит все оплаченные заказы и только их, включая новые строки.'
  },
  {
    topic:9,id:'partition',name:'Маршрутизация строк',tag:'PARTITION',
    setup:"CREATE TABLE sales(id int, region text) PARTITION BY LIST(region);",
    task:'Создай для `sales` секции `sales_east` и `sales_west` по значениям east и west. Это локальная модель горизонтального разделения. Обе секции находятся на одном узле.',
    hint:'Используй CREATE TABLE … PARTITION OF sales FOR VALUES IN (…). После INSERT в родителя фактическую секцию покажет tableoid::regclass.',
    answer:`CREATE TABLE sales_east PARTITION OF sales FOR VALUES IN ('east');
CREATE TABLE sales_west PARTITION OF sales FOR VALUES IN ('west');`,
    probe:"INSERT INTO sales VALUES (500,'east'),(501,'west');",
    verify:`SELECT (SELECT count(*) FROM sales_east WHERE id=500)=1 AND (SELECT count(*) FROM sales_west WHERE id=501)=1`,
    reason:'Тестовые записи должны автоматически попадать в соответствующие секции east и west.'
  },
  {
    topic:9,id:'replica',name:'Отставание копии',tag:'РЕПЛИКА',kind:'query',
    setup:`CREATE TABLE primary_data(id int PRIMARY KEY,rev int);
CREATE TABLE replica(id int PRIMARY KEY,rev int);
INSERT INTO primary_data VALUES (1,4),(2,6),(3,2),(4,1);
INSERT INTO replica VALUES (1,4),(2,3),(4,1);`,
    task:'Две локальные таблицы моделируют снимки основного узла и реплики. Найди id из `primary_data`, для которых строки в `replica` отсутствуют или имеют меньшую версию rev. Выведи id по возрастанию.',
    hint:'LEFT JOIN сохраняет строки основного узла, которых ещё нет на реплике. Проверь NULL или меньшую rev.',
    answer:"SELECT p.id FROM primary_data p\nLEFT JOIN replica r USING (id)\nWHERE r.id IS NULL OR r.rev<p.rev\nORDER BY p.id;",
    extra:"INSERT INTO primary_data VALUES (5,2),(6,3); INSERT INTO replica VALUES(5,1);"
  },
  {
    topic:10,id:'facts',name:'Факультет студента',tag:'ВЫВОД',kind:'query',setup:facts,
    task:'Факты хранятся в `students` и `groups`. Правило гласит, что студент учится на факультете своей группы. Для каждого студента выведи имя и факультет. Отсортируй по имени.',
    hint:'Соедини факты по group_id. В SQL правило выражается через запрос, а результат можно оформить как представление.',
    answer:'SELECT s.name, g.faculty\nFROM students s JOIN groups g USING(group_id)\nORDER BY s.name;',
    extra:"INSERT INTO students VALUES ('Лена','К1235')"
  },
  {
    topic:10,id:'graph',name:'Цепочка понятий',tag:'РЕКУРСИЯ',kind:'query',
    setup:`CREATE TABLE isa(child text,parent text);
INSERT INTO isa VALUES ('кот','кошка'),('кошка','млекопитающее'),('млекопитающее','животное'),('сова','птица');`,
    task:'В `isa(child,parent)` хранятся связи «является разновидностью». Для понятия «кот» найди все более общие понятия прямым и транзитивным выводом. Верни один столбец без повторов по возрастанию.',
    hint:'Начни с родителя кота и переходи к его родителю. UNION убирает повторы, если в рекурсивном наборе хранится только понятие.',
    answer:`WITH RECURSIVE known(term) AS (
  SELECT parent FROM isa WHERE child='кот'
  UNION
  SELECT i.parent FROM isa i
  JOIN known k ON i.child=k.term
)
SELECT term FROM known ORDER BY term;`,
    extra:"INSERT INTO isa VALUES ('животное','организм')"
  },
  {
    topic:11,id:'fee',name:'Комиссия 5%',tag:'FUNCTION',
    task:'Создай функцию `with_fee(n integer)`, возвращающую numeric. Она увеличивает сумму на 5% без округления. Для NULL верни NULL.',
    hint:'SQL-функции достаточно одного SELECT. Умножь аргумент на 1.05. STRICT автоматически возвращает NULL для аргумента NULL.',
    answer:`CREATE FUNCTION with_fee(n integer) RETURNS numeric
LANGUAGE sql IMMUTABLE STRICT AS $$
  SELECT n * 1.05
$$;
SELECT with_fee(100);`,
    verify:"SELECT pg_typeof(with_fee(1))='numeric'::regtype AND with_fee(100)=105 AND with_fee(17)=17.85 AND with_fee(NULL::int) IS NULL",
    reason:'Проверь тип результата и значения при аргументах 100, 17 и NULL.'
  },
  {
    topic:11,id:'pay',name:'Подтверждение оплаты',tag:'PROCEDURE',
    task:'Создай процедуру `pay(oid integer)`. Она меняет статус заказа по id с new на paid и оставляет все остальные статусы без изменений.',
    hint:'В теле процедуры напиши UPDATE с двумя условиями. Выполни через CALL pay(14).',
    answer:`CREATE PROCEDURE pay(oid integer) LANGUAGE sql AS $$
  UPDATE orders SET status='paid'
  WHERE id=oid AND status='new'
$$;`,
    probe:"INSERT INTO orders (id,day,status,total) VALUES (90,current_date,'new',5),(91,current_date,'new',10); CALL pay(90); CALL pay(16);",
    verify:"SELECT (SELECT status='paid' FROM orders WHERE id=90) AND (SELECT status='cancelled' FROM orders WHERE id=16) AND (SELECT status='new' FROM orders WHERE id=91)",
    reason:'Проверь, что CALL обрабатывает только один переданный id и пропускает отменённый заказ.'
  },
  {
    topic:11,id:'view',name:'Витрина оплат',tag:'VIEW',
    task:'Создай обычное представление `paid_orders(id,total)` для оплаченных заказов. Оно должно сразу отражать новые оплаты.',
    hint:'В CREATE VIEW после AS укажи запрос с фильтром. Обычному представлению не требуется REFRESH.',
    answer:"CREATE VIEW paid_orders AS\nSELECT id,total FROM orders WHERE status='paid';",
    probe:"UPDATE orders SET status='paid' WHERE id=14;",
    verify:`SELECT EXISTS (SELECT FROM pg_views WHERE viewname='paid_orders')
      AND (SELECT array_agg(id ORDER BY id)=ARRAY[11,12,13,14,15,17] AND sum(total)=3500 FROM paid_orders)`,
    reason:'После оплаты заказа № 14 представление должно вернуть 6 строк с суммой 3500.'
  },
  {
    topic:11,id:'audit',name:'Журнал изменения цены',tag:'TRIGGER',
    setup:'CREATE TABLE log_orders(id int,before_total int,after_total int);',
    task:'Создай строчный триггер на orders. При изменении total он должен добавить в `log_orders` id, старую и новую сумму. Запись прежнего значения не должна попадать в журнал.',
    hint:'Создай функцию RETURNS trigger на plpgsql. В AFTER UPDATE используй WHEN (OLD.total IS DISTINCT FROM NEW.total).',
    answer:`CREATE FUNCTION log_price() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO log_orders VALUES (NEW.id, OLD.total, NEW.total);
  RETURN NEW;
END $$;
CREATE TRIGGER price_change AFTER UPDATE OF total ON orders
FOR EACH ROW WHEN (OLD.total IS DISTINCT FROM NEW.total)
EXECUTE FUNCTION log_price();`,
    probe:'TRUNCATE log_orders; UPDATE orders SET total=total WHERE id=12; UPDATE orders SET total=total+20 WHERE id IN (11,13);',
    verify:`SELECT jsonb_agg(jsonb_build_array(id,before_total,after_total) ORDER BY id)='[[11,900,920],[13,900,920]]'::jsonb FROM log_orders`,
    reason:'Проверка обновила две цены и повторно записала третью. Нужны ровно две записи с верными OLD и NEW.'
  }
]
