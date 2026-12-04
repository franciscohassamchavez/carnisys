const express = require('express');
const HttpError = require('./servicios/helpers/HttpError');
const { query } = require('./dbconn/dbconn');
const router = express.Router();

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
    const productos = await query('SELECT * FROM productos');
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

  const prodMax = await query('SELECT * FROM productos WHERE precio <= ?', [
    max,
  ]);
  res.json({ productos: prodMax });
});

router.get('/productos/:id', async (req, res) => {
  const idAntesConvertir = req.params.id;
  const id = Number(idAntesConvertir);

  // id no es un numero
  if (Number.isNaN(id)) {
    throw new HttpError(400, 'Valor invalido en id');
  }

  const rows = await query('SELECT * FROM productos WHERE id = ?', [id]);

  if (rows.length === 0) {
    throw new HttpError(404, 'Producto no encontrado');
  }

  res.json({ producto: rows[0] });
});

router.post('/productos', async (req, res) => {
  if (req.body === undefined) {
    throw new HttpError(400, 'Falta el body');
  }

  const { nombre, precio } = req.body;
  const precioConvertido = Number(precio);

  if (nombre === undefined) {
    throw new HttpError(400, 'Falta el nombre');
  }

  if (precio === undefined) {
    throw new HttpError(400, 'Falta el precio');
  }

  if (nombre === '') {
    throw new HttpError(400, 'Nombre invalido');
  }

  if (Number.isNaN(precioConvertido) || precioConvertido <= 0) {
    throw new HttpError(400, 'Error en el precio');
  }

  const resultado = await query(
    'INSERT INTO productos (nombre, precio) VALUES (?, ?)',
    [nombre, precioConvertido],
  );

  const idProducto = resultado.insertId;
  const rows = await query('SELECT * FROM productos WHERE id = ?', [
    idProducto,
  ]);
  res.status(201).json({ producto: rows[0] });
});

module.exports = router;
