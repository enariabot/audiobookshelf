# Preparar una revisión privada

Usar un clon limpio de la rama del fork. Se necesitan Git, Node 24, npm, pnpm 12.11.2 y acceso HTTPS a los repositorios y registros configurados. Ejecutar desde la raíz. La compilación de Next consume más memoria que servir el cliente ya ensamblado. Para un VPS pequeño, construir en otra máquina de la misma arquitectura.

## Cliente y pruebas

```sh
sh audioshelf/prepare.sh
(
  cd dist/web
  pnpm install --frozen-lockfile
  pnpm run check
  pnpm exec cypress run --component --browser chrome
  pnpm run build
  pnpm run assemble-runtime
)
```

En Linux sin pantalla, instalar las dependencias de Cypress y Xvfb o usar un display de pruebas. Para Chromium sustituir chrome por la ruta del ejecutable. En una máquina dedicada solo a ensamblar se puede usar CYPRESS_INSTALL_BINARY=0 al instalar y omitir la ejecución de Cypress si ya se verificó la misma fuente. El script rechaza un destino existente. Usar otro clon para la siguiente versión o indicar una nueva ruta y ajustar el contexto localweb. No ejecutar el runtime destinado al empaquetado antes de construir la imagen, ya que el arranque adapta el prefijo dentro de .next.

Para probar el servidor desde fuentes, usar FFmpeg y FFprobe compatibles y configurar NUSQLITE3_PATH con la biblioteca nunicode 1.2 de la arquitectura local (véase .github/workflows/unit-tests.yml).

```sh
npm ci
npm run lint
npm test
HOST=127.0.0.1 PORT=3333 REACT_CLIENT_PATH="$PWD/dist/web/dist/client-react" npm start
```

El servidor fuera de Docker busca FFmpeg 5.1. Si se usan versiones locales comprobadas explícitamente, definir FFMPEG_PATH, FFPROBE_PATH, NUSQLITE3_PATH y SKIP_BINARIES_CHECK=1. Abrir http://127.0.0.1:3333/audiobookshelf y configurar un root con contraseña fuerte. Usar datos separados de producción y un usuario de escucha sin administración.

## Docker Compose

Requiere BuildKit y Compose 2.17 o superior con contextos adicionales. El Dockerfile por defecto mantiene el cliente oficial. Elegir explícitamente compose.audioshelf.yaml para la personalización. El directorio absoluto de datos debe estar fuera del clon, con permisos restringidos al operador y al proceso del contenedor. Crear config, metadata y books dentro del directorio. Ejemplo para una instalación de prueba local autorizada:

```sh
export AUDIOSHELF_DATA="$HOME/audioshelf-review"
export AUDIOSHELF_TAG="$(git rev-parse --short HEAD)"
mkdir -p "$AUDIOSHELF_DATA/config" "$AUDIOSHELF_DATA/metadata" "$AUDIOSHELF_DATA/books"
docker compose -f compose.audioshelf.yaml config --quiet
docker compose -f compose.audioshelf.yaml build
docker compose -f compose.audioshelf.yaml up -d --no-build
curl -fsS http://127.0.0.1:13378/audiobookshelf/healthcheck
docker compose -f compose.audioshelf.yaml logs --tail 100
```

AUDIOSHELF_PORT cambia el puerto local y TZ la zona horaria. El contenedor escucha en 80. Para trasladar la imagen sin registro usar docker save y docker load con un canal privado y mantener la misma etiqueta. El VPS solo necesita el archivo Compose, la imagen cargada y las rutas de datos al arrancar con --no-build. La biblioteca /audiobooks está montada en lectura. Para subir, editar archivos o guardar metadatos junto al audio, habilitar escritura únicamente en una carpeta destinada a ese uso y limitar permisos de usuario. SQLite debe estar en almacenamiento local.

## Red y operación

Primera inicialización por localhost o túnel privado antes de abrir acceso. Mantener el puerto ligado a 127.0.0.1. Para acceso remoto autorizado, usar un proxy con certificado HTTPS válido, reenviar el prefijo /audiobookshelf sin recortarlo, Host, X-Forwarded-Proto, X-Forwarded-For saneado y Upgrade/Connection para Socket.IO. Admitir rangos HTTP, evitar cachés compartidas en rutas autenticadas y limitar tamaño y tiempo de subida. Verificar login, renovación, búsqueda, portadas, reproducción directa y transcodificación. No registrar tokens ni cadenas de consulta. No desactivar autenticación o validación TLS.

1. Antes de actualizar registrar etiqueta, digest, variables y permisos. Parar Compose, copiar config y metadata completos, incluidos SQLite y posibles archivos auxiliares, y respaldar books por separado. Cifrar y guardar fuera del VPS. Las copias internas no sustituyen el audio ni una copia coherente del sistema.
2. Restaurar primero en directorios vacíos y puerto aislado, con la imagen que generó la copia. Comprobar propietarios, healthcheck, usuarios, recuento, marcadores, progreso y una reproducción. Verificar espacio libre y cuotas de logs.
3. Probar la imagen nueva sobre copias. Para volver atrás detener la imagen nueva, apartar los directorios migrados, restaurar la instantánea previa y arrancar la etiqueta anterior sin recompilar. No mezclar versiones de base. Una restauración pierde actividad posterior a la instantánea.
