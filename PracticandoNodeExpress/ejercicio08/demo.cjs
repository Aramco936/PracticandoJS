const {
  abrirBase,
  cerrarBase,
  consultar,
  prepararBase,
  resumenConstelaciones,
  contarFilas,
  insertarEstrella,
} = require('./estrellas.cjs');

const RUTA = process.argv[2] || 'ejercicio08/estrellas.sqlite';

async function main() {
  const db = await abrirBase(RUTA);
  try {
    const [{ foreign_keys }] = await consultar(db, 'PRAGMA foreign_keys');
    console.log(`PRAGMA foreign_keys = ${foreign_keys} (1 = activadas)`);

    console.log('\n=== Primera preparación ===');
    await prepararBase(db);
    console.log('Filas:', await contarFilas(db));

    console.log('\n=== Segunda preparación (no debe duplicar) ===');
    await prepararBase(db);
    console.log('Filas:', await contarFilas(db));

    console.log('\n=== Resumen de constelaciones ===');
    console.table(await resumenConstelaciones(db));

    console.log('\n=== Estrella con constelación inexistente (999) ===');
    const antes = await contarFilas(db);
    try {
      await insertarEstrella(db, {
        id: 100,
        nombre: 'Estrella Fantasma',
        brillo_registrado: 1.5,
        constelacion_id: 999,
      });
      console.log('PROBLEMA: la inserción no falló');
    } catch (err) {
      console.log(`Error capturado: ${err.message}`);
    }
    const filaFantasma = await consultar(db, 'SELECT * FROM estrellas WHERE id = ?', [100]);
    console.log('¿Quedó guardada la fila con id 100?', filaFantasma.length > 0 ? 'SÍ (mal)' : 'NO (correcto)');
    const despues = await contarFilas(db);
    console.log('Filas antes:', antes, '| después:', despues);
  } finally {
    await cerrarBase(db);
    console.log('\nConexión cerrada.');
  }
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exitCode = 1;
});