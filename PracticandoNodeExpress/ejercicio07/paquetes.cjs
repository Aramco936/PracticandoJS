const sqlite3 = require('sqlite3').verbose();

class ErrorValidacion extends Error {
  constructor(errores) {
    super(errores.join('; '));
    this.name = 'ErrorValidacion';
    this.errores = errores;
  }
}

// Envoltorios con promesas 

function abrirBase(ruta) {
  return new Promise((resolve, reject) => {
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
      else resolve(this); // this.changes = filas afectadas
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

// ---- Reglas de negocio ----

const ESTADOS = ['recibido', 'clasificado', 'despachado'];

// Para cada estado nuevo, el único estado anterior desde el que se puede llegar a él.
// 'recibido' no tiene anterior: a él nunca se puede llegar por una transición.
const ESTADO_ANTERIOR_ESPERADO = {
  clasificado: 'recibido',
  despachado: 'clasificado',
};

function validarArgumentos(id, nuevoEstado) {
  const errores = [];
  if (!Number.isInteger(id) || id <= 0) {
    errores.push('id debe ser un entero positivo');
  }
  if (typeof nuevoEstado !== 'string' || !ESTADOS.includes(nuevoEstado)) {
    errores.push(`nuevoEstado debe ser uno de: ${ESTADOS.join(', ')}`);
  }
  if (errores.length > 0) throw new ErrorValidacion(errores);
}


async function cambiarEstado(db, id, nuevoEstado) {
  validarArgumentos(id, nuevoEstado);

  const anterior = ESTADO_ANTERIOR_ESPERADO[nuevoEstado];

  if (anterior !== undefined) {
    // El estado anterior esperado va dentro del WHERE: si no coincide, no se modifica nada
    const resultado = await ejecutar(
      db,
      'UPDATE paquetes SET estado = ? WHERE id = ? AND estado = ?',
      [nuevoEstado, id, anterior]
    );
    if (resultado.changes === 1) return 'actualizado';
  }

  // No se actualizó ninguna fila: ¿el paquete no existe o la transición no está permitida?
  const filas = await consultar(db, 'SELECT id FROM paquetes WHERE id = ?', [id]);
  return filas.length === 0 ? 'no_encontrado' : 'transicion_invalida';
}

async function obtenerPaquete(db, id) {
  const filas = await consultar(db, 'SELECT id, codigo, estado FROM paquetes WHERE id = ?', [id]);
  return filas[0] || null;
}

async function listarPaquetes(db) {
  return consultar(db, 'SELECT id, codigo, estado FROM paquetes ORDER BY id');
}

module.exports = {
  abrirBase,
  cerrarBase,
  cambiarEstado,
  obtenerPaquete,
  listarPaquetes,
  ErrorValidacion,
};