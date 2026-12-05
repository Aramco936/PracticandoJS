const express = require('express');

const app = express();
app.use(express.json());

function validarCampo(nombre, valor, min, max) {
  if (valor === undefined) {
    return { campo: nombre, motivo: 'es obligatorio' };
  }
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    return { campo: nombre, motivo: 'debe ser un número finito' };
  }
  if (valor < min || valor > max) {
    return { campo: nombre, motivo: `debe estar entre ${min} y ${max}` };
  }
  return null;
}

// Middleware valida el cuerpo antes de llegar a la ruta
function validarCoordenadas(req, res, next) {
  const cuerpo = req.body;
  const datos =
    cuerpo !== null && typeof cuerpo === 'object' && !Array.isArray(cuerpo) ? cuerpo : {};

  const errores = [
    validarCampo('latitud', datos.latitud, -90, 90),
    validarCampo('longitud', datos.longitud, -180, 180),
  ].filter(Boolean);

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  next();
}

app.post('/api/coordenadas', validarCoordenadas, (req, res) => {
  const { latitud, longitud } = req.body;
  res.status(200).json({ valida: true, coordenadas: { latitud, longitud } });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PUERTO = 3003;
app.listen(PUERTO, () => console.log(`Ejercicio 3 en http://localhost:${PUERTO}`));