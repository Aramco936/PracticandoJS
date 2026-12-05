const express = require('express');
const { router, ErrorHttp } = require('./operaciones.cjs');

const app = express();

app.use('/api/operaciones', router);

// 404 en JSON para rutas inexistentes: pasa el error al middleware central
app.use((req, res, next) => {
  next(new ErrorHttp(404, 'Ruta no encontrada'));
});

// Middleware central de errores (4 parámetros)
app.use((err, req, res, next) => {
  if (err instanceof ErrorHttp) {
    return res.status(err.estado).json({ error: err.message });
  }
  console.error(err); // el detalle queda en la consola, no en la respuesta
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PUERTO = 3004;
app.listen(PUERTO, () => console.log(`Ejercicio 4 en http://localhost:${PUERTO}`));