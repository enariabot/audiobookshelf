# Sistema de diseño

La portada identifica la edición. El título, el autor y la acción principal son legibles aunque falte la imagen. Se conserva la preferencia del usuario entre oscuro, negro y claro. Los estilos de audioshelf/src/style.css se activan en bibliotecas de libros mediante data-audioshelf.

| Token | Valor | Función |
| --- | --- | --- |
| --tc-background / --tc-primary | #101113 / #18191c | Fondo y superficies oscuras |
| --tc-foreground / --tc-foreground-muted | #faf6f0 / #c1bdb9 | Texto principal y secundario |
| --as-amber / --as-ink | #ffba73 / #27170a | Acción principal, texto y símbolos |
| --as-accent | #ffba73 oscuro, #893d07 claro | Enlaces, foco, avance y selección |
| --as-display | Georgia, Liberation Serif, serif | Título editorial adaptable |
| Fuente de interfaz | Source Sans Pro local | Texto, botones y pies de portada |
| --as-gutter / --as-radius | 18–40 px / 0.6 rem | Márgenes y radios de portada |
| Espaciado | 4, 8, 12, 16, 24, 32, 40 px | Separación creciente entre acciones, grupos y secciones |
| --as-nav-height | 60 px más área segura o 0 | Espacio independiente del reproductor |

## Uso

- Wordmark combina una onda y el nombre provisional. En teléfonos se priorizan el selector de biblioteca y la búsqueda. BottomNav ofrece cuatro destinos, manteniendo el menú original. En horizontal de poca altura se usa el menú para recuperar espacio.
- Spotlight selecciona la primera obra reproducible de escucha en curso, incorporaciones o descubrimiento. Reutiliza MediaCardCover y la acción de la ficha. Solo amplía una obra a la vez. Ante fallo de carga queda el enlace a la ficha. El fondo desenfocado procede de la misma URL de portada.
- CatalogHeader cambia filterBy en LibraryContext. El filtro Todos también limpia filtros de otros tipos. Se conserva el selector avanzado y el cálculo de columnas del cliente.
- La ficha de libro adelanta progreso y acciones sobre los datos secundarios. PlayerShell conserva gestos, estados y controles. La barra inferior se reserva solo bajo la vista reducida. Mantener el reproductor completo por encima de la navegación.
- Progreso textual y nativo, selección mediante aria-current o aria-pressed, foco visible y botones principales de al menos 44 px. Limitar desplazamiento de 2 px y 180 ms a punteros con hover y movimiento permitido. Comprobar contraste con portadas claras, texto largo, zoom y lectores de pantalla antes de una versión estable.
