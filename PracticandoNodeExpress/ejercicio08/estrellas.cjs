const fs = require('node:fs');
const path = require('node:path');
const sqlite3 = require('sqlite3').verbose();

const RUTA_DATOS = path.join(__dirname, '..', 'material_apoyo', 'ejercicio08', 'datos.json');

// ---- Envoltorios con promesas ----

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

// ---- Conexión con claves foráneas activadas ----

async function abrirBase(ruta) {
  // Sin modo explícito: si el archivo no existe, SQLite lo crea
  const db = await new Promise((resolve, reject) => {
    const conexion = new sqlite3.Database(ruta, (err) => {
      if (err) reject(err);
      else resolve(conexion);
    });
  });

  // PRAGMA foreign_keys es por conexión: hay que activarlo cada vez que se abre la base
  await ejecutar(db, 'PRAGMA foreign_keys = ON');
  const [{ foreign_keys: activado }] = await consultar(db, 'PRAGMA foreign_keys');
  if (activado !== 1) {
    await cerrarBase(db);
    throw new Error('No se pudieron activar las claves foráneas');
  }
  return db;
}

// ---- Preparación (se puede ejecutar varias veces sin duplicar filas) ----

async function crearTablas(db) {
  await ejecutar(
    db,
    `CREATE TABLE IF NOT EXISTS constelaciones (
       id INTEGER PRIMARY KEY,
       nombre TEXT NOT NULL UNIQUE CHECK (length(trim(nombre)) > 0)
     )`
  );
  await ejecutar(
    db,
    `CREATE TABLE IF NOT EXISTS estrellas (
       id INTEGER PRIMARY KEY,
       nombre TEXT NOT NULL CHECK (length(trim(nombre)) > 0),
       brillo_registrado REAL NOT NULL CHECK (brillo_registrado >= 0),
       constelacion_id INTEGER NOT NULL,
       FOREIGN KEY (constelacion_id) REFERENCES constelaciones (id)
     )`
  );
}

async function cargarDatosIniciales(db) {
  const datos = JSON.parse(fs.readFileSync(RUTA_DATOS, 'utf8'));

  await ejecutar(db, 'BEGIN');
  try {
    // Primero las constelaciones, porque las estrellas dependen de ellas.
    // INSERT OR IGNORE: si el id ya existe, no se duplica ni falla.
    for (const c of datos.constelaciones) {
      await ejecutar(db, 'INSERT OR IGNORE INTO constelaciones (id, nombre) VALUES (?, ?)', [c.id, c.nombre]);
    }
    for (const e of datos.estrellas) {
      await ejecutar(
        db,
        'INSERT OR IGNORE INTO estrellas (id, nombre, brillo_registrado, constelacion_id) VALUES (?, ?, ?, ?)',
        [e.id, e.nombre, e.brillo_registrado, e.constelacion_id]
      );
    }
    await ejecutar(db, 'COMMIT');
  } catch (err) {
    try {
      await ejecutar(db, 'ROLLBACK');
    } catch (errRollback) {
      // sin transacción activa, no hay nada que revertir
    }
    throw err;
  }
}

async function prepararBase(db) {
  await crearTablas(db);
  await cargarDatosIniciales(db);
}

// ---- Consultas ----

async function resumenConstelaciones(db) {
  return consultar(
    db,
    `SELECT c.id,
            c.nombre,
            COUNT(e.id) AS cantidad_estrellas,
            AVG(e.brillo_registrado) AS promedio_brillo
       FROM constelaciones c
       LEFT JOIN estrellas e ON e.constelacion_id = c.id
      GROUP BY c.id, c.nombre
      ORDER BY c.id`
  );
}

async function contarFilas(db) {
  const [{ n: constelaciones }] = await consultar(db, 'SELECT COUNT(*) AS n FROM constelaciones');
  const [{ n: estrellas }] = await consultar(db, 'SELECT COUNT(*) AS n FROM estrellas');
  return { constelaciones, estrellas };
}

async function insertarEstrella(db, { id, nombre, brillo_registrado, constelacion_id }) {
  return ejecutar(
    db,
    'INSERT INTO estrellas (id, nombre, brillo_registrado, constelacion_id) VALUES (?, ?, ?, ?)',
    [id, nombre, brillo_registrado, constelacion_id]
  );
}

module.exports = {
  abrirBase,
  cerrarBase,
  consultar,
  prepararBase,
  resumenConstelaciones,
  contarFilas,
  insertarEstrella,
};