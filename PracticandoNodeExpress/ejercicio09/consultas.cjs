// Mdulo de acceso a datos: aquí vive todo el SQL del ejercicio 9.
const sqlite3 = require('sqlite3').verbose();

function abrirBase(ruta) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(ruta, sqlite3.OPEN_READWRITE, (err) => {
      if (err) reject(err);
      else resolve(db);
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

function consultar(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (err, filas) => {
      if (err) reject(err);
      else resolve(filas);
    });
  });
}

// filtros ya validados
async function buscarRegistros(db, { estacion, minimo, maximo, pagina, limite }) {
  // Las condiciones son texto fijo; los valores del usuario van solo como parámetros (?)
  const condiciones = [];
  const parametros = [];

  if (estacion !== undefined) {
    // COLLATE NOCASE ignora mayúsculas/minúsculas en los caracteres A-Z
    condiciones.push('estacion = ? COLLATE NOCASE');
    parametros.push(estacion);
  }
  if (minimo !== undefined) {
    condiciones.push('temperatura >= ?');
    parametros.push(minimo);
  }
  if (maximo !== undefined) {
    condiciones.push('temperatura <= ?');
    parametros.push(maximo);
  }
  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [{ total }] = await consultar(
    db,
    `SELECT COUNT(*) AS total FROM registros ${where}`,
    parametros
  );

  const offset = (pagina - 1) * limite;
  const datos = await consultar(
    db,
    `SELECT id, estacion, temperatura, fecha FROM registros ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...parametros, limite, offset]
  );

  return { total, pagina, limite, datos };
}

module.exports = { abrirBase, cerrarBase, buscarRegistros };