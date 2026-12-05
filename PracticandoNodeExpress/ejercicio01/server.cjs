const express = require('express');

const app = express();
app.use(express.json());

function validarSegundos(valor) {
  if (typeof valor !== 'number') return 'debe ser un número';
  if (!Number.isSafeInteger(valor)) return 'debe ser un entero seguro';
  if (valor < 0) return 'no puede ser negativo';
  return null;
}

function convertir(total) {
  return {
    segundosOriginales: total,
    horas: Math.floor(total / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60,
  };
}

app.post('/api/duraciones', (req, res) => {
  const cuerpo = req.body;

  if (
    cuerpo === null ||
    typeof cuerpo !== 'object' ||
    !Array.isArray(cuerpo.segundos) ||
    cuerpo.segundos.length === 0
  ) {
    return res.status(400).json({
      error: 'Se requiere un objeto con "segundos" como arreglo no vacío',
    });
  }

  const errores = [];
  cuerpo.segundos.forEach((valor, indice) => {
    const motivo = validarSegundos(valor);
    if (motivo) errores.push({ indice, valor, motivo });
  });

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  res.status(200).json({ resultados: cuerpo.segundos.map(convertir) });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PUERTO = 3001;
app.listen(PUERTO, () => console.log(`Ejercicio 1 en http://localhost:${PUERTO}`));