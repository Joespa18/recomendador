# Plan de versiones

Este documento conserva las decisiones de producto y el orden de implementación para que el proyecto pueda retomarse sin perder contexto. El roadmap contiene las tareas; aquí se explica el propósito y las dependencias de cada entrega.

## Punto de partida: v0.4

La v0.4 está publicada en GitHub Pages. Usa una aplicación estática, JavaScript acoplado y `localStorage`. El modelo de registro todavía utiliza dos claves heredadas: `p` para películas y `l` para libros. La auditoría del código encontró funciones y listeners duplicados, por lo que conviene limpiar y encapsular antes de sumar más lógica.

**Restricción crítica:** una actualización debe leer y conservar la biblioteca existente del navegador. No se debe borrar `localStorage`, cambiar la clave de almacenamiento ni volver a cargar el catálogo inicial encima de los datos del usuario. Antes de cualquier migración se debe ofrecer exportación y validar un respaldo.

## v0.5 — Mejoras de uso y metadatos

**v0.5.2 fue el punto de partida; v0.5.3 está en preparación.** Se implementaron los cambios de interfaz, el interés explícito y la búsqueda de libros. TMDB está preparado mediante Worker, pero aún no está habilitado hasta desplegarlo y configurar su URL. Las pruebas manuales de regresión siguen pendientes.

### Estados y próximo elemento
- Películas: estados relevantes `pendiente`, `visto`, `incompleta`, `abandonado` y `descartado`. No se usa «en curso» como estado de película.
- La sección de películas se titula **«Mi próxima película»** y muestra el título que ocupa el puesto número uno en la cola de películas.
- La sección de libros se titula **«Mi próxima lectura»** y muestra el título que ocupa el puesto número uno en la cola de lectura.
- Tanto el elemento destacado como cada elemento de la cola completa muestran un porcentaje de afinidad estimado con el mismo criterio usado en las sugerencias. Si faltan géneros/temas, se indica que no hay datos suficientes.
- La afinidad es una señal orientativa, no una probabilidad de satisfacción.
- Libros mantienen `pendiente`, `en curso`, `leído`, `abandonado` y `descartado`, además de su cola.
- La sección de libros se titula **«Mi próxima lectura»** y muestra el libro con prioridad número uno de la cola de lectura.
- No confundir el siguiente elemento con la cola completa. La prioridad 1 determina qué título se destaca; la gestión/reordenamiento de la cola puede permanecer disponible en su sección correspondiente.
- Si no hay elemento en prioridad 1, mostrar un estado vacío útil y una acción para agregar uno.
- Los datos antiguos se migran de forma conservadora y auditable.

### Registro, descubrimiento e interés personal (v0.5.3)
- El botón para agregar una obra aparece al inicio de Biblioteca y también en Descubrir.
- El formulario permite buscar libros mientras se escribe mediante Open Library. Los resultados son seleccionables y se conservan los datos manuales existentes.
- La búsqueda de películas usa TMDB a través de un Cloudflare Worker. El código del Worker está en `workers/tmdb-proxy.js`; para habilitarla hay que desplegarlo, guardar el token como secreto `TMDB_READ_TOKEN` y configurar su URL en `MOVIE_SEARCH_PROXY` dentro de `app.js`.
- En la cola se puede marcar «Me interesa». Esta señal es distinta de una valoración: expresa intención de consumo, no satisfacción.
- La marca de interés añade 10 puntos porcentuales a la estimación de esa obra, sin modificar el perfil histórico de géneros. Si la obra no tiene géneros/temas, el porcentaje sigue siendo «—».
- En la cola y el próximo elemento se muestra solo el porcentaje, sin la palabra «Afinidad».

### Formulario y fechas
- La nota admite coma o punto decimal y se normaliza a número. **Implementado:** el campo acepta ambos separadores y valida el rango de 0 a 10.
- Fechas visibles en formato chileno `dd-mm-aaaa`; la representación interna debe ser ISO `aaaa-mm-dd`. **Implementado:** entrada de texto con validación estricta y conversión a ISO.
- Semana iniciada en lunes. El formulario usa entrada directa de fecha, por lo que no depende del calendario nativo del navegador.
- Casilla para copiar la fecha de inicio como fecha de término; si se desmarca, las fechas vuelven a ser independientes. **Implementado.**
- Validación de fechas y notas sin perder valores ya guardados. **Implementado en código; pendiente prueba manual en navegador y móvil.**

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
4. Películas no aparecen como «viendo ahora» ni se quedan en estado «en curso»; los registros heredados en ese estado pasan a «incompleta» sin perder sus fechas ni otros campos.
4a. La cola completa y el próximo elemento muestran el porcentaje de afinidad.
5. Libros pueden permanecer «en curso».
6. «Mi próxima película» y «Mi próxima lectura» muestran el elemento de prioridad 1, no una lista genérica.
7. La búsqueda de metadatos es opcional y nunca bloquea el guardado manual.
8. Una API caída, lenta o sin coincidencias no rompe el formulario.
9. La app funciona sin claves privadas en el navegador.
10. La versión PWA actualiza sus recursos sin dejar una caché antigua activa.

