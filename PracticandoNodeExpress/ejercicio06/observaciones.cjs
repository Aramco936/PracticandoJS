const sqlite3 = require('sqlite3').verbose();

class ErrorValidacion extends Error {
  constructor(errores) {
    super(errores.join('; '));
    this.name = 'ErrorValidacion';
    this.errores = errores;
  }
}

// ---- Envoltorios con promesas ----

function abrirBase(ruta) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(ruta, sqlite3.OPEN_READWRITE, (err) => {
      if (err) reject(err);
      else resolve(db);
    });
  });
}

function consultar(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (err, filas) => {
      if (err) reject(err);
      else resolve(filas);
    });
  });
}

function cerrarBase(db) {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

// ---- Validación ----

const PAGINA_PREDETERMINADA = 1;
const LIMITE_PREDETERMINADO = 5;
const LIMITE_MAXIMO = 20;

function validarEntrada({ categoria, texto, pagina, limite }) {
  const errores = [];

  if (categoria !== undefined && (typeof categoria !== 'string' || categoria.trim() === '')) {
    errores.push('categoria debe ser texto no vacío');
  }
  if (texto !== undefined && (typeof texto !== 'string' || texto.trim() === '')) {
    errores.push('texto debe ser texto no vacío');
  }

  const paginaFinal = pagina === undefined ? PAGINA_PREDETERMINADA : pagina;
  const limiteFinal = limite === undefined ? LIMITE_PREDETERMINADO : limite;

  if (!Number.isInteger(paginaFinal) || paginaFinal < 1) {
    errores.push('pagina debe ser un entero mayor o igual a 1');
  }
  if (!Number.isInteger(limiteFinal) || limiteFinal < 1 || limiteFinal > LIMITE_MAXIMO) {
    errores.push(`limite debe ser un entero entre 1 y ${LIMITE_MAXIMO}`);
  }

  if (errores.length > 0) throw new ErrorValidacion(errores);
  return { paginaFinal, limiteFinal };
}

// ---- Función principal ----

async function buscarObservaciones(db, entrada = {}) {
  const { categoria, texto } = entrada;
  const { paginaFinal, limiteFinal } = validarEntrada(entrada); // si falla, no hay consultas

  // Las condiciones son texto fijo del programa; los valores del usuario van solo como parámetros (?)
  const condiciones = [];
  const parametros = [];
  if (categoria !== undefined) {
    condiciones.push('categoria = ?');
    parametros.push(categoria);
  }
  if (texto !== undefined) {
    condiciones.push('descripcion LIKE ?');
    parametros.push(`%${texto}%`);
  }
  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [{ total }] = await consultar(
    db,
    `SELECT COUNT(*) AS total FROM observaciones ${where}`,
    parametros
  );

  const offset = (paginaFinal - 1) * limiteFinal;
  const datos = await consultar(
    db,
    `SELECT id, categoria, descripcion, fecha FROM observaciones ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...parametros, limiteFinal, offset]
  );

  return { total, pagina: paginaFinal, limite: limiteFinal, datos };
}

module.exports = { abrirBase, cerrarBase, buscarObservaciones, ErrorValidacion };