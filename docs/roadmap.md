# Roadmap

Última actualización: 20-12-2026

## Estado actual
- **v0.4 publicada** en GitHub Pages.
- La aplicación conserva el modelo heredado `p` (películas) y `l` (libros), con persistencia en `localStorage`.
- Los datos personales se guardan localmente en el navegador. No se deben reemplazar ni reinicializar durante las actualizaciones.
- La auditoría encontró implementaciones y listeners duplicados. La v0.5 debe corregir el acoplamiento de forma incremental, sin reescribir la aplicación de golpe.

## v0.5 — Experiencia de biblioteca y metadatos
**Objetivo:** mejorar el registro cotidiano y habilitar búsqueda asistida de metadatos, manteniendo compatibilidad con los datos existentes.

- [ ] Películas: eliminar el estado operativo «en curso». Mostrar «Mi próxima película» y destacar el elemento con prioridad número uno de la cola.
- [ ] Libros: mantener «En curso». Mostrar «Mi próxima lectura» y destacar el libro con prioridad número uno de la cola de lectura.
- [ ] La vista de próximo elemento debe mostrar el título prioritario, no una lista genérica. Si la cola está vacía, ofrecer una acción clara para agregar un título.
- [ ] Migración conservadora de películas antiguas que estén «en curso»; nunca descartar información ni cambiar registros ya vistos.
- [ ] Notas decimales: aceptar coma y punto (por ejemplo, 8,5 y 8.5), guardar un número normalizado.
- [ ] Fechas: presentación/localización chilena, lunes como primer día de semana y formato visible dd-mm-aaaa.
- [ ] Añadir opción «La fecha de término es la misma que la de inicio».
- [ ] Crear una interfaz común de búsqueda de metadatos con adaptadores independientes:
  - [ ] TMDB para películas y documentales.
  - [ ] Open Library para libros.
  - [ ] AniList para anime, como proveedor del dominio anime.
- [ ] Mostrar resultados seleccionables; no autocompletar silenciosamente ni sobrescribir datos personales existentes.
- [ ] Permitir continuar manualmente si no hay resultados o falla una API.
- [ ] Guardar proveedor e ID externo como referencia, sin convertirlos en ID interno.
- [ ] No exponer credenciales privadas en el frontend. TMDB requiere autenticación de aplicación; su token no se incluirá en el repositorio ni en el JavaScript público. La integración se habilitará mediante proxy/backend seguro o se mantendrá desactivada hasta disponer de él.
- [ ] Pruebas de regresión: biblioteca local existente, conteos, IDs, estados, notas, fechas, cola, importación y exportación.
- [ ] Actualizar versión de caché PWA y documentación.

**Criterio de salida:** la versión debe funcionar sin APIs, conservar todos los datos locales y ofrecer búsqueda de metadatos opcional. Ninguna API puede ser requisito para agregar o editar una obra.

## v0.6 — Núcleo modular y almacenamiento robusto
- [ ] Separar módulos de UI, dominio, servicios de metadatos, recomendación y persistencia.
- [ ] Definir entidades internas `Work`, `UserWork`, `Interaction` y `ProviderMapping`.
- [ ] Introducir repositorio de datos y migración idempotente desde `localStorage` a IndexedDB.
- [ ] Mantener exportación JSON versionada y restauración verificable.
- [ ] Añadir pruebas automatizadas para migraciones y reglas de estado.
- [ ] Preparar el modelo de datos para múltiples perfiles independientes, con `user_id` desde el inicio, aunque todavía no exista registro ni sincronización.

## v0.7 — Dominios independientes y perfil inicial
- [ ] Incorporar Anime como módulo/dominio propio, no como etiqueta de películas.
- [ ] Separar literatura, audiovisual, series y anime en la taxonomía.
- [ ] Definir tipos y atributos específicos por dominio.
- [ ] Revisar y clasificar registros ambiguos con confirmación del usuario.
- [ ] Diseñar onboarding opcional para nuevos usuarios: preguntas iniciales sobre gustos y/o incorporación de obras recientes que ya consumieron.
- [ ] Construir un perfil inicial provisional con esas señales; permitir saltar, editar y corregir las respuestas.
- [ ] Distinguir preferencias declaradas, señales derivadas de obras consumidas y preferencias inferidas por el recomendador.

## v0.8 — Recomendador mejorado
- [ ] Construir perfiles de preferencia globales y por dominio.
- [ ] Diferenciar señales explícitas e implícitas.
- [ ] Mejorar scoring, diversificación, exclusiones y explicaciones.
- [ ] Incorporar feedback sobre recomendaciones y medir su utilidad.
- [ ] Permitir que el perfil evolucione a partir de puntuaciones y actividad real, sin tratar las respuestas iniciales como gustos definitivos.

## v0.9 — Nuevos dominios y catálogo
- [ ] Evaluar Música (MusicBrainz u otro proveedor adecuado).
- [ ] Evaluar videojuegos y podcasts según prioridad.
- [ ] Añadir búsqueda y resolución de duplicados entre proveedores.
- [ ] Incorporar caché y límites de consultas de APIs.

## v1.0 — Sesiones, sincronización y multiusuario
- [ ] Registro/inicio de sesión y perfiles aislados por usuario.
- [ ] Cada usuario comienza con su propia biblioteca vacía; el catálogo compartido no debe confundirse con datos personales precargados.
- [ ] Onboarding para identificar gustos: cuestionario breve, selección de obras conocidas/consumidas y opción de agregar las últimas películas, libros u otras obras.
- [ ] Generar perfil inicial con confianza explícita y permitir que el usuario lo refine.
- [ ] Backend y base de datos multiusuario.
- [ ] Sincronización entre dispositivos y resolución de conflictos.
- [ ] Política de privacidad, seguridad, copias y recuperación.
- [ ] Mantener modo local como alternativa si es viable.

## Principios que no cambian
- Interfaz minimalista, oscura, textual y sin portadas.
- Anime es un dominio de primera clase.
- Monolito modular antes que microservicios.
- Los datos personales nunca se incluyen en el repositorio público ni se comparten entre usuarios.
- Cada usuario tiene su propia biblioteca, puntuaciones, cola, historial y perfil de preferencias.
- Las integraciones externas enriquecen los registros, pero no controlan el modelo interno.
- Cada versión debe tener respaldo, migración reversible cuando sea posible y pruebas de regresión.
