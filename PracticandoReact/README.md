# practicando React: Segunda Vida


## comandos para instalar dependencias
npm install
npm run dev


## Ejercicio 1 Datos y diferentes formas de función ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Se crea una coleccion inicial de seis materiales. Cada material contiene un identificador, nombre, descripcion, categoria, ubicacion y estado de reserva. y también se implementan las funciones: obtenerInformacion(material) que recibe un material y devuelve su nombre y ubicación, disponibilidad(material) determina si el material esta disponible mediante una función flecha con retorno implícito y normalizarTexto(texto): elimina espacios al inicio y al final y convierte el texto a minusculas. lo archivos donde se realizaron estas implemenatciones fueron materiales.js de la carpeta data, aqui contiene los datos de los materiales y materiales.js de la carpeta utils que es donde estan las tres funciones.

### 2.¿Qué conceptos utilizaste?
objetos, arreglos para los datos,  exportaciones, funciones declaradas y funciones flecha como lo pide la actividad.

### 3.¿Qué datos recibe y qué resultado produce?
la funcion para obtener informacion recibe un objeto de material y devuelve una cadena de texto, disponibilidad recibe un objeto material y solo devuelve true o false se segun este disponible o no y normalizarTexto recibe una cadena y devuelve el texto normalizado en minusculas.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
En esta no tuve tanta dificultad solo en la sintaxis de las funciones como siempre, y sobre las maneras diferentes de declarar las funciones, pero lo que hacen las funciones son cosas que vimos en clase como normalizar el texto que se ingresa.

### 5. ¿Utilizaste inteligencia artificial? 
Si para aclarar las diferentes formas de declarar funciones en JavaScript que  Incorporé y para que me sugiriera como organizar los elementos agregados



## Ejercicio 2  Interfaz dividida en componentes ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Se divide la interfaz en componentes reusables el encabezado tiene el nombre del proyecto, las tarjetas muestran los materiales en el arreglo, los filtros permiten buscarlos y el componente de detalle presenta su información completa. los archivos donde estan los rasgos de este ejercisio son FormularioMaterial, FiltrosMateriales, TarjetaMaterial, DetalleMaterial y en App.jsx que es el componente que coordina y muestra la tarjetamaterial de los materiales creados.

### 2.¿Qué conceptos utilizaste?
los conceptos que se utilice en este ejercisio fueron los componentes, props, desestructuración de props, map, key estable y useState

### 3.¿Qué datos recibe y qué resultado produce?
cada tarjeta recibe material, onVerDetalle y onCambiarReserva, y con esto muestra nombre, ubicación, categoría y la disponibilidad del material.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
mi dificultad aqui fue comprender como  se comunican los componentes entre si pasando información y funciones mediante props.aqui la ia me ayudo con las implementaciones de los props

### 5. ¿Utilizaste inteligencia artificial? 
si para organizar la aplicación mediante componentes y comprender cómo se comunican entre sí y en la implementacion de los filtros y a la vez para implementar en app como se guarda el arreglo en estado y reparte datos y funciones por props.



## Ejercicio 3 Formulario controlado y validación ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Se realiza el formulario y algunos mecanismos que permiten registrar nuevos materiales mediante un formulario con nombre, descripción, categoría y ubicación. Se validan los campos obligatorios y se evita registrar materiales con el mismo nombre y ubicación. Al registrar correctamente, se agrega el material a la aplicación y se limpian los campos. este ejercicio se encuentra en los archivos Encabezado.jsx, TarjetaMaterial.jsx, FiltrosMateriales.jsx, DetalleMaterial.jsx.

### 2.¿Qué conceptos utilizaste?
en la creacion y validacion del formulario y los datos que recibe use los conceptos de useState, formularios controlados, eventos, preventDefault(), trim(), some() y validaciones condicionales.

### 3.¿Qué datos recibe y qué resultado produce?
Recibe los datos introducidos por el usuario y la coleccion actual de materiales. Si los datos son válidos, genera un nuevo objeto con identificador y estado inicial disponible y si no muestra el mensaje de error en tono rojo .

