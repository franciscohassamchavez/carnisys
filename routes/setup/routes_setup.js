const express = require('express');
const HttpError = require('./servicios/helpers/HttpError');
const { query } = require('./dbconn/dbconn');
const router = express.Router();

const selectProductosCategoria = `SELECT p.id, p.nombre, p.precio, c.nombre AS categoria
    FROM productos p
    JOIN categorias c ON p.id_categoria = c.id`;

// Bienvenida
router.get('/', (req, res) => {
  res.json({ mensaje: 'Bienvenido a CarniSys' });
});

// Productos
router.get('/productos', async (req, res) => {
  const maxAntesConvertir = req.query.max;
  const max = Number(maxAntesConvertir);
  // No mandaron el parametro max
  if (maxAntesConvertir === undefined) {
    const productos = await query(selectProductosCategoria);
    res.json({ productos });
    return;
  }
  // Mandaron max vacio
  if (maxAntesConvertir === '') {
    throw new HttpError(400, 'Falta parametro');
  }

  // Max no es correcto
  if (Number.isNaN(max)) {
    throw new HttpError(400, 'Valor invalido en max');
  }

  const prodMax = await query(
    `${selectProductosCategoria} WHERE p.precio <= ?`,
    [max],
  );
  res.json({ productos: prodMax });
});

router.get('/categorias', async (req, res) => {
  const categorias = await query('SELECT * FROM categorias ORDER BY id');
  res.json({ categorias });
});

router.get('/sucursales/:id/inventario', async (req, res) => {
  const idAntesConvertir = req.params.id;
  const id = Number(idAntesConvertir);

  // id no es un numero
  if (Number.isNaN(id)) {
    throw new HttpError(400, 'Valor invalido en id');
  }

  const sucursalRows = await query('SELECT * FROM sucursales WHERE id = ?', [
    id,
  ]);
  if (sucursalRows.length === 0) {
    throw new HttpError(404, 'Sucursal no encontrada');
  }

  const rows = await query(
    `SELECT p.nombre AS producto, i.existencia
FROM productos p
JOIN inventario i ON i.id_producto = p.id WHERE i.id_sucursal = ?`,
    [id],
  );

  res.json({ sucursal: sucursalRows[0], inventario: rows });
});

router.get('/productos/:id', async (req, res) => {
  const idAntesConvertir = req.params.id;
  const id = Number(idAntesConvertir);

  // id no es un numero
  if (Number.isNaN(id)) {
    throw new HttpError(400, 'Valor invalido en id');
  }

  const rows = await query(`${selectProductosCategoria} WHERE p.id = ?`, [id]);

  if (rows.length === 0) {
    throw new HttpError(404, 'Producto no encontrado');
  }

  res.json({ producto: rows[0] });
});

router.post('/productos', async (req, res) => {
  if (req.body === undefined) {
    throw new HttpError(400, 'Falta el body');
  }

  const { nombre, precio, id_categoria } = req.body;
  const precioConvertido = Number(precio);
  const idCategoriaConvertido = Number(id_categoria);

  if (nombre === undefined) {
    throw new HttpError(400, 'Falta el nombre');
  }

  if (nombre === '') {
    throw new HttpError(400, 'Nombre invalido');
  }

  if (precio === undefined) {
    throw new HttpError(400, 'Falta el precio');
  }

  if (Number.isNaN(precioConvertido) || precioConvertido <= 0) {
    throw new HttpError(400, 'Error en el precio');
  }

  if (id_categoria === undefined) {
    throw new HttpError(400, 'Falta el id de la categoria');
  }

  if (idCategoriaConvertido <= 0 || !Number.isInteger(idCategoriaConvertido)) {
    throw new HttpError(400, 'Error en el id de la categoria');
  }

  try {
    const resultado = await query(
      'INSERT INTO productos (nombre, precio, id_categoria) VALUES (?, ?, ?)',
      [nombre, precioConvertido, idCategoriaConvertido],
    );
    const idProducto = resultado.insertId;
    const rows = await query(`${selectProductosCategoria} WHERE p.id = ?`, [
      idProducto,
    ]);
    res.status(201).json({ producto: rows[0] });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new HttpError(400, 'Error en el id de la categoria, no existe');
    }
    throw err;
  }
});

module.exports = router;
