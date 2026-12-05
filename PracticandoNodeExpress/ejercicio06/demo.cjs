const { abrirBase, cerrarBase, buscarObservaciones } = require('./observaciones.cjs');

const RUTA = process.argv[2] || 'ejercicio06/observaciones.sqlite';

async function probar(db, titulo, entrada) {
  console.log(`\n=== ${titulo} ===`);
  console.log('Entrada:', JSON.stringify(entrada));
  try {
    const r = await buscarObservaciones(db, entrada);
    console.log(`Resultado: total=${r.total}, pagina=${r.pagina}, limite=${r.limite}, ids=[${r.datos.map((d) => d.id).join(', ')}]`);
    console.log(JSON.stringify(r, null, 2));
  } catch (err) {
    console.log(`Resultado: ERROR (${err.name}): ${err.message}`);
  }
}

async function main() {
  const db = await abrirBase(RUTA);
  try {
    await probar(db, '1. Ejemplo de la tarea', { categoria: 'flora', texto: 'hojas', pagina: 2, limite: 2 });
    await probar(db, '2. Sin filtros (valores predeterminados)', {});
    await probar(db, '3. Solo texto', { texto: 'junto' });
    await probar(db, '4. Sin coincidencias', { categoria: 'mineral' });
    await probar(db, '5. Página fuera de rango (conserva el total)', { categoria: 'flora', pagina: 99 });
    await probar(db, '6. Página inválida (0)', { pagina: 0 });
    await probar(db, '7. Límite inválido (21)', { limite: 21 });
    await probar(db, '8. Límite decimal (2.5)', { limite: 2.5 });
    await probar(db, '9. Página como texto ("2")', { pagina: '2' });
  } finally {
    await cerrarBase(db);
    console.log('\nConexión cerrada.');
  }
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exitCode = 1;
});