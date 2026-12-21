# Portadas de Affinity

Las cuatro portadas actuales permanecen como respaldo, sin animaciones.

- Exportar cada portada vertical en PNG o WebP, preferiblemente con transparencia y proporción 2:3 (por ejemplo 800 × 1200 px).
- Guardarlas en `assets/museo/` (crear la carpeta cuando existan las imágenes).
- En `museo/index.html`, rellenar `data-cover-src` de cada libro con su ruta relativa: `../assets/museo/campeones.webp`, `../assets/museo/arbol.webp`, `../assets/museo/leyendas.webp`, `../assets/museo/cobblemon.webp`.
- Si el archivo no carga, el libro original permanece visible y el enlace funciona igual. No se modifican las salas, ni sus datos.

La imagen debe incluir el título si se desea verlo en la propia portada. Los nombres accesibles se conservan en los enlaces. No se añade arte provisional nuevo.
