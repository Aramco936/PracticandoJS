// Versión corregida de app_defectuosa.cjs
const path = require('node:path');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(express.json());

// OPEN_READWRITE: si la base no existe, falla en vez de crear una vacía sin tablas
const db = new sqlite3.Database(
  path.join(__dirname, 'etiquetas.sqlite'),
  sqlite3.OPEN_READWRITE,
  (err) => {
    if (err) {
      console.error('No se pudo abrir la base. ¿Ejecutaste "node ejercicio10/init.cjs"?', err.message);
      process.exit(1);
    }
  }
);

// ---- Envoltorios con promesas ----

function ejecutar(sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, parametros, function (err) {
      if (err) reject(err);
      else resolve(this); // this.changes = filas afectadas, this.lastID = id insertado
    });
  });
}

function consultar(sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (err, filas) => {
      if (err) reject(err);
      else resolve(filas);
    });
  });
}


class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

function leerId(valor) {
  const id = Number(valor);
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(id) || id < 1) {
    throw new ErrorHttp(400, 'El id debe ser un entero positivo');
  }
  return id;
}

function leerNombre(cuerpo) {
  const nombre = cuerpo?.nombre;
  if (typeof nombre !== 'string' || nombre.trim() === '') {
    throw new ErrorHttp(400, 'nombre debe ser texto no vacío');
  }
  return nombre.trim();
}

function esNombreRepetido(err) {
  return err.code === 'SQLITE_CONSTRAINT' && /UNIQUE/.test(err.message);
}

// ---- Rutas (en Express 5, si un manejador async falla, el error llega solo al middleware de errores) ----

app.get('/api/etiquetas', async (req, res) => {
  const buscar = req.query.buscar ?? '';
  if (typeof buscar !== 'string') {
    throw new ErrorHttp(400, 'buscar debe indicarse una sola vez');
  }
  // Consulta parametrizada; \, % y _ se escapan para que se busquen como texto literal
  const patron = '%' + buscar.replace(/[\\%_]/g, '\\$&') + '%';
  const filas = await consultar(
    "SELECT id, nombre FROM etiquetas WHERE nombre LIKE ? ESCAPE '\\' ORDER BY id",
    [patron]
  );
  res.status(200).json(filas);
});

app.post('/api/etiquetas', async (req, res) => {
  const nombre = leerNombre(req.body);
  try {
    const resultado = await ejecutar('INSERT INTO etiquetas (nombre) VALUES (?)', [nombre]);
    res.status(201).json({ id: resultado.lastID, nombre }); // se responde después de terminar el INSERT
  } catch (err) {
    if (esNombreRepetido(err)) throw new ErrorHttp(409, 'Ya existe una etiqueta con ese nombre');
    throw err;
  }
});

app.patch('/api/etiquetas/:id', async (req, res) => {
  const id = leerId(req.params.id);
  const nombre = leerNombre(req.body);
  try {
    const resultado = await ejecutar('UPDATE etiquetas SET nombre = ? WHERE id = ?', [nombre, id]);
    if (resultado.changes === 0) throw new ErrorHttp(404, 'Etiqueta no encontrada');
    res.status(200).json({ id, nombre });
  } catch (err) {
    if (esNombreRepetido(err)) throw new ErrorHttp(409, 'Ya existe una etiqueta con ese nombre');
    throw err;
  }
});

app.delete('/api/etiquetas/:id', async (req, res) => {
  const id = leerId(req.params.id);
  const resultado = await ejecutar('DELETE FROM etiquetas WHERE id = ?', [id]);
  if (resultado.changes === 0) throw new ErrorHttp(404, 'Etiqueta no encontrada');
  res.status(204).end();
});

// ---- 404 en JSON y middleware central de errores ----

app.use((req, res, next) => {
  next(new ErrorHttp(404, 'Ruta no encontrada'));
});

app.use((err, req, res, next) => {
  if (err instanceof ErrorHttp) {
    return res.status(err.estado).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  console.error(err); // el detalle queda en la consola, no en la respuesta
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(3010, '127.0.0.1', () => console.log('Ejercicio 10: puerto 3010'));