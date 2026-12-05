const { abrirBase, consultar, cerrarBase, insertarLote } = require('./muestras.cjs');

const RUTA = process.argv[2] || 'ejercicio05/muestras.sqlite';

async function mostrarFilas(db, titulo) {
  const filas = await consultar(db, 'SELECT id, codigo, masa_gramos FROM muestras ORDER BY id');
  console.log(titulo);
  console.table(filas);
}

async function intentar(db, titulo, lote) {
  console.log(`\n=== ${titulo} ===`);
  console.log('Lote:', JSON.stringify(lote));
  await mostrarFilas(db, 'Antes:');
  try {
    const r = await insertarLote(db, lote);
    console.log(`Resultado: ÉXITO (${r.insertadas} muestras insertadas)`);
  } catch (err) {
    console.log(`Resultado: ERROR (${err.name}): ${err.message}`);
  }
  await mostrarFilas(db, 'Después:');
}

async function main() {
  const db = await abrirBase(RUTA);
  try {
    await intentar(db, '1. Lote correcto', [
      { codigo: 'M011', masa_gramos: 1.1 },
      { codigo: 'M012', masa_gramos: 2.2 },
    ]);

    await intentar(db, '2. Lote con código repetido (debe hacer ROLLBACK)', [
      { codigo: 'M010', masa_gramos: 1.2 },
      { codigo: 'M001', masa_gramos: 5 },
    ]);

    await intentar(db, '3. Masa inválida (se rechaza antes de la transacción)', [
      { codigo: 'M020', masa_gramos: -5 },
    ]);

    await intentar(db, '4. Lote vacío', []);
  } finally {
    await cerrarBase(db);
    console.log('\nConexión cerrada.');
  }
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exitCode = 1;
});