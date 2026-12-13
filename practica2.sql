START TRANSACTION;

UPDATE inventario SET existencia = existencia - 10
WHERE id_sucursal = 1 AND id_producto = 1;

SELECT existencia from inventario WHERE id_sucursal = 1 AND id_producto = 1;

ROLLBACK;

SELECT existencia from inventario WHERE id_sucursal = 1 AND id_producto = 1;

-- CON ROLLBACK LOS CAMBIOS HECHOS NO SE REFLEJARON EN LA TABLA, SE COMPRUEBA CON EL ULTIMO SELECT

START TRANSACTION;

UPDATE inventario SET existencia = existencia - 10
WHERE id_sucursal = 1 AND id_producto = 1;

SELECT existencia from inventario WHERE id_sucursal = 1 AND id_producto = 1;

COMMIT;

SELECT existencia from inventario WHERE id_sucursal = 1 AND id_producto = 1;

-- CON COMMIT LOS CAMBIOS HECHOS SI SE REFLEJARON EN LA TABLA, SE COMPRUEBA CON EL ULTIMO SELECT