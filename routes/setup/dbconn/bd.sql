CREATE DATABASE carnisys;
USE carnisys;

CREATE TABLE categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO categorias (nombre) VALUES
  ('res'),
  ('cerdo'),
  ('pollo'),
  ('embutidos');

CREATE TABLE productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10, 2) NOT NULL,
  id_categoria INT NOT NULL,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id)
);

INSERT INTO productos(nombre, precio, id_categoria) VALUES
  ('chuleta', 100, 2),
  ('bisteck', 200, 1),
  ('rib eye', 300, 1),
  ('alitas', 150, 3);


CREATE TABLE sucursales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  direccion VARCHAR(100) NOT NULL
);

INSERT INTO sucursales (nombre, direccion) VALUES
  ('matriz', 'centro #1'),
  ('salida', '20 de noviembre #2');

CREATE TABLE inventario (
  id_sucursal INT NOT NULL,
  id_producto INT NOT NULL,
  existencia DECIMAL(10, 3) NOT NULL,
  PRIMARY KEY (id_sucursal, id_producto),
  FOREIGN KEY (id_sucursal) REFERENCES sucursales(id),
  FOREIGN KEY (id_producto) REFERENCES productos(id)   
);

INSERT INTO inventario (id_sucursal, id_producto, existencia) VALUES
  (1, 1, 200.123),
  (1, 2, 300.123),
  (1, 3, 400.123),
  (1, 4, 500.123),
  (2, 1, 600.123),
  (2, 2, 700.123);

CREATE TABLE ventas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_sucursal INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(10, 2) NOT NULL DEFAULT 0,
  FOREIGN KEY (id_sucursal) REFERENCES sucursales(id)
);

CREATE TABLE venta_detalle (
  id_venta INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad DECIMAL(10, 3) NOT NULL,
  precio_unitario DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (id_venta, id_producto),
  FOREIGN KEY (id_venta) REFERENCES ventas(id),
  FOREIGN KEY (id_producto) REFERENCES productos(id)
);