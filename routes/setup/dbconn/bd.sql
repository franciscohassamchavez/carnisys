CREATE DATABASE carnisys;
USE carnisys;

CREATE TABLE productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10, 2) NOT NULL
);

INSERT INTO productos(nombre, precio) VALUES
  ('chuleta', 100),
  ('bisteck', 200),
  ('rib eye', 300);

SELECT * FROM productos;
SELECT nombre, precio FROM productos;
SELECT * FROM productos WHERE precio <= 150;
SELECT * FROM productos WHERE id = 2;
SELECT * FROM productos ORDER  BY precio DESC;
SELECT * FROM productos ORDER  BY precio LIMIT 1;

SELECT * FROM productos WHERE id = 1;
UPDATE productos SET precio = 120 WHERE id = 1;

SELECT * FROM productos WHERE id = 3;
DELETE FROM productos WHERE id = 3;
INSERT INTO productos(nombre, precio) VALUES ('rib eye', 300);
