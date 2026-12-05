# PracticandoNodeExpress

Actividad de PSBW: diez ejercicios con Node.js, Express 5 y SQLite3.

## Instalación

    npm install
    npm install-scripts approve sqlite3
    npm rebuild sqlite3

(Los dos últimos solo hacen falta si npm avisa que bloqueó los scripts de instalación de sqlite3.)

## Preparar las bases (ejercicios 5, 6, 7 y 9)

    node material_apoyo/preparar.cjs 05 ejercicio05/muestras.sqlite
    node material_apoyo/preparar.cjs 06 ejercicio06/observaciones.sqlite
    node material_apoyo/preparar.cjs 07 ejercicio07/paquetes.sqlite
    node material_apoyo/preparar.cjs 09 ejercicio09/registros.sqlite

El preparador no sobrescribe bases existentes. Para repetir pruebas desde cero, usa otro nombre de salida o mueve la base anterior.

## Pruebas

Los ejercicios con API se prueban con los archivos `pruebas.http` de cada carpeta, usando la extensión REST Client de VS Code. Las capturas están en evidencias.


## Ejercicio 1 · Conversión de duraciones por lote

- **Archivos:** ejercicio01/server.cjs, ejercicio01/pruebas.http
- **Ejecución:** `node ejercicio01/server.cjs` (puerto 3001)
- **Recibe:** `POST /api/duraciones` con `{"segundos":[...]}`
- **Devuelve:** 200 con `resultados` (segundosOriginales, horas, minutos, segundos) en el mismo orden; 400 con `errores` (indice, valor, motivo) o con un `error` general si falta el arreglo o está vacío.
- **Validaciones:** enteros seguros mayores o iguales a 0; se valida todo el lote antes de convertir y se rechaza completo si hay una entrada inválida.
- **Pruebas:** 5 casos en `ejercicio01/pruebas.http` (lote válido, arreglo vacío, entradas inválidas, falta el arreglo, entero fuera del rango seguro). Capturas en EvidenciasEjercicio1.
- **Dificultad:** Al principio no tenía claro qué era un archivo  cjs ni en qué se diferencia del `.jsx` que usé en React, y tampoco sabía cómo probar una ruta POST sin una página web. Lo resolví entendiendo que `.cjs` es JavaScript para Node con require, y usando archivos http con la extensión REST Client de VS Code. Ya en el código, lo más delicado fue validar todo el lote antes de convertir.
- **Uso de IA:** Sí la use como apoyo para guiarme paso a paso. Le pedí que me explicara el enunciado y me propusiera la estructura de la ruta `POST /api/duraciones`. Incorporé su validación con `Number.isSafeInteger` y el middleware que atrapa el JSON mal formado, y comprobé en `pruebas.http`, valida todas las entradas, acumula los errores con su índice y, solo si no hay ninguno, convierte cada valor a horas, minutos y segundos.

## Ejercicio 2 · Estadísticas con filtros