### 4.¿Qué dificultad encontraste y cómo la resolviste?
La dificultad fue evitar registros duplicados pero tambien que estos se pudieran agregar a otra ubicacion, se resolvió comparando tanto el nombre como la ubicación después de normalizar los textos.

### 5. ¿Utilizaste inteligencia artificial? 
Si me ayudo con el formulario controlado y sus validaciones. y con la detección de duplicados con some y normalizarTexto que al envia y revisa que ningún campo esté vacío o solo con espacios y que no exista otro material con el mismo nombre y ubicacion.



## Ejercicio 4 Búsqueda y filtros combinados ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Permite buscar materiales por su nombre, seleccionar una categoria y mostrar unicamente los materiales disponibles. tambien permite utilizar varios filtros simultaneamente y existe un botón para limpiarlos. esto se implementa en FiltrosMateriales.jsx, y App.jsx.

### 2.¿Qué conceptos utilizaste?
utilice los conceptos de estado para cada control, filter, includes, condiciones combinadas con && y valores derivados.

### 3.¿Qué datos recibe y qué resultado produce?
Recibe el texto que el usuario quiere buscar, la categoría seleccionada y el estado del filtro de disponibilidad y devuelve en pantalla los materiales que cumplen todas las condiciones.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
La dificultad fue combinar los filtros sin que alguno anulara a los demas la solucion fue el utilizar condiciones independientes y condiciones unidas con &&, usando "" como valor de "todas las categorías".

### 5. ¿Utilizaste inteligencia artificial? 
Si le pregunte como combinar búsqueda, categoría y disponibilidad en una sola lista filtrada. tambien en los controles de FiltrosMateriales.jsx y el filter de App.jsx que genera materialesFiltrados. con el aporte de la ia pude lograr que "Limpiar filtros" restableciera estos tres controles.



## Ejercicio 5 Consulta de detalle con find ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
En este ejercicio se implementa la funcionalidad de seleccionar un material y consultar su información completa. Tambien permite cerrarlo cuando queramos con un boton y muestra mensajes cuando no hay un material seleccionado o cuando el material ya no existe

### 2.¿Qué conceptos utilizaste?
para la implementacion utilice find(), props, estado, renderizado condicional y eventos.

### 3.¿Qué datos recibe y qué resultado produce?
Recibe el identificador del material y busca el objeto correspondiente al detalle dentro de la colección.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
Que el detalle siguiera visible aunque un filtro ocultara la tarjeta y tambien manejar un id que ya no existe. Lo resolvi guardando solo el id seleccionado y con find buscarlo en el arreglo completo

### 5. ¿Utilizaste inteligencia artificial? 
si le pregunte que como mostraba el detalle de un material a partir de su id y lo implemente el estado materialSeleccionado y el find en App.jsx. funciona al pulsar "Ver detalle", aqui se guarda solo el id.



## Ejercicio 6  Reservar y liberar sin modificar el estado directamente ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Permite cambiar el estado de reserva de un material para que si esta disponible, pueda reservarse y si esta reservado, pueda liberarse.

### 2.¿Qué conceptos utilizaste?
En este ejercisio utilice los conceptos de map(), useState, operador ternario, spread operator y actualización inmutable de arreglos y objetos.

### 3.¿Qué datos recibe y qué resultado produce?
Recibe el identificador del material. La aplicacion actualiza su propiedad reservado y refleja el cambio en la interfaz.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
La dificultad fue por que al actualizar un material sin modificar directamente el arreglo original y se resolvio creando un nuevo arreglo mediante map() y un nuevo objeto mediante el spread operator.

### 5. ¿Utilizaste inteligencia artificial? 
Si. le consulte sobre como reservar y liberar sin modificar el estado directamente. y con su ayuda incorpore la función cambiarReserva de App.jsx y los botones de TarjetaMaterial.jsx, usa map para crear un arreglo nuevo y, para el material con ese id, un objeto nuevo con { ...material, reservado: !material.reservado } los demas quedan igual.



