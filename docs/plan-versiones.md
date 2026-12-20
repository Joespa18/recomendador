# Plan de versiones

Este documento conserva las decisiones de producto y el orden de implementación para que el proyecto pueda retomarse sin perder contexto. El roadmap contiene las tareas; aquí se explica el propósito y las dependencias de cada entrega.

## Punto de partida: v0.4

La v0.4 está publicada en GitHub Pages. Usa una aplicación estática, JavaScript acoplado y `localStorage`. El modelo de registro todavía utiliza dos claves heredadas: `p` para películas y `l` para libros. La auditoría del código encontró funciones y listeners duplicados, por lo que conviene limpiar y encapsular antes de sumar más lógica.

**Restricción crítica:** una actualización debe leer y conservar la biblioteca existente del navegador. No se debe borrar `localStorage`, cambiar la clave de almacenamiento ni volver a cargar el catálogo inicial encima de los datos del usuario. Antes de cualquier migración se debe ofrecer exportación y validar un respaldo.

## v0.5 — Mejoras de uso y metadatos

### Estados y colas
- Películas: estados relevantes `pendiente`, `visto`, `incompleta`, `abandonado` y `descartado`. No se usa «en curso» como estado de película.
- La cola de películas se presenta como «Mi próxima película»; seleccionar una película de la cola la marca como vista (con opción de corregir/editar), no como una actividad que queda abierta.
- Libros mantienen `pendiente`, `en curso`, `leído`, `abandonado` y `descartado`, además de la cola de lectura.
- Los datos antiguos se migran de forma conservadora y auditable.

### Formulario y fechas
- La nota admite coma o punto decimal y se normaliza a número.
- Fechas visibles en formato chileno `dd-mm-aaaa`; la representación interna debe ser ISO `aaaa-mm-dd`.
- Semana iniciada en lunes.
- Casilla para copiar la fecha de inicio como fecha de término; si se desmarca, las fechas vuelven a ser independientes.
- Validación de fechas y notas sin perder valores ya guardados.

### Búsqueda de metadatos
Los proveedores se implementan detrás de un contrato común para que la UI no dependa de un proveedor concreto:
- **TMDB:** películas/documentales. La API exige autenticación de aplicación. El token de lectura es una credencial y no se debe publicar en el código cliente. Se necesita un proxy/backend con secreto protegido para habilitarlo en el sitio público.
- **Open Library:** búsqueda de libros; se puede consultar desde el cliente para el MVP, con control de errores y limitación de frecuencia.
- **AniList:** búsqueda pública de anime mediante GraphQL; no requiere autenticación para consultar metadatos públicos.

La búsqueda muestra coincidencias y el usuario elige cuál aplicar. Se deben preservar campos editados manualmente y permitir entrada manual cuando no haya coincidencias. Se guardan identificadores externos y procedencia, no se reemplaza el ID interno.

### Criterios de aceptación
1. Un respaldo de la biblioteca se puede exportar antes de actualizar.
2. Los registros existentes, IDs, puntuaciones, comentarios y fechas sobreviven a la actualización.
3. La nota `8,5` y `8.5` se guardan como el mismo valor numérico.
4. Películas no aparecen como «viendo ahora» ni se quedan en estado «en curso».
5. Libros pueden permanecer «en curso».
6. La búsqueda de metadatos es opcional y nunca bloquea el guardado manual.
7. Una API caída, lenta o sin coincidencias no rompe el formulario.
8. La app funciona sin claves privadas en el navegador.
9. La versión PWA actualiza sus recursos sin dejar una caché antigua activa.

## v0.6 — Modularización y persistencia

Separar el código en módulos pequeños con responsabilidades claras: core, dominios, integraciones, recomendación, infraestructura y UI. Introducir un repositorio de persistencia y migrar de `localStorage` a IndexedDB con migración idempotente. El formato JSON versionado seguirá siendo el mecanismo de respaldo e intercambio.

## v0.7 — Dominios de primera clase

Evolucionar del modelo heredado `p/l` a una taxonomía donde `domain`, `work_type`, `format`, géneros, temas y atributos sean dimensiones distintas. Anime será un dominio independiente, aunque pueda incluir películas y series. No reclasificar registros ambiguos sin confirmación.

## v0.8 — Recomendaciones

Separar candidatos, señales, scoring, diversificación y explicación. Mantener perfiles globales y por dominio; no transferir automáticamente preferencias entre dominios sin evidencia. Distinguir «no me interesa», «no me gustó» y «no lo he consumido».

## v0.9 — Nuevos dominios

Evaluar música, videojuegos y podcasts. Cada nuevo dominio debe implementar contratos comunes y sus validadores/atributos propios. Añadir caché, trazabilidad de metadatos y resolución de duplicados.

## v1.0 — Sincronización

Solo cuando exista una necesidad real de usar varios dispositivos o perfiles, añadir backend, autenticación, PostgreSQL y sincronización. No anticipar microservicios ni complejidad operativa en una aplicación personal local.

## Decisiones de seguridad y operación
- No subir bibliotecas personales, respaldos JSON ni tokens al repositorio público.
- No poner secretos de APIs en JavaScript, HTML, configuración pública ni commits.
- Las APIs son opcionales y sus datos deben mostrar proveedor/procedencia.
- Antes de cada release: respaldo, pruebas de migración, revisión de consola, validación móvil/escritorio y actualización de caché PWA.