- **Archivos:** ejercicio02/server.cjs, ejercicio02/pruebas.http
- **Ejecución:** `node ejercicio02/server.cjs` (puerto 3002)
- **Recibe:** `POST /api/estadisticas` con `{"mediciones":[...],"minimo":...,"maximo":...}` (límites opcionales e inclusivos)
- **Devuelve:** 200 con `cantidad`, `promedio` (2 decimales), `minimo` y `maximo` de las mediciones seleccionadas; si ninguna coincide, `cantidad: 0` y el resto en `null`. 400 si hay datos inválidos o `minimo > maximo`.
- **Validaciones:** arreglo no vacío de números finitos, límites numéricos si estan presentes.
- **Pruebas:** 5 casos en `ejercicio02/pruebas.http`. Capturas en EvidenciasEjercicio2`.
- **Dificultad:** Lo más difícil fue decidir qué significa que un límite esté ausente frente a uno con un valor incorrecto: usé `undefined` para ausente y traté `null` o un texto como dato inválido. También tuve que cuidar el caso sin coincidencias, para no dividir entre cero al ester calculando el promedio, y devolver el promedio redondeado a dos decimales pero como número y no como texto. Lo resolví validando primero todo, devolviendo null en las estadísticas cuando el filtro no deja datos.
- **Uso de IA:** Sí me ayudo con las validaciónes del arreglo y de los límites, el filtro inclusivo con filter y el cálculo de cantidad, promedio, mínimo y máximo, y comprobé en `pruebas.http`, con esto se valida, filtra las mediciones que cumplen los límites y calcula las estadísticas solo sobre las seleccionadas.

## Ejercicio 3 · Validaciones mediante middleware

- **Archivos:** ejercicio03/server.cjs, ejercicio03/pruebas.http
- **Ejecución:** `node ejercicio03/server.cjs` (puerto 3003)
- **Recibe:** `POST /api/coordenadas` con `{"latitud":...,"longitud":...}`
- **Devuelve:** 200 con `{"valida":true,"coordenadas":{...}}`; 400 con un arreglo `errores` (campo y motivo) que acumula los errores de ambos campos.
- **Validaciones:** ambos campos obligatorios, números finitos (sin convertir cadenas), latitud de -90 a 90 y longitud de -180 a 180, extremos incluidos. El middleware `validarCoordenadas` corre antes de la ruta y solo llama a `next()` si todo es válido.
- **Pruebas:** 7 casos en `ejercicio03/pruebas.http`. Capturas en EvidenciasEjercicio3.
- **Dificultad:** Lo más difícil fue entender cómo funciona un middleware: una función que se ejecuta antes de la ruta y que decide si continúa con next() o responde el error y detiene el flujo. se resolvio con una función que valida cada campo y devuelve su error o null, y juntando los resultados en un arreglo antes de responder.
- **Uso de IA:** Si me ayudo a construir la funcion validarCampo, el middleware validarCoordenadas y la ruta que solo se ejecuta si todo es válido, y comprobé en `pruebas.http` ,el middleware revisa presencia, tipo y rango de ambos campos, responde 400 con todos los errores si hay alguno, y si no llama a `next()` para que la ruta responda 200.

## Ejercicio 4 · Router y manejo centralizado de errores

- **Archivos:** `ejercicio04/server.cjs` (arranque, 404 y middleware de errores), `ejercicio04/operaciones.cjs` (Router), `ejercicio04/pruebas.http`
- **Ejecución:** `node ejercicio04/server.cjs` (puerto 3004)
- **Recibe:** `GET /api/operaciones/division?a=...&b=...` y `GET /api/operaciones/raiz?valor=...`
- **Devuelve:** 200 con `{"resultado":...}`; 400 si un parámetro falta, está vacío, repetido, no es numérico o no es finito; 422 si b es cero o valor es negativo; 404 en JSON para rutas inexistentes; 500 con mensaje genérico en errores inesperados.
- **Validaciones:** la función `leerNumero` convierte y valida cada query param. Las rutas lanzan un `ErrorHttp` con su código y lo pasan con `next(err)` al middleware central de cuatro parámetros, que es el único que escribe las respuestas de error.
- **Pruebas:** 9 casos en `ejercicio04/pruebas.http` (división 12/3, raíz de 81, parámetro ausente, división entre cero, raíz de negativo, ruta inexistente, no numérico, repetido y vacío). Capturas en EvidenciasEjercicio4.
- **Dificultad:** Lo más difícil fue entender cpmo viajan los errores hasta el middleware central.
- **Uso de IA:** Sí. la use como apoyo y incorporé su propuesta ErrorHttp, leerNumero y el middleware de cuatro parámetros después de leerla y probarla con los nueve casos. Funciona así: cada ruta valida con leerNumero, lanza un ErrorHttp si algo falla y el middleware central lo convierte en `"error mensaje" con el código correcto.


## Ejercicio 5 · Inserción múltiple con transacción

