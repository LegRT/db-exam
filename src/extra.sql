INSERT INTO clients VALUES (6,'Лиза',NULL),(5,'Ира','Пермь');
INSERT INTO orders VALUES
(18,5,'2026-12-02',500,'paid','{"channel":"app","tags":["vip"]}'),
(19,5,'2026-12-02',500,'paid','{}'),
(20,3,'2026-12-05',1200,'cancelled','{"channel":"app","tags":["vip"]}'),
(21,4,'2026-12-05',50,'paid','{"channel":null}'),
(22,4,'2026-12-06',30,'paid','{"tags":["vip"]}');
INSERT INTO items VALUES (18,'cup',1),(19,'tea',3),(19,'cup',1),(20,'tea',9);
INSERT INTO categories VALUES (6,'Зелёный',2);
