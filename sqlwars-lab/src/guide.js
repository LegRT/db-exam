export const guide = [
  ['Новая база и подключение','Выполни CREATE DATABASE отдельно. Переключись на созданную базу в списке сверху. Для DROP DATABASE сначала подключись к другой базе.','CREATE DATABASE academy;'],
  ['Таблица и пользователи','Выдели отдельные команды и запускай по очереди или выполни весь блок.',`CREATE TABLE users (
  id integer PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO users VALUES (1,'Ира'), (2,'Макс');
SELECT * FROM users;`],
  ['Права на чтение','Выполни пример в магазине. Роли общие для всех баз одной песочницы.',`CREATE ROLE viewer NOLOGIN;
GRANT USAGE ON SCHEMA public TO viewer;
GRANT SELECT ON orders TO viewer;
SET ROLE viewer;
SELECT * FROM orders;
RESET ROLE;
REVOKE SELECT ON orders FROM viewer;`],
  ['План выполнения','EXPLAIN ANALYZE исполняет запрос. Для пробных изменений используй транзакцию с ROLLBACK.',`ANALYZE orders;
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE client_id=1;`],
  ['Откат изменений','Откат вернёт исходные строки. Для эксперимента запускай выделенные команды по очереди.',`BEGIN;
DELETE FROM orders WHERE id=16 RETURNING *;
ROLLBACK;`],
  ['Удаление базы','Удали только свою учебную базу. Подключись к postgres и выполни DROP DATABASE отдельно. Действие необратимо.', 'DROP DATABASE academy;']
]
