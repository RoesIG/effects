# Corrección v4.20 · Laboratorio

El cargador diario ahora incluye las ocho fuentes en un único script versionado `jornada-420.js`. No depende de cargar `validador.js` ni `v2/validar.js` por separado. Se actualizaron los enlaces a las jornadas para evitar reutilizar el HTML anterior desde caché.

Las fuentes separadas se conservan para mantenimiento; regenerar el bundle con `node laboratorio/pruebas/compilar-jornada.cjs` cuando se modifiquen. Al publicar nuevas versiones, actualizar la referencia de caché.

No se cambió el banco, el calendario, las reglas ni la clave de almacenamiento. Prueba aislada de Chromium: 56 aperturas con guardado inicial (incluidas las seis del 2 de diciembre). Se cargó el script que indica el HTML y se sustituyeron exclusivamente el transporte de datos, el reloj y el almacenamiento con datos de prueba. La navegación HTTP local estaba bloqueada por el entorno y no se probó el sitio publicado.
