# Desarrollo de AudioShelf

- Leer docs/PROJECT.md, docs/AUDIT.md y docs/UPSTREAM.md antes de cambiar contratos. Actualizar diseño, despliegue y hoja de ruta al cambiar su comportamiento.
- Trabajar en ramas del fork, con commits de alcance único y PR revisable a master del fork. No publicar ni fusionar en upstream. Conservar GPL-3.0, autoría y avisos. Identificar las modificaciones y proporcionar el código fuente correspondiente si se distribuyen binarios.
- El servidor 3.x carga un cliente Next externo. Mantener el código propio en audioshelf y comprobar la versión del cliente antes de adaptar puntos de integración. Nunca editar bundles .next ni versionar el cliente generado.
- Reutilizar contextos, acciones, permisos, traducciones, rutas con prefijo y controles de reproducción oficiales. Evitar duplicar autenticación, escáner, progreso, sincronización u offline. Justificar cualquier cambio de contrato con pruebas de compatibilidad móvil.
- Probar npm run lint y npm test con Node 24 y nunicode. Para web ejecutar lint, typecheck, Cypress y build del cliente preparado. Revisar móvil, escritorio, teclado, tema claro, biblioteca vacía, portadas ausentes y reproducción al navegar.
- Datos de prueba solo en instancias locales aisladas. Nunca subir secretos, tokens, bases de datos, portadas personales, ficheros de audio o logs privados. No exponer ni desplegar producción sin autorización explícita.
