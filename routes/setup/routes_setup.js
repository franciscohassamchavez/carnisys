const express = require('express');
const HttpError = require('./servicios/helpers/HttpError');
const router = express.Router();

const productos = [
  { id: 1, nombre: 'chuleta', precio: 100 },
  { id: 2, nombre: 'bisteck', precio: 200 },
  { id: 3, nombre: 'rib eye', precio: 300 },
];
// Bienvenida

router.get('/', (req, res) => {
  res.json({ mensaje: 'Bienvenido a CarniSys' });
});

// Productos

router.get('/productos', (req, res) => {
  const maxAntesConvertir = req.query.max;
  const max = Number(maxAntesConvertir);
  // No mandaron el parametro max
  if (maxAntesConvertir === undefined) {
    res.json({ productos });
    return;
  }
  // Mandaron max vacio
  if (maxAntesConvertir === '') {
    throw new HttpError(400, 'Falta parametro');
    // res.status(400).json({ error: 'Falta parametros' });
    // return;
  }

  // Max no es correcto
  if (Number.isNaN(max)) {
    throw new HttpError(400, 'Valor invalido en max');
    // res.status(400).json({ error: 'Valor invalido en max' });
    // return;
  }

  const prodMax = productos.filter((prod) => prod.precio <= max);
  res.json({ productos: prodMax });
});

router.get('/productos/:id', (req, res) => {
  const idAntesConvertir = req.params.id;
  const id = Number(idAntesConvertir);

  // id no es un numero
  if (Number.isNaN(id)) {
    throw new HttpError(400, 'Valor invalido en id');
    // res.status(400).json({ error: 'Valor invalido en id' });
    // return;
  }

  const producto = productos.find((prod) => prod.id === id);

  if (producto === undefined) {
    throw new HttpError(404, 'Producto no encontrado');
    // res.status(404).json({ error: 'Producto no encontrado' });
    // return;
  }

  res.json({ producto });
});

router.post('/productos', (req, res) => {
  if (req.body === undefined) {
    throw new HttpError(400, 'Falta el body');
    // res.status(400).json({ error: 'Falta el body' });
    // return;
  }

  const { nombre, precio } = req.body;
  const precioConvertido = Number(precio);

  if (nombre === undefined) {
    throw new HttpError(400, 'Falta el nombre');
    // res.status(400).json({ error: 'Falta algún parametro' });
    // return;
  }

  if (precio === undefined) {
    throw new HttpError(400, 'Falta el precio');
  }

  if (nombre === '') {
    throw new HttpError(400, 'Nombre invalido');
    //res.status(400).json({ error: 'Nombre invalido' });
    //return;
  }

  if (Number.isNaN(precioConvertido) || precioConvertido <= 0) {
    throw new HttpError(400, 'Error en el precio');
    //res.status(400).json({ error: 'Error en el precio' });
    //return;
  }

  const ultimoObjeto = productos.at(-1);
  const idNuevo = ultimoObjeto.id + 1;
  const productoNuevo = { id: idNuevo, nombre, precio: precioConvertido };
  productos.push(productoNuevo);
  res.status(201).json({ producto: productoNuevo });
});

module.exports = router;
