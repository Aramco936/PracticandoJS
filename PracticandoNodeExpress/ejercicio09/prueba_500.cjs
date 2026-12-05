// Demuestra el 500 sin tocar la base real
const path = require('node:path');
const { abrirBase, cerrarBase } = require('./consultas.cjs');
const { crearApp } = require('./server.cjs');

async function main() {
  const db = await abrirBase(path.join(__dirname, 'registros.sqlite'));
  await cerrarBase(db); // conexión cerrada: cualquier consulta fallará

  const servidor = await new Promise((resolve) => {
    const s = crearApp(db).listen(0, () => resolve(s)); // puerto 0 = uno libre cualquiera
  });
  const { port } = servidor.address();

  try {
    const respuesta = await fetch(`http://localhost:${port}/api/registros`);
    console.log('Código HTTP:', respuesta.status);
    console.log('Cuerpo:', await respuesta.text());
  } finally {
    servidor.close();
  }
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exitCode = 1;
});