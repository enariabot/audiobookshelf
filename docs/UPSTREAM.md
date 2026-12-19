# Mantenimiento del fork

El origen de escritura es enariabot/audiobookshelf. El remoto upstream es local a cada clon. En un clon nuevo añadirlo una vez y revisar la divergencia antes de integrar.

```sh
git remote add upstream https://github.com/advplyr/audiobookshelf.git
git fetch --tags upstream
git fetch origin
git log --left-right --oneline origin/master...upstream/master
git switch -c sync/audiobookshelf-v3 origin/master
git merge --no-ff upstream/master
```

Preferir un tag estable revisado en lugar de la punta si hay migraciones sin validar. Resolver y probar en la rama sync, abrir PR en **enariabot/audiobookshelf** y mantener master protegido. No forzar ni subir a upstream.

## Dos revisiones independientes

- Servidor base 30507bb3. React v1.0.0, commit eaefecf42530e93e1d604143c55d40b260f41847 de audiobookshelf/audiobookshelf-client-react. Conservar ambas licencias y referencias. El runtime oficial sigue disponible con npm run fetch-client. El empaquetado de Windows y Debian sigue usando la interfaz oficial.
- audioshelf/prepare.sh comprueba etiqueta y commit, aplica client.patch y copia fuentes y pruebas a un destino nuevo. El parche conecta las rutas existentes, cambia el orden de bloques de ficha, incorpora traducciones y carga CSS. El motor y el API permanecen en upstream. El único cambio de Dockerfile permite elegir un cliente ya ensamblado. Compose selecciona ese contexto.
- Para cambiar componentes editar audioshelf/src o audioshelf/tests y copiar al clon de trabajo preparado. Para cambiar puntos de integración editar los archivos versionados del cliente preparado. Regenerar desde la raíz con `git -C dist/web diff -U2 -- src | sed 's/^ $//' > audioshelf/client.patch`. No incluir archivos generados ni añadir los directorios copiados al índice del cliente.
- Al cambiar clientReactRelease comprobar el commit publicado, revisar contratos de MediaContext, traducciones, rutas, selectores y App Router. Adaptar el pin y el parche juntos. Repetir preparación en ruta limpia, pruebas, compilación y reproducción autenticada con dos usuarios antes de actualizar la imagen.
- Mantener la licencia GPL-3.0 y avisos originales. Al redistribuir, acompañar la versión modificada con avisos de cambios y fechas, licencia y fuentes correspondientes de servidor y cliente, incluidas instrucciones de compilación. No enviar contribuciones generadas automáticamente al proyecto original. Seguir las normas de cada proyecto si se prepara una contribución humana separada.
