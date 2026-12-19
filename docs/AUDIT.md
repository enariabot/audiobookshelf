# Auditoría inicial de AudioShelf

## Alcance y decisión

El fork [enariabot/audiobookshelf](https://github.com/enariabot/audiobookshelf) y el HEAD de advplyr coincidían en `30507bb3979c110d870fa0abffe6da2b2a0a33a5` (3.0.0). Se inventariaron los 617 archivos versionados y se analizaron estáticamente fuentes, imports, configuración, manifiestos, documentación API, migraciones y pruebas. Se revisaron en detalle los flujos indicados abajo. El inventario adicional cubrió 861 archivos del [cliente v1.0.0](https://github.com/audiobookshelf/audiobookshelf-client-react/tree/eaefecf42530e93e1d604143c55d40b260f41847) y 664 de la [app 0.14.2-beta](https://github.com/advplyr/audiobookshelf-app/tree/4fd4e4f2e16983fad7d21d9b8ed46a293d88c238). No había AGENTS.md en el fork ni en el cliente web. La revisión móvil fue de código, sin compilar un APK. Esto no certifica seguridad ni cubre todas las combinaciones de formatos y dispositivos.

El merge de v3 ya retiró Vue del servidor. Aunque el README del cliente aún habla en futuro, `index.js` exige REACT_CLIENT_PATH y `server/Server.js` integra exclusivamente Next. El directorio ignorado client-react normalmente contiene un **binario web compilado**, descargado por scripts/fetch-client-react-runtime.js según package.json. Cambiar CSS en ese directorio se perdería al actualizar. Recomendación para este fork: mantener componentes fuente propios, un parche pequeño de integración sobre el commit fijado del cliente y el ensamblado standalone oficial. Evitar otro motor o un fork móvil prematuro. Véase [UPSTREAM](UPSTREAM.md).

## Mapa técnico y contratos

- Node 24, npm ci, CommonJS, Express 4, Socket.IO 4. TypeScript compila a dist-server con allowJs. El único .ts versionado bajo server es una declaración de fluentFfmpeg. Siguen existiendo paquetes internos en server/libs. La migración del cliente no convierte el backend en una aplicación TypeScript.
- SQLite con Sequelize 6, sqlite3 y extensión nunicode. Database.js, models, migrations y MigrationManager administran esquema y relaciones. LibraryItem referencia Book o Podcast y sus archivos. MediaProgress está ligado al usuario y medio. PlaybackSession conserva sesiones. CONFIG_PATH y METADATA_PATH deben persistir por separado del audio. No degradar una base ya migrada.
- Next 16.4.5 App Router, React 19, TypeScript, Tailwind 4 y next-intl, pnpm 12.11.2. src/app/(main)/library/[library] usa componentes de servidor, acciones, contextos y rutas heredadas. src/lib/api.ts y proxy.ts gestionan peticiones y renovación. src/contexts y hooks actualizan estantes, filtros, selección y reproducción. Respetar cookies de idioma, Accept-Language, textos de reserva, tema y prefijo de ruta.
- Seguir server/routers/ApiRouter.js y controladores además de docs/openapi.json. GET /api/libraries/:id/personalized devuelve estantes **abreviados** según acceso, progreso y disponibilidad. /items y /search dentro de la biblioteca suministran catálogo y búsqueda. GET /api/items/:id?expanded=1 aporta pistas y capítulos. El orden progress usa mediaProgresses.updatedAt en utils/queries/libraryItemsBookFilters.js. Es fecha de actividad, distinta del porcentaje y de un historial exhaustivo.
- Auth.js, auth/TokenManager.js y estrategias Passport local y OIDC. JWT Bearer, sesiones, rotación por /auth/refresh, cookie HttpOnly o cabecera x-refresh-token para cliente API. El servidor admite token en query en ciertos flujos. No registrarlo. Revisar por separado rutas públicas, feeds y compartidos. /init solo antes del primer root, que admite contraseña vacía si se omite. Inicializar por red privada con contraseña robusta. Los límites de login, permisos de biblioteca, etiquetas, explícitos y acciones (subir, actualizar, borrar, descargar) se comprueban en servidor. No tomar decisiones de autorización en CSS.
- MediaContext, usePlayerHandler y usePlaybackSession orquestan POST /api/items/:id/play, reproducción directa o HLS con FFmpeg y hls.js, sincronización y cierre de sesión. SocketAuthority notifica cambios. PlayerShell conserva miniatura y vista completa. useMediaSession enlaza controles compatibles. No añadir audio HTML independiente, temporizadores de sincronización ni almacenamiento paralelo.

## Matriz previa a los cambios

| Área | Existente | Mejorable | Pendiente o por validar |
| --- | --- | --- | --- |
| Inicio | Continuar, series, añadidos, descubrir, volver a escuchar, autores, estado vacío y escaneo | Destacado con capítulo y tiempo, acceso a pendientes y colecciones | Historial reciente combinado y pruebas con grandes bibliotecas |
| Biblioteca | Cuadrícula virtualizada, vista con detalles, búsqueda, filtros de idioma, género y progreso, título, autor, alta y duración, listas y colecciones | Atajos por estado, buscar por variantes del narrador y saga | Lista general compacta, favoritos personales dedicados y orden por porcentaje |
| Ficha | Autor y saga enlazados, sinopsis, narrador, datos editoriales, duración, progreso, capítulos, marcadores, edición y descargas con permisos | Jerarquía táctil y llamada a continuar | Validar libros sin portada, varias ediciones y fechas parciales |
| Reproducción | Mini y completa, velocidad, capítulos, pistas de progreso, cola, temporizador, marcadores y reanudación | Saltos configurables, por defecto 10/10 s en usePlayerSettings. Evaluar 15/30 respetando preferencias | Retroceso web opcional tras inactividad y ensayo real en segundo plano |
| Entrada | MP3, M4B, M4A, AAC, FLAC, OGG, OGA y Opus en utils/globals.js. Watcher, cron y escaneo manual | Diagnóstico de pistas truncadas y conflictos | Duplicados por contenido y subida reanudable |
| Metadatos | Proveedores múltiples, búsqueda y comparación manual de campos | Español, edición, procedencia, protección de correcciones | Garantía por campo, política de cuotas y caché por proveedor |
| Móvil | Web responsive, manifiesto, Media Session y cliente nativo con descarga | Navegación inferior, carga y tacto | Android físico, instalación, Bluetooth, Android Auto y APK propio |
| Complementos | Estadísticas, sesiones, marcadores, autores, narradores y series | Recomendaciones de la biblioteca y exportación de progreso | Objetivos, colecciones inteligentes y almacenamiento remoto |
| Operación | Docker, copias, logs y autenticación | Imagen versionada, proxy TLS, restauración probada | Medir RAM, transcodificación y concurrencia en el VPS |

## Ingesta y datos externos

LibraryScanner, BookScanner, AudioFileScanner y MediaProbeData agrupan por carpeta, infieren disco y número con nombre o etiquetas, leen capítulos y arte incrustado y marcan incidencias. Un archivo admitido no garantiza decodificación directa por el navegador. Ensayar discos duplicados, orden 1/2/10, pistas corruptas y reescaneo antes de cambiar heurísticas. POST /api/upload usa multipart, requireUploadPermission y MiscController.handleUpload. uploadPath y los permisos limitan destinos y sobrescritura. Probar primero el selector de archivos de Android y lotes pequeños por HTTPS. El acceso a directorios depende del navegador. No se encontró protocolo de reanudación por bloques. Si se necesita, evaluar sesiones temporales por usuario con cuota, caducidad, partes idempotentes, validación y movimiento atómico antes del escaneo. No ampliar límites del proxy sin medir memoria y disco.

BookFinder ya incluye Google Books, Open Library, Audible.es, iTunes y otros. Audnexus ayuda con ASIN y capítulos. Verificar catálogo y condiciones de Apple Books antes de añadir otro adaptador. Revisar ApiCacheManager y custom-metadata-provider-specification.yaml por proveedor. Scanner.quickMatch puede activar overrideCover y overrideDetails por scannerPreferMatchedMetadata. Conservar desactivadas las sustituciones automáticas al catalogar manualmente. Proponer comparación por idioma, título traducido/original, autor, narrador, ISBN/ASIN, año y duración, mostrando origen y diferencias por campo antes de aplicar. Limitar concurrencia, respetar Retry-After, caducar cachés y mantener datos actuales ante errores o baja confianza. Sin scraping ni IA obligatoria.

## PWA, Android y sincronización

El manifiesto standalone incluye iconos de 192 y 512. ServiceWorkerRegister solo se activa en producción. public/sw.js instala y toma control sin caché offline de aplicación, API o audio. HTTPS o localhost son necesarios. Media Session depende del navegador y Android puede suspender la pestaña. Una descarga web de archivo no da progreso offline integrado.

La app sigue en Nuxt 2 y Capacitor 7 con Kotlin y Swift. En Android revisar DownloadService, PlayerNotificationService, MediaSessionCallback, LocalMediaProgress, ApiHandler y MediaProgressSyncer. El temporizador de reproducción comprueba cada 15 s y reduce sincronización en red medida a intervalos de 60 s. PlayerListener ya contempla retroceso limitado por el inicio del capítulo. En web evaluar una opción apagada por defecto que respete búsqueda manual, cambio de dispositivo y posición confirmada antes de reproducir.

POST /api/session/:id/sync y /api/session/local o local-all son contratos compartidos. PlaybackSessionManager.syncLocalSession evita reemplazar un progreso más reciente comparando updatedAt. Un reloj desajustado, dos dispositivos concurrentes o un retroceso intencional requieren pruebas. Ensayar descargar, modo avión, pausa, reinicio, escucha en otro equipo, reconexión y borrado exclusivamente local. Mantener la app oficial en esta fase.

## Comprobaciones de referencia

Sobre las revisiones anteriores, antes de editar el fork, se utilizó Linux x64, Node 24.22.3 y npm 11.19.1.

| Ejecución | Resultado |
| --- | --- |
| npm ci, npm run lint y npm test (incluye build:server) con nunicode 1.2 como en CI | Correctos, 501 pruebas Mocha. El primer intento aislado dio EPERM en sockets locales. Se repitió con conexión local permitida. |
| pnpm install --frozen-lockfile, lint, typecheck, build y assemble-runtime | Correctos al permitir los procesos locales de Next. El primer Turbopack aislado quedó bloqueado. |
| pnpm exec cypress run --component --browser /usr/bin/chromium | 923 de 923 en 59 especificaciones. Cypress 16.5.0, Chromium 156 y Xvfb temporal. |
| Instancia local de producción, prefijo /audiobookshelf, sesión autenticada, WebSocket, API y escaneo real | Diez M4B sintéticos, seis capítulos por archivo y portadas externas en biblioteca aislada. El descargador de binarios dio EPROTO. Se indicaron FFmpeg y FFprobe 7.1.5 del sistema y la extensión nunicode con SKIP_BINARIES_CHECK=1 en esta instancia. |
| Instalabilidad | Service worker activo. La primera consulta CDP informó in-incognito. No se instaló en Android. |

No se ejecutaron los artefactos distribuidos por CI para Windows, Debian ni el empaquetado con pkg. Las pruebas de navegador cubren una sesión de laboratorio, no sustituyen ensayos con hardware Android.
