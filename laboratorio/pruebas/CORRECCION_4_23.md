# Corrección 4.23 — Galerías selladas

Se añade la regla `.port.w` ausente al motor de referencia y a la plantilla oficial. La etiqueta oeste queda fuera de la celda, igual que los otros tres lados. No se alteran piezas, pistas, respuestas, criterios de victoria, intentos, progreso ni fechas.

Pruebas: las ocho configuraciones del banco, incluidas las reservas, se cargaron en vistas aisladas de Chromium con los estilos diarios; las 24 etiquetas quedaron en el lado correspondiente fuera de cada celda; se probaron clics de giro y la aceptación programática de las ocho soluciones testigo. No hubo excepciones JS. Se comprobaron los 618 registros recuperados desde el HTML y la lógica de temporada. Navegación por URL bloqueada por el entorno; no se verificó GitHub Pages ni Firefox.