- **Archivos:** `ejercicio05/muestras.cjs` tiene la función `insertarLote` y `ejercicio05/demo.cjs` el script de demostración, la base se obtuvo de `ejercicio05/muestras.sqlite`
- **Preparación y ejecución:** `node material_apoyo/preparar.cjs 05 ejercicio05/muestras.sqlite` y luego `node ejercicio05/demo.cjs`. Para repetir desde el estado inicial: preparar una base con otro nombre y pasarla como argumento (`node ejercicio05/demo.cjs ejercicio05/muestras2.sqlite`).
- **Recibe:** un arreglo de objetos {codigo, masa_gramos}
- **Devuelve:**  da {insertadas: n} si todo se guardó; rechaza la promesa con el error si algo falla.
- **Validaciones:** arreglo no vacío, `codigo` texto no vacío tras `trim`, `masa_gramos` número finito positivo. Una entrada mal formada se rechaza antes de abrir la transacción, sin tocar la base.
- **Transacción:** BEGIN, un INSERT parametrizado por muestra y `COMMIT` solo al terminar todos. Si uno falla, ROLLBACK y se reporta el error. La conexión se cierra al final del script.
- **Pruebas:** lote correcto (M011, M012), código repetido (M010 y M001: M010 no queda guardado), masa inválida y lote vacío. Salida de terminal con las filas antes y después en EvidenciasEjercicio5.
- **Dificultad:** Lo más difícil fue entender por que despues de que falla el segundo INSERT la primera fila seguaa "pendiente" dentro de la transacción y por qué hacía falta el ROLLBACK explícito.
- **Uso de IA:** Si use y  le pedí que me explicara el ejercicio y me propusiera la estructura de insertarLote con transacción. Incorporé sus envoltorios con promesas, la validación previa y el manejo de BEGIN/COMMIT/ROLLBACK, y revise en la terminal que el ROLLBACK dejara la base igual que antes del lote fallido y lo que hace es que valida, abre la transacción, inserta con parámetros, confirma si todo salió bien y revierte si se presenta una falla


## Ejercicio 6 · Consultas con filtros y paginación

- **Archivos:** ejercicio06/observaciones.cjs contiene la función `buscarObservaciones`, `ejercicio06/demo.cjs` contiene la demostración, la base esta en `ejercicio06/observaciones.sqlite`
- **Preparación y ejecución:** `node material_apoyo/preparar.cjs 06 ejercicio06/observaciones.sqlite` y luego `node ejercicio06/demo.cjs`. El demo solo lee la base, así que se puede repetir.
- **Recibe:** `buscarObservaciones(db, {categoria, texto, pagina, limite})`, todos opcionales.
- **Devuelve:** `{total, pagina, limite, datos}`. `total` cuenta todas las coincidencias, `datos` trae solo la página, ordenada por id ascendente.
- **Validaciones:** `categoria` y `texto`, si vienen, son texto no vacío; `pagina` es entero mayor o igual a 1 (predeterminado 1); `limite` es entero de 1 a 20 (predeterminado 5). Con valores inválidos se rechaza con `ErrorValidacion` sin ejecutar ninguna consulta.
- **Consultas:** `WHERE` armado solo con los filtros presentes y unidos con `AND`; los valores van como parámetros (`?`). Una consulta `COUNT(*)` da el total y otra, con `ORDER BY id ASC LIMIT ? OFFSET ?`, da la página.
- **Pruebas:** ejemplo de la tarea (flora, hojas, página 2, límite 2: total 5, ids 6 y 10), sin filtros, solo texto, sin coincidencias, página fuera de rango (total conservado) y cuatro paginaciones inválidas. Salida en EvidenciasEjercicio6.
- **Dificultad:** Lo más difícil fue entender que el total no sale de la consulta por que que LIMIT recorta las filas, así que hace falta una consulta COUNT(*) aparte con los mismos filtros. Tambien tuve que armar el WHERE según los filtros presentes y con ayuda de la ia
- **Uso de IA:** Sí. Usé Claude (Anthropic) le pedí que me explicara el ejercicio y me propusiera la estructura de buscarObservaciones con. Incorporé su validación previa, el WHERE dinámico con parámetros y las dos consultas  y comprobé en la terminal que el ejemplo de la tarea diera total 5 e ids 6 y 10 con esto valida la entrada, arma las condiciones, cuenta las coincidencias y luego trae la página con LIMIT Y OFFSET