## v0.6 — Modularización, persistencia y preparación multiusuario

Separar el código en módulos pequeños con responsabilidades claras: core, dominios, integraciones, recomendación, infraestructura y UI. Introducir un repositorio de persistencia y migrar de `localStorage` a IndexedDB con migración idempotente. El formato JSON versionado seguirá siendo el mecanismo de respaldo e intercambio.

Aunque inicialmente la aplicación siga siendo de un solo usuario y local, las entidades personales deben quedar asociadas a un `user_id` lógico. La biblioteca, puntuaciones, cola, historial y preferencias pertenecen a un usuario, no a la obra del catálogo. Así evitamos una migración estructural difícil cuando se habiliten sesiones.

## v0.7 — Dominios de primera clase y onboarding

Evolucionar del modelo heredado `p/l` a una taxonomía donde `domain`, `work_type`, `format`, géneros, temas y atributos sean dimensiones distintas. Anime será un dominio independiente, aunque pueda incluir películas y series. No reclasificar registros ambiguos sin confirmación.

Diseñar el onboarding para que un nuevo usuario pueda comenzar sin recibir la biblioteca personal del creador ni registros precargados como si fueran suyos. El catálogo de obras puede ser compartido; la biblioteca y las preferencias siempre son privadas por usuario.

El onboarding debe ofrecer dos caminos complementarios, no excluyentes:
1. **Preguntas breves de preferencias:** géneros, temas, estilos, idiomas, países, duración/formato y disposición a explorar. Las preguntas deben ser opcionales y no demasiado largas.
2. **Semillas basadas en consumo real:** agregar algunas de sus últimas películas/libros/series/anime, indicar cuáles le gustaron y, si quiere, puntuarlas. No es obligatorio recordar exactamente las tres últimas; sugerir un pequeño conjunto inicial y permitir agregar más o menos.

Con estas respuestas se construye un perfil inicial provisional. El sistema debe mostrar que es una primera aproximación, permitir corregirlo y aprender de las interacciones posteriores. No asumir que una obra consumida necesariamente gustó ni que una sola preferencia define todo el perfil.

## v0.8 — Recomendaciones

Separar candidatos, señales, scoring, diversificación y explicación. Mantener perfiles globales y por dominio; no transferir automáticamente preferencias entre dominios sin evidencia. Distinguir «no me interesa», «no me gustó» y «no lo he consumido». Combinar respuestas declaradas, obras consumidas y feedback posterior, dando más peso a señales explícitas y recientes cuando corresponda.

## v0.9 — Nuevos dominios

Evaluar música, videojuegos y podcasts. Cada nuevo dominio debe implementar contratos comunes y sus validadores/atributos propios. Añadir caché, trazabilidad de metadatos y resolución de duplicados.

## v1.0 — Sesiones y sincronización

Cuando el producto esté preparado para otros usuarios, añadir backend, autenticación, almacenamiento por usuario y sincronización. Cada cuenta debe iniciar con su propio espacio vacío (sin la biblioteca personal del creador), completar o saltar onboarding y construir su propio perfil. El catálogo de metadatos puede ser compartido y reutilizable, pero nunca las valoraciones, notas, colas, historiales o perfiles personales.

No anticipar microservicios ni complejidad operativa en una aplicación personal local.

## Decisiones de seguridad y operación
- No subir bibliotecas personales, respaldos JSON ni tokens al repositorio público.
- No poner secretos de APIs en JavaScript, HTML, configuración pública ni commits.
- Las APIs son opcionales y sus datos deben mostrar proveedor/procedencia.
- Los datos personales y perfiles de preferencias deben estar aislados por usuario.
- Antes de cada release: respaldo, pruebas de migración, revisión de consola, validación móvil/escritorio y actualización de caché PWA.
