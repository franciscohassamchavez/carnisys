require('dotenv').config({ quiet: true });
const http = require('http');

const productos = [
  { id: 1, nombre: 'chuleta', precio: 100 },
  { id: 2, nombre: 'bisteck', precio: 200 },
  { id: 3, nombre: 'rib eye', precio: 300 },
];

const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathName = url.pathname;
  if (req.method === 'GET') {
    if (pathName === '/') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ mensaje: 'Bienvenido a CarniSys' }));
      return;
    }
    if (pathName === '/productos') {
      const maxAntesConvertir = url.searchParams.get('max');
      const max = Number(maxAntesConvertir);

      if (maxAntesConvertir === null) {
        // No mandaron max
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            productos: productos,
          }),
        );
        return;
      }

      if (maxAntesConvertir === '') {
        // Mandaron max como ""
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: 'Falta parametro',
          }),
        );
        return;
      }

      if (!Number.isNaN(max)) {
        // Max es un numero
        const prodMax = productos.filter((prod) => prod.precio <= max);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            productos: prodMax,
          }),
        );
        return;
      }

      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Valor invalido en max' }));
      return;
    }
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'No encontrado' }));
});

function escuchar(puerto) {
  servidor.listen(puerto, () => {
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