## Ejercicio 7 · Actualizaciones condicionadas

- **Archivos:** ejercicio07/paquetes.cjs tiene la función `cambiarEstado` y `ejercicio07/demo.cjs` demostración, la base en ejercicio07/paquetes.sqlite
- **Preparación y ejecución:** `node material_apoyo/preparar.cjs 07 ejercicio07/paquetes.sqlite` y luego `node ejercicio07/demo.cjs`. El demo modifica la base; para repetirlo desde el estado inicial se prepara una base con otro nombre y se pasa como argumento (`node ejercicio07/demo.cjs ejercicio07/paquetes2.sqlite`).
- **Recibe:** `cambiarEstado(db, id, nuevoEstado)`.
- **Devuelve:** `'actualizado'`, `'no_encontrado'` o `'transicion_invalida'`; con argumentos inválidos rechaza con `ErrorValidacion`.
- **Validaciones:** `id` entero positivo y `nuevoEstado` entre `recibido`, `clasificado` y `despachado`. Solo se permiten `recibido -> clasificado` y `clasificado -> despachado`; repetir un estado, retroceder o saltar uno es una transición inválida.
- **Actualización condicionada:** el `UPDATE` incluye en el `WHERE` el estado anterior esperado (`WHERE id = ? AND estado = ?`) y se revisa `changes`. Si no se afectó ninguna fila, un `SELECT` distingue entre paquete inexistente y transición no permitida, y el registro queda sin cambios.
- **Pruebas:** salto de estado, transición permitida (id 1), repetir estado, retrocesos (id 2 y id 3), id 999 y tres argumentos inválidos, consultando el estado después de cada intento. Salida en EvidenciasEjercisio7.txt.
- **Dificultad:** El distinguir "no existe" de "transición inválida", porque ambos casos dejan changes en 0. y la ia me dijo que se  resolvia haciendo un SELECT solo cuando el UPDATE no afecta filas.
- **Uso de IA:** Si la use le pedi la estructura de cambiarEstado Incorporé su mapa de transiciones, el UPDATE condicionado y el SELECT posterior, y comprobé en la terminal que los rechazos dejaran el estado igual que antes como funciona es que valida los argumentos, intenta el UPDATE con el estado anterior esperado y, según las filas afectadas, responde actualizado, no_encontrado o transicion_invalida




## Ejercicio 8 · Relaciones y consultas agregadas

