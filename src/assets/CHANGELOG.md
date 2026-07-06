# Historial de Cambios

Aquí iremos documentando las novedades y mejoras del proyecto.

## Versión 1.1.3 - 2026-07-05

### Rediseño del selector de materias
- La pantalla de resultados ahora agrupa las opciones de cada materia en tarjetas colapsables, en lugar de mostrarlas en una tabla plana.
- Cada tarjeta muestra el nombre de la materia, cuántas opciones tiene disponibles y cuántas llevas seleccionadas (ej. `✓ 2/3`).
- Puedes expandir o colapsar cada materia con un clic para ver sus horarios y profesores disponibles.
- Se agregó un checkbox a nivel de materia para seleccionar o deseleccionar todas sus opciones de una sola vez.
- Cada opción ahora muestra el nombre del profesor, el horario y una etiqueta con el NRC.
- Se incluyó un mensaje cuando no hay resultados para el término buscado.

### Selección persistente entre pantallas
- La selección de NRCs ahora se guarda en el estado raíz de la app, por lo que no se pierde si navegas hacia atrás y regresas a la pantalla de resultados.

### Corrección del skeleton del contador de exportaciones
- Se corrigió un problema de layout en la pantalla de inicio donde el skeleton del contador de horarios exportados causaba un salto visual al cargar.

---

## Versión 1.1.2 - 2026-06-29
- Optimización importante en el rendimiento para que las pantallas y animaciones se sientan mucho más fluidas y rápidas.

---

## Versión 1.1.1 - 2025-12-15
- Agregamos botones de navegación para que sea más fácil volver atrás y al inicio en diferentes partes de la app.
- Ahora puedes consultar todos los cambios del sistema desde la nueva pantalla de registro de cambios.
- Los recuadros de las materias ahora se acomodan mucho mejor cuando ves la página desde tu celular.
- Cambiamos la forma de elegir la configuración: ahora usas menús desplegables en lugar de escribir los números a mano.
- Corregimos unos problemitas que había con la selección de la cantidad de materias.
- Hicimos que sea súper sencillo regresar a elegir a tus profesores si las combinaciones generadas no te terminan de convencer.

---

## Versión 1.1.0 - 2025-12-11
- Nueva función para compartir tus horarios: creamos un enlace único que podrás enviar a tus amigos (este enlace es válido por 6 meses).
- Ahora llevamos un registro seguro en la base de datos de cuántas veces se han exportado horarios.
- Le dimos una pequeña refrescada a los botones, haciéndolos más redondeados y uniformes en toda la página.

---

## Versión 1.0.0 - 2025-11-25
**¡Lanzamiento Oficial!**
- Ya puedes exportar tu horario directamente a tu Google Calendar.
- Si prefieres, también puedes descargar tu horario en un archivo de Excel (.xlsx).
- Agregamos la opción de guardar tu horario en formato JSON por si lo quieres importar después.
- Estrenamos un buscador para que encuentres rápidamente las materias filtrando por NRC, nombre o el profesor que la da.
- Mejoramos bastante la forma en la que se ve el calendario durante tu semana.

---

## Versión 0.1.0 - 2025-11-18
**Lanzamiento de la 1ra versión Beta**
- Ya puedes subir el PDF con tu programación académica oficial de la FCC BUAP para que la analicemos.
- Puedes ajustar tus horarios diciendo cuántas materias y cuántas horas máximas quieres llevar.
- El sistema ya genera automáticamente todas las combinaciones posibles sin que haya empalmes.
- Puedes ver cómo quedaría tu semana en un calendario colorido que separa cada materia.
