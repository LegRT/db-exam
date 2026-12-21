CREATE TABLE clients (
  id int PRIMARY KEY, name text NOT NULL, city text
);
CREATE TABLE orders (
  id int PRIMARY KEY, client_id int REFERENCES clients(id),
  day date NOT NULL, total int NOT NULL CHECK (total >= 0),
  status text NOT NULL CHECK (status IN ('paid','new','cancelled')),
  meta jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(meta)='object')
);
CREATE TABLE items (
  order_id int REFERENCES orders(id), sku text, qty int NOT NULL CHECK (qty>0),
  PRIMARY KEY (order_id,sku)
);
CREATE TABLE categories (
  id int PRIMARY KEY, name text NOT NULL, parent_id int REFERENCES categories(id)
);
INSERT INTO clients VALUES
(1,'Ира','Казань'),(2,'Макс','Тула'),(3,'Лев',NULL),(4,'Майя','Тула');
INSERT INTO orders VALUES
(11,1,'2026-12-01',900,'paid','{"channel":"app","tags":["vip","gift"],"delivery":{"days":2}}'),
(12,1,'2026-12-01',300,'paid','{"channel":"web","tags":["vip"]}'),
(13,1,'2026-12-02',900,'paid','{"channel":"app","tags":["vip"]}'),
(14,2,'2026-12-03',500,'new','{"channel":null}'),
(15,4,'2026-12-01',700,'paid','{"channel":"app","tags":["gift"]}'),
(16,4,'2026-12-04',100,'cancelled','{}'),
(17,NULL,'2026-12-04',200,'paid','{"channel":"web"}');
INSERT INTO items VALUES (11,'tea',2),(11,'cup',1),(12,'tea',1),(13,'cup',2),(14,'cup',1),(15,'tea',3),(17,'cup',1);
INSERT INTO categories VALUES (1,'Магазин',NULL),(2,'Чай',1),(3,'Посуда',1),(4,'Кружки',3),(5,'Стекло',4);
ANALYZE clients;
ANALYZE orders;
ANALYZE items;