- **Archivos:** ejercicio08/estrellas.cjs contiene tablas, carga, resumen e insercion, ejercicio08/demo.cjs contiene la demostracion utilizada para las prueba, los datos en material_apoyo/ejercicio08/datos.json, base generada en ejercicio08/estrellas.sqlite
- **Ejecución:** `node ejercicio08/demo.cjs`. El script crea la base si no existe, por lo que no necesita `preparar.cjs`.
- **Recibe / devuelve:** `resumenConstelaciones(db)` devuelve un arreglo ordenado por id de constelación con `id`, `nombre`, `cantidad_estrellas` y `promedio_brillo`.
- **Modelo:** `constelaciones(id, nombre único y no vacío)` y `estrellas(id, nombre no vacío, brillo_registrado >= 0, constelacion_id con clave foránea a constelaciones.id)`.
- **Validaciones y restricciones:** `PRAGMA foreign_keys = ON` al abrir la conexión, verificando que quedó en 1 antes de insertar. La carga usa `CREATE TABLE IF NOT EXISTS` e `INSERT OR IGNORE` dentro de una transacción, así que ejecutarla otra vez no duplica filas.
- **Resumen:** una sola consulta SQL con LEFT JOIN, COUNT y `AVG`, que incluye las constelaciones sin estrellas, cantidad 0 y promedio null.
- **Pruebas:** resumen completo (Orion 2 y promedio 5, Lira 1 y promedio 8, Cisne 0 y `null`), preparación ejecutada dos veces sin cambiar los conteos, e inserción de una estrella con la constelación 999, que falla por clave por la clace foranea sin dejar la fila guardada. Salida en EvidenciasEjercisio8.txt.
- **Dificultad:** Lo mas difícil fue descubrir que SQLite no aplica las claves foraneas a menos que se active PRAGMA foreign_keys = ON en cada conexión, y que con un JOIN normal la constelación vacía desaparecía del resumen. se resolvio verificando el PRAGMA al abrir la base y cambiando a LEFT JOIN con COUNT(e.id) que nos devuelve  0 cuando no hay estrellas.
- **Uso de IA:** Si y le pedi que me propusiera el modelo de tablas, la carga repetible para ya no tener que volver a ejecutar para ver los resultados y la consulta de resumen. Incorpore su esquema, el INSERT OR IGNORE dentro de una transacción y el LEFT JOIN con agregación, y comprobé en la terminal los valores esperados y que el error de clave foránea no dejara la fila guardada. esto abre la conexión con las claves foráneas activas, crea las tablas, carga datos.json, resume con LEFT JOIN y GROUP BY



## Ejercicio 9 · API con filtros combinados y SQLite3

- **Archivos:** ejercicio09/server.cjs para ruta y validación, ejercicio09/consultas.cjs para todo el SQL, ejercicio09/prueba_500.cjs para demostrar del error 500, ejercicio09/pruebas.http para las pruebas
- **Preparación y ejecución:** `node material_apoyo/preparar.cjs 09 ejercicio09/registros.sqlite` y luego `node ejercicio09/server.cjs` (puerto 3009). Para el error controlado: `node ejercicio09/prueba_500.cjs`.
- **Recibe:** `GET /api/registros` con los query params opcionales `estacion`, `minimo`, `maximo`, `pagina` y `limite`.
- **Devuelve:** 200 con `{total, pagina, limite, datos}` ordenados por id ascendente; 400 con un arreglo `errores` (campo y motivo) si algún parámetro es inválido; 500 con `{"error":"Error interno del servidor"}` si falla la consulta.
- **Validaciones:** `minimo` y `maximo` deben ser números finitos, sin estar vacíos ni repetidos, y `minimo` no puede superar a `maximo`. `pagina` es un entero mayor o igual a 1 (predeterminado 1) y `limite` es un entero de 1 a 20 (predeterminado 5). `estacion`, si viene, no puede estar vacía ni repetida.
- **Consultas:** el `WHERE` se arma solo con los filtros presentes, unidos con `AND`, y todos los valores van como parámetros. `estacion` se compara completa con `COLLATE NOCASE`. Una consulta `COUNT(*)` da el total y otra, con `ORDER BY id ASC LIMIT ? OFFSET ?`, da la página. La respuesta se envía solo cuando termina la consulta.
- **Error 500:** el middleware de errores responde un mensaje genérico y deja el detalle solo en la consola. `prueba_500.cjs` lo demuestra con una conexión cerrada a propósito, sin modificar ni eliminar la base real.
- **Pruebas:** 13 casos en `ejercicio09/pruebas.http` (ejemplo con total 3 e ids 1 y 4, segunda página con el id 7, estación sin distinguir mayúsculas, sin coincidencias, página fuera de rango, límites invertidos y varias paginaciones y valores inválidos). Capturas en EvidenciasEjercicio9.
- **Dificultad:** Lo más difícil fue recordar que los query params llegan siempre como texto y que cuando se repiten Express los entrega como un arreglo, por lo que hubo que validar el tipo antes de convertir.
- **Uso de IA:** Si le pedi me propusiera como hacerlo con el SQL en un módulo aparte, la validación de los query params y la forma de demostrar el error 500. Incorpore su módulo de consultas, las funciones de validación y el script prueba_500.cjs. como funciona es que la ruta valida los parámetros, la capa de consultas arma un WHERE , cuenta y pagina, y cualquier fallo de SQLite termina como un error 500 genérico.



