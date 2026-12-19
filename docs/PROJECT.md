# AudioShelf

Biblioteca personal de audiolibros para usuarios de habla española, con Android como dispositivo prioritario y Audiobookshelf como fuente de verdad. Una obra puede tener varias pistas, capítulos, una edición concreta y progreso por usuario. El objetivo principal es retomar una escucha en un toque.

## Alcance funcional

1. Inicio con escucha actual, capítulo disponible, tiempo y porcentaje, actividad reciente, nuevas incorporaciones, pendientes, series y colecciones. Respetar estantes ocultos. Mostrar un estado útil cuando no haya obras o progreso.
2. Biblioteca de portadas con búsqueda de título, autor, narrador y saga, filtros por género, idioma y escucha, ordenación, vista de lista, favoritos y colecciones. Usar paginación y virtualización oficiales.
3. Ficha con créditos, saga y orden, sinopsis, clasificación, idioma, fecha disponible, duración, progreso, capítulos, marcadores, navegación relacionada y acciones de descarga o edición según permisos.
4. Escucha persistente con vista ampliable, velocidad, capítulos, posición de obra y capítulo, temporizador, marcadores y controles multimedia. Evaluar saltos de 15/30 s y retroceso tras pausa sin sobrescribir preferencias.
5. Conservar importación desde archivos y carpetas, etiquetas, capítulos, orden y arte incrustado. Mejorar diagnóstico, detección de duplicados, subida Android y selección de metadatos en español con aprobación por campo.
6. Web responsive y PWA online. Usar las descargas, almacenamiento y sincronización offline de la aplicación oficial mientras se valida el caso de uso nativo.

## Condiciones de entrega

Mantener API, autenticación, SQLite, sesiones y clientes oficiales. Ninguna dependencia de IA de pago. No incorporar datos ficticios a la aplicación. Mantener contraste, navegación por teclado, objetivos táctiles y preferencias de movimiento. Compilar fuera del VPS cuando falte memoria. Validar restauración antes de cada actualización. Las prioridades y brechas constan en [ROADMAP](ROADMAP.md) y [AUDIT](AUDIT.md).
