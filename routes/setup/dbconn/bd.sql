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