## Ejercicio 10 · Corrección de una API defectuosa

- **Archivos:** ejercicio10/app_defectuosa.cjs la api original, sin cambios, ejercicio10/app.cjs es la corregida, ejercicio10/schema.sql, ejercicio10/init.cjs, ejercicio10/pruebas.http, ejercicio10/pruebas_defectuosa.http, base en ejercicio10/etiquetas.sqlite
- **Preparación y ejecución:** `node ejercicio10/init.cjs` y luego `node ejercicio10/app.cjs` (puerto 3010). Para empezar de cero se borra `ejercicio10/etiquetas.sqlite` y se vuelve a ejecutar `init.cjs`.
- **Rutas:** `GET /api/etiquetas?buscar=...`, `POST /api/etiquetas`, `PATCH /api/etiquetas/:id`, `DELETE /api/etiquetas/:id`.
- **Devuelve:** GET 200 con la lista; POST 201 con `{id, nombre}`; PATCH 200 con `{id, nombre}`; DELETE 204 sin cuerpo; 400 por datos inválidos; 404 si el id o la ruta no existen (en JSON); 409 si el nombre ya existe; 500 con mensaje genérico en errores inesperados.
- **Validaciones:** `nombre` es texto no vacío tras `trim`, los ids son enteros positivos y `buscar` se indica una sola vez. La restricción `UNIQUE` de `nombre` se mantiene.

### Correcciones y su prueba

| # | Falla en el original | Corrección | Prueba |
|---|----------------------|------------|-------------------------|
| 1 | La búsqueda concatenaba el texto dentro del SQL; una comilla rompía la consulta y tumbaba el servidor | Consulta parametrizada "LIKE ?", con "\", "%" y "_" escapados | Casos 1 y 2: registrar y buscar D'Angelo |
| 2 | El POST respondía 201 antes de terminar el INSERT, incluso cuando fallaba | await del INSERT y respuesta 201 con id y "nombre" solo al terminar; nombre repetido da 409 | Casos 1 y 3 |
| 3 | PATCH y DELETE anunciaban éxito aunque el id no existiera | Se revisan las filas afectadas changes; 0 filas da 404; PATCH exitoso da 200 y DELETE exitoso da 204 sin cuerpo | Casos 4, 5, 9 y 10 |
| 4 | "throw err" dentro de callbacks terminaba el proceso o dejaba la petición sin respuesta | Callbacks convertidos en promesas y middleware central de errores que responde JSON coherente | Caso 8: petición correcta después de los errores |
| 5 | No había validación de entradas ni 404 en JSON | Validación (400) y respuesta 404 en JSON para rutas inexistentes | Casos 6, 7 y 11 |

La evidencia "antes" está en `pruebas_defectuosa.http` y en EvidenciasEjercicio10 la evidencia "después", en `evidencias/ej10_caso*`.

- **Dificultad:** Lo más difícil fue entender por qué throw err dentro de un callback de SQLite tumbaba todo el servidor, Lo resolví con ayuda de la ia convirtiendo los callbacks en promesas.

- **Uso de IA:** Si le pedí que me ayudara a diagnosticar app_defectuosa.cjs y a proponer una versión corregida. Incorporé su análisis de las cuatro fallas, y en las soluciones que implemente con su ayuda cada ruta valida la entrada, usa consultas parametrizadas con await, revisa filas afectadas y lanza errores con código HTTP que un middleware central convierte en respuestas JSON.