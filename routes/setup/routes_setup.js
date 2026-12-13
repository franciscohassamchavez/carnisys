const express = require('express');
const HttpError = require('./servicios/helpers/HttpError');
const validarId = require('./servicios/helpers/validarID');
const { query, getConnection } = require('./dbconn/dbconn');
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
  const id = validarId(req.params.id);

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

router.get('/ventas/:id', async (req, res) => {
  const id = validarId(req.params.id);

  const venta = await query(`SELECT * FROM ventas WHERE id = ?`, [id]);

  if (venta.length === 0) {
    throw new HttpError(404, 'Venta no encontrada');
  }

  const ventaDetalle = await query(
    `SELECT *, (cantidad * precio_unitario) AS subtotal  FROM venta_detalle WHERE id_venta = ?`,
    [id],
  );

  res.json({ venta: venta[0], detalle: ventaDetalle });
});

router.get('/productos/:id', async (req, res) => {
  const id = validarId(req.params.id);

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

router.post('/ventas', async (req, res) => {
  if (req.body === undefined) {
    throw new HttpError(400, 'Falta el body');
  }

  const { id_sucursal, productos } = req.body;
  const idSucursalConvertido = Number(id_sucursal);

  if (id_sucursal === undefined) {
    throw new HttpError(400, 'Falta el id de la sucursal');
  }

  if (idSucursalConvertido <= 0 || !Number.isInteger(idSucursalConvertido)) {
    throw new HttpError(400, 'Error en el id de la sucursal');
  }

  if (!Array.isArray(productos) || productos.length === 0) {
    throw new HttpError(400, 'Error en la lista de productos');
  }

  for (const producto of productos) {
    if (producto === null) {
      throw new HttpError(400, 'Error, un producto esta vacio');
    }

    const idProductoConvertido = Number(producto.id_producto);
    if (idProductoConvertido <= 0 || !Number.isInteger(idProductoConvertido)) {
      throw new HttpError(400, 'Error, valor invalido en un id_producto');
    }

    const cantidadProductoConvertida = Number(producto.cantidad);
    if (
      cantidadProductoConvertida <= 0 ||
      Number.isNaN(cantidadProductoConvertida)
    ) {
      throw new HttpError(400, 'Error, valor invalido en una cantidad');
    }
  }

  const revisarIDSucursal = await query(
    `SELECT * FROM sucursales WHERE id = ?`,
    [idSucursalConvertido],
  );

  if (revisarIDSucursal.length === 0) {
    throw new HttpError(400, 'Error, sucursal inexistente');
  }

  const conn = await getConnection();

  try {
    await conn.beginTransaction();

    const [resultadoInsertarVenta] = await conn.query(
      `
    INSERT INTO ventas (id_sucursal) VALUES (?)`,
      [idSucursalConvertido],
    );

    const idVenta = resultadoInsertarVenta.insertId;

    for (const producto of productos) {
      const idProductoConvertido = Number(producto.id_producto);
      const cantidadProductoConvertida = Number(producto.cantidad);

      const [restaInventario] = await conn.query(
        `UPDATE inventario SET existencia = existencia - ?
    WHERE id_sucursal = ? AND id_producto = ? AND existencia >= ?`,
        [
          cantidadProductoConvertida,
          idSucursalConvertido,
          idProductoConvertido,
          cantidadProductoConvertida,
        ],
      );
      if (restaInventario.affectedRows === 0) {
        const [rowsInventario] = await conn.query(
          `SELECT * FROM inventario WHERE id_producto = ? AND id_sucursal = ?`,
          [idProductoConvertido, idSucursalConvertido],
        );

        if (rowsInventario.length === 0) {
          throw new HttpError(409, 'No existe el producto en la sucursal');
        }
        throw new HttpError(409, 'No alcanza la existencia en la sucursal');
      }

      const [resultadoPrecioUnitario] = await conn.query(
        `SELECT precio FROM productos WHERE id = ?`,
        [idProductoConvertido],
      );
      const precioUnitario = resultadoPrecioUnitario[0].precio;
      await conn.query(
        `INSERT INTO venta_detalle (id_venta, id_producto, cantidad, precio_unitario) 
        VALUES (?, ?, ?, ?)`,
        [
          idVenta,
          idProductoConvertido,
          cantidadProductoConvertida,
          precioUnitario,
        ],
      );
    }
    // Calcular el total de la venta
    const [resultadoTotal] = await conn.query(
      `SELECT SUM(cantidad * precio_unitario) AS total
    FROM venta_detalle
    WHERE id_venta = ?`,
      [idVenta],
    );

    const total = resultadoTotal[0].total;

    // actualizar total venta
    await conn.query(`UPDATE ventas SET total = ? WHERE id = ?`, [
      total,
      idVenta,
    ]);

    const [venta] = await conn.query(`SELECT * FROM ventas WHERE id = ?`, [
      idVenta,
    ]);

    const [ventaDetalle] = await conn.query(
      `SELECT * FROM venta_detalle WHERE id_venta = ?`,
      [idVenta],
    );

    await conn.commit();
    res.status(201).json({ venta: venta[0], detalle: ventaDetalle });
  } catch (err) {
    await conn.rollback();

    if (err.code === 'ER_DUP_ENTRY') {
      throw new HttpError(400, 'Error, producto duplicado en una misma venta');
    }

    throw err;
  } finally {
    conn.release();
  }
});

module.exports = router;
