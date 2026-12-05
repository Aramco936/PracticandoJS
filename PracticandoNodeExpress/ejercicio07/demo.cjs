const {
  abrirBase,
  cerrarBase,
  cambiarEstado,
  obtenerPaquete,
  listarPaquetes,
} = require('./paquetes.cjs');

const RUTA = process.argv[2] || 'ejercicio07/paquetes.sqlite';

async function intentar(db, titulo, id, nuevoEstado) {
  console.log(`\n=== ${titulo} ===`);
  console.log(`Intento: cambiarEstado(${JSON.stringify(id)}, ${JSON.stringify(nuevoEstado)})`);
  try {
    const resultado = await cambiarEstado(db, id, nuevoEstado);
    console.log(`Resultado: ${resultado}`);
  } catch (err) {
    console.log(`Resultado: ERROR (${err.name}): ${err.message}`);
  }
  if (Number.isInteger(id) && id > 0) {
    const p = await obtenerPaquete(db, id);
    console.log('Estado después:', p ? `${p.codigo} -> ${p.estado}` : `no existe el paquete ${id}`);
  }
}

async function main() {
  const db = await abrirBase(RUTA);
  try {
    console.log('Datos iniciales:');
    console.table(await listarPaquetes(db));

    await intentar(db, '1. Saltar un estado (recibido -> despachado)', 1, 'despachado');
    await intentar(db, '2. Transición permitida (recibido -> clasificado)', 1, 'clasificado');
    await intentar(db, '3. Repetir el mismo estado', 1, 'clasificado');
    await intentar(db, '4. Retroceder (clasificado -> recibido)', 2, 'recibido');
    await intentar(db, '5. Retroceder (despachado -> clasificado)', 3, 'clasificado');
    await intentar(db, '6. Id inexistente', 999, 'clasificado');
    await intentar(db, '7. Id inválido (0)', 0, 'clasificado');
    await intentar(db, '8. Estado inválido ("perdido")', 1, 'perdido');
    await intentar(db, '9. Id como texto ("1")', '1', 'clasificado');

    console.log('\nEstado final de todos los paquetes:');
    console.table(await listarPaquetes(db));
  } finally {
    await cerrarBase(db);
    console.log('\nConexión cerrada.');
  }
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exitCode = 1;
});