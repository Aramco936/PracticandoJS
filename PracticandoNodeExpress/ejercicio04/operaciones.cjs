const express = require('express');

const router = express.Router();

// Error con código HTTP, para que el middleware central sepa qué responder
class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

// Convierte un query param a número, o lanza error 400
function leerNumero(valor, nombre) {
  if (valor === undefined) {
    throw new ErrorHttp(400, `Falta el parámetro "${nombre}"`);
  }
  if (Array.isArray(valor)) {
    throw new ErrorHttp(400, `El parámetro "${nombre}" no debe repetirse`);
  }
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new ErrorHttp(400, `El parámetro "${nombre}" no puede estar vacío`);
  }
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    throw new ErrorHttp(400, `El parámetro "${nombre}" debe ser un número finito`);
  }
  return numero;
}

router.get('/division', (req, res, next) => {
  try {
    const a = leerNumero(req.query.a, 'a');
    const b = leerNumero(req.query.b, 'b');
    if (b === 0) {
      throw new ErrorHttp(422, 'Operación no permitida: división entre cero');
    }
    res.status(200).json({ resultado: a / b });
  } catch (err) {
    next(err);
  }
});

router.get('/raiz', (req, res, next) => {
  try {
    const valor = leerNumero(req.query.valor, 'valor');
    if (valor < 0) {
      throw new ErrorHttp(422, 'Operación no permitida: raíz de un número negativo');
    }
    res.status(200).json({ resultado: Math.sqrt(valor) });
  } catch (err) {
    next(err);
  }
});

module.exports = { router, ErrorHttp };