## Ejercicio 7  Resumen y mensajes según el estado ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Muestra el total de materiales registrados, cuantos estan disponibles, cuantos estan reservados y cuando se utilizan filtros da cuantos resultados coinciden con los filtros aplicados tambien muestra mensajes cuando no existen materiales disponibles o cuando ningún material coincide con lo buscado.

### 2.¿Qué conceptos utilizaste?
length, filter(), operadores ternarios, renderizado condicional y operador &&.

### 3.¿Qué datos recibe y qué resultado produce?
Utiliza la colección de los materiales y la lista ya filtrada para calcular y mostrar los contadores.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
La dificultad fue lograr que  los contadores actualizados después de cada cambio. Se resolvio calculándolos directamente a partir de sus estados actuales.

### 5. ¿Utilizaste inteligencia artificial? 
Si, le consulte el como calcular los totales sin contadores aparte y apartir de eso incorpore en App.jsx, el calculo de total, disponibles, reservados y resultados, y la sección de resumen, tambien me sugirio los ternarios para alternar textos y lista vacia, y el && para el aviso cunado no hay materiales disponibles. con estos agregados los valores se recalculan a partir de materiales y materialesFiltrados, así que siempre coinciden con el estado.



## 8. Persistencia con JSON y useEffect ###

### 1.¿Qué hace esta funcionalidad y en qué archivos está?
Guarda en localStorage los materiales para conservar los cambios aunque se recargue la pagina, y tambien se agrega un boton para volver los datos iniciales.

### 2.¿Qué conceptos utilizaste?
los conceptos que use fueron useEffect, useState, inicialización diferida, localStorage, JSON.parse(), JSON.stringify() y try/catch.

### 3.¿Qué datos recibe y qué resultado produce?
Recupera los datos guardados al iniciar la aplicación. y cuando no existen se utiliza la colección inicial. Después guarda los cambios realizados.

### 4.¿Qué dificultad encontraste y cómo la resolviste?
la dificultad fue evitar que el useEffect sobrescribiera los datos guardados con los iniciales al arrancar, y que al restablecer limpiara también los mensajes del formulario y Lo resolví leyendo localStorage en la inicialización de useState
### 5. ¿Utilizaste inteligencia artificial? 
Si, me ayudo a resolver la problematica de cómo guardar y recuperar los materiales con localStorage y useEffect sin sobrescribir los datos al iniciar y lo utilice en App.jsx, la lectura con JSON.parse en la inicialización de useState, el useEffect y la función restablecerDatos, con esto al abrir la página se lee primero lo guardado y, si no hay nada, se usan solo los seis iniciales.




## Qué información llega mediante props y cuál se conserva en estado.
El estado guarda la información que puede cambiar durante el uso de la aplicación. En App.jsx se encuentran los materiales y mediante props llegan los componentes reciben los datos y las funciones que necesitan para trabajar.

## Por qué filtrar no debe eliminar materiales del arreglo original.
Porque filter crea un nuevo arreglo solo con los materiales que cumplen las condiciones pero no toca el original.

## Por qué actualizar el estado requiere crear nuevos arreglos u objetos.
Porque React necesita detectar los cambios para actualizar la interfaz y por eso utilizamos el map de hecho.

## Qué hace el useEffect de persistencia y de qué depende.
Guarda JSON.stringify(materiales) en localStorage y depende de materiales se ejecuta al mostrar y cada vez que ese arreglo cambia pero no al cambiar filtros o la seleccion.

## Por qué esta aplicación puede cambiar su interfaz sin recargar y por qué eso no significa que tenga un servidor propio
Por que la aplicación utiliza Vite como servidor solo de desarollo para ejecutar y visualizar el proyecto localmente. Los datos se conservan en el almacenamiento local del navegador mediante localStorage y no se utiliza una base de datos ni un servidor propio para almacenar lo que contiene









# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
