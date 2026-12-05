const path = require('node:path');
const express = require('express');
const { abrirBase, buscarRegistros } = require('./consultas.cjs');

const PAGINA_PREDETERMINADA = 1;
const LIMITE_PREDETERMINADO = 5;
const LIMITE_MAXIMO = 20;

// ---- Validación de query params (llegan siempre como texto) ----

// Devuelve el texto si llegó una sola vez y no está vacío; si no, registra el error
function leerTexto(valor, campo, errores) {
  if (valor === undefined) return undefined;
  if (Array.isArray(valor)) {
    errores.push({ campo, motivo: 'no debe repetirse' });
    return undefined;
  }
  if (typeof valor !== 'string' || valor.trim() === '') {
    errores.push({ campo, motivo: 'no puede estar vacío' });
    return undefined;
  }
  return valor;
}

function leerNumero(valor, campo, errores) {
  const texto = leerTexto(valor, campo, errores);
  if (texto === undefined) return undefined;
  const numero = Number(texto);
  if (!Number.isFinite(numero)) {
    errores.push({ campo, motivo: 'debe ser un número finito' });
    return undefined;
  }
  return numero;
}

function leerEntero(valor, campo, errores) {
  const texto = leerTexto(valor, campo, errores);
  if (texto === undefined) return undefined;
  if (!/^-?\d+$/.test(texto) || !Number.isSafeInteger(Number(texto))) {
    errores.push({ campo, motivo: 'debe ser un entero' });
    return undefined;
  }
  return Number(texto);
}

function validarParametros(query) {
  const errores = [];

  const estacion = leerTexto(query.estacion, 'estacion', errores);
  const minimo = leerNumero(query.minimo, 'minimo', errores);
  const maximo = leerNumero(query.maximo, 'maximo', errores);
  if (minimo !== undefined && maximo !== undefined && minimo > maximo) {
    errores.push({ campo: 'minimo', motivo: 'no puede ser mayor que maximo' });
  }

  let pagina = leerEntero(query.pagina, 'pagina', errores);
  if (pagina === undefined && query.pagina === undefined) pagina = PAGINA_PREDETERMINADA;
  if (pagina !== undefined && pagina < 1) {
    errores.push({ campo: 'pagina', motivo: 'debe ser mayor o igual a 1' });
  }

  let limite = leerEntero(query.limite, 'limite', errores);
  if (limite === undefined && query.limite === undefined) limite = LIMITE_PREDETERMINADO;
  if (limite !== undefined && (limite < 1 || limite > LIMITE_MAXIMO)) {
    errores.push({ campo: 'limite', motivo: `debe estar entre 1 y ${LIMITE_MAXIMO}` });
  }

  return { errores, filtros: { estacion, minimo, maximo, pagina, limite } };
}

// ---- Aplicación ----

function crearApp(db) {
  const app = express();

  app.get('/api/registros', async (req, res, next) => {
    const { errores, filtros } = validarParametros(req.query);
    if (errores.length > 0) {
      return res.status(400).json({ errores });
    }

    try {
      const resultado = await buscarRegistros(db, filtros); // se responde solo al terminar la consulta
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  });

  // Middleware de errores (4 parámetros): nunca expone SQL ni rutas internas
  app.use((err, req, res, next) => {
    console.error('Error en la consulta:', err.message); // el detalle queda solo en la consola
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { crearApp };

// Solo arranca el servidor si este archivo se ejecuta directamente
if (require.main === module) {
  const PUERTO = 3009;
  abrirBase(path.join(__dirname, 'registros.sqlite'))
    .then((db) => {
      crearApp(db).listen(PUERTO, () => console.log(`Ejercicio 9 en http://localhost:${PUERTO}`));
    })
    .catch((err) => {
      console.error('No se pudo abrir la base:', err.message);
      process.exitCode = 1;
    });
}