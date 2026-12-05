const express = require('express');

const app = express();
app.use(express.json());

const esNumeroFinito = (v) => typeof v === 'number' && Number.isFinite(v);

app.post('/api/estadisticas', (req, res) => {
  const cuerpo = req.body;

  if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    return res.status(400).json({ error: 'Se requiere un objeto JSON' });
  }

  const { mediciones, minimo, maximo } = cuerpo;
  const errores = [];

  // 1. Validar el arreglo completo
  if (!Array.isArray(mediciones) || mediciones.length === 0) {
    errores.push({ campo: 'mediciones', motivo: 'debe ser un arreglo no vacío' });
  } else {
    mediciones.forEach((valor, indice) => {
      if (!esNumeroFinito(valor)) {
        errores.push({ campo: 'mediciones', indice, valor, motivo: 'debe ser un número finito' });
      }
    });
  }

  // 2. Validar limites presentes 
  if (minimo !== undefined && !esNumeroFinito(minimo)) {
    errores.push({ campo: 'minimo', motivo: 'debe ser un número finito' });
  }
  if (maximo !== undefined && !esNumeroFinito(maximo)) {
    errores.push({ campo: 'maximo', motivo: 'debe ser un número finito' });
  }

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  if (minimo !== undefined && maximo !== undefined && minimo > maximo) {
    return res.status(400).json({ error: 'minimo no puede ser mayor que maximo' });
  }

  // 3. Filtrar sin modificar el arreglo original
  const seleccion = mediciones.filter(
    (v) => (minimo === undefined || v >= minimo) && (maximo === undefined || v <= maximo)
  );

  if (seleccion.length === 0) {
    return res.status(200).json({ cantidad: 0, promedio: null, minimo: null, maximo: null });
  }

  let suma = 0;
  let menor = seleccion[0];
  let mayor = seleccion[0];
  for (const v of seleccion) {
    suma += v;
    if (v < menor) menor = v;
    if (v > mayor) mayor = v;
  }

  res.status(200).json({
    cantidad: seleccion.length,
    promedio: Number((suma / seleccion.length).toFixed(2)),
    minimo: menor,
    maximo: mayor,
  });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PUERTO = 3002;
app.listen(PUERTO, () => console.log(`Ejercicio 2 en http://localhost:${PUERTO}`));