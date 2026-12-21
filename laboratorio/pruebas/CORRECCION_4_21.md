# Corrección v4.21 · Carga del banco

La versión anterior dependía de `fetch('temporadas/01/'+a.file)` para abrir cada acertijo. El mensaje «Archivo de acertijos no disponible» se producía ante una respuesta HTTP no satisfactoria. La causa concreta en el servidor publicado no se verificó. En el ZIP 4.20 los 12 JSON y todas sus asignaciones sí estaban presentes.

La versión 4.21 compila el manifiesto en index.html y el manifiesto, los 12 JSON y el cargador completo en jugar.html. No realiza peticiones HTTP para recuperar acertijos o dependencias del cargador. Los JSON originales siguen siendo la fuente de mantenimiento y se conservan byte por byte. El contenido sigue siendo público, igual que antes en GitHub Pages; la interfaz conserva los bloqueos de fechas. El bundle anterior se conserva actualizado para referencias de caché antiguas. Las hojas de estilo, recursos gráficos y el worker de Estructura Plus siguen siendo archivos independientes.

Para recompilar después de modificar las fuentes: `node laboratorio/pruebas/compilar-jornada.cjs`. Pruebas de calendario: `node laboratorio/pruebas/temporada.cjs`. Prueba del banco integrado: `node laboratorio/pruebas/banco-integrado.cjs`.

Resultados: 618/618 asignaciones recuperadas del HTML con fetch prohibido y comparación exacta con los JSON. Chromium: seis retos del 2 de diciembre con guardado inicial, reapertura de Trama y 54 combinaciones de juego/variante/nivel de Trama con guardado inicial. Se ejecutó el HTML entregado, simulando parámetros de URL, fecha cuando correspondía y almacenamiento local; no se sustituyeron los datos ni los motores. No se comprobó GitHub Pages, Firefox ni la resolución manual de todas las partidas. No se cambió el calendario, el banco, las mecánicas ni la clave de almacenamiento.
