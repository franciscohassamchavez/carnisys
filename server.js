require('dotenv').config({ quiet: true });
const express = require('express');
const HttpError = require('./routes/setup/servicios/helpers/HttpError');
const rutas = require('./routes/setup/routes_setup');
const app = express();

// logger
app.use((req, res, next) => {
  req.requestTime = new Date();
  console.log(`${req.method} ${req.url} ${req.requestTime.toISOString()}`);
  next();
});

app.use(express.json());

app.use(rutas);

// Para que no arroje el error como pagina si no existe la ruta
app.use((req, res) => {
  throw new HttpError(404, 'No encontrado');
});

// Manejador de errores
app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? 'Error interno del servidor' : err.message,
  });
});

function escuchar(puerto) {
  app.listen(puerto, () => {
    console.log(`Servidor escuchando en http://localhost:${puerto}`);
  });
}

let puerto = 3000;
const puertoEnv = Number(process.env.PORT);
const esProduccion = process.env.NODE_ENV === 'production';
if (esProduccion && (!process.env.PORT || Number.isNaN(puertoEnv))) {
  console.error(
    'No se puede arrancar el servidor, valor invalido ó faltante en PORT',
  );
  process.exit(1);
}
if (!process.env.PORT) {
  console.warn('No existe el puerto, escuchando en puerto 3000');
} else if (Number.isNaN(puertoEnv)) {
  console.warn('Valor invalido en el puerto, escuchando en puerto 3000');
} else if (puertoEnv) {
  puerto = puertoEnv;
}

escuchar(puerto);
