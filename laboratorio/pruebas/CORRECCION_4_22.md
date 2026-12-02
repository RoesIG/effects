# Corrección 4.22 — Cámara oculta

- La regla común que ocultaba `.side` escondía el panel de inspección y los hallazgos. Se exceptúa Cámara oculta, se mantiene oculta la guía y se amplía la escena.
- Los documentos se registran con su nombre; el contenido procede del mismo acertijo oficial. No se modifica inventario ni lógica de arrastre.
- Compensación opcional de una oportunidad, una sola vez, exclusivamente para la variante máquina del 2 de diciembre de 2026, en una partida no finalizada con una o dos oportunidades gastadas. Conserva el estado actual; si la cámara está bloqueada, se utiliza el botón normal de reentrada. El marcador de compensación se guarda junto a la partida.
- Se recompilaron los HTML y el bundle de compatibilidad. El manifiesto, los JSON y la clave de progreso no se modificaron.
- Pruebas: 618 asignaciones idénticas, calendario de 90 días; clics reales en Plano y Aviso, hallazgos visibles, derrota simulada, reapertura y compensación única en Chromium aislado con fecha, URL y almacenamiento simulados. Navegación por HTTP bloqueada por el entorno. No se verificó GitHub Pages ni Firefox.
