const sqlite3 = require('sqlite3').verbose();

class ErrorValidacion extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'ErrorValidacion';
  }
}

//  Envoltorios con promesas 

function abrirBase(ruta) {
  return new Promise((resolve, reject) => {
    //si la ruta está mal, falla en vez de crear una base vacía
    const db = new sqlite3.Database(ruta, sqlite3.OPEN_READWRITE, (err) => {
      if (err) reject(err);
      else resolve(db);
    });
  });
}

function ejecutar(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, parametros, function (err) {
      if (err) reject(err);
      else resolve(this);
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

// ---- Validación

function validarLote(muestras) {
  if (!Array.isArray(muestras) || muestras.length === 0) {
    throw new ErrorValidacion('El lote debe ser un arreglo no vacío');
  }
  muestras.forEach((m, i) => {
    if (m === null || typeof m !== 'object') {
      throw new ErrorValidacion(`Entrada ${i}: debe ser un objeto`);
    }
    if (typeof m.codigo !== 'string' || m.codigo.trim() === '') {
      throw new ErrorValidacion(`Entrada ${i}: codigo debe ser texto no vacío`);
    }
    if (typeof m.masa_gramos !== 'number' || !Number.isFinite(m.masa_gramos) || m.masa_gramos <= 0) {
      throw new ErrorValidacion(`Entrada ${i}: masa_gramos debe ser un número finito positivo`);
    }
  });
}

// ---- Función principal ----

async function insertarLote(db, muestras) {
  validarLote(muestras); // si falla, no se abre transacción ni se toca la base

  await ejecutar(db, 'BEGIN');
  try {
    for (const m of muestras) {
      await ejecutar(
        db,
        'INSERT INTO muestras (codigo, masa_gramos) VALUES (?, ?)',
        [m.codigo.trim(), m.masa_gramos]
      );
    }
    await ejecutar(db, 'COMMIT');
    return { insertadas: muestras.length };
  } catch (err) {
    try {
      await ejecutar(db, 'ROLLBACK');
    } catch (errRollback) {
      // si hay una transacción activa, no hay nada que revertir
    }
    throw err;
  }
}

module.exports = { abrirBase, ejecutar, consultar, cerrarBase, insertarLote, ErrorValidacion };