# Arquitectura objetivo

## Enfoque
Monolito modular al inicio, con límites claros entre núcleo, dominios, adaptadores externos e infraestructura. Evitar microservicios prematuros.

## Capas
1. Core: entidades comunes, perfiles, biblioteca, interacciones, estados, cola, preferencias y contratos de recomendación.
2. Domains: módulos independientes por dominio; validan atributos específicos y aportan características al recomendador.
3. Recommendation: generación de candidatos, puntuación, diversificación, exclusiones y explicación.
4. Integrations: adaptadores de proveedores externos (TMDB, Open Library, AniList, MusicBrainz, etc.). Ningún proveedor define el modelo interno.
5. Infrastructure: persistencia, importación/exportación, autenticación futura y sincronización futura.
6. UI: presentación desacoplada de las reglas de negocio.

## Modelo extensible
Work representa la obra de catálogo con domain obligatorio y work_type específico. WorkMetadata contiene atributos comunes y domain_data validado por el módulo. UserWork representa la relación usuario-obra (estado, puntuación, notas, fechas y progreso). Interaction registra eventos fechados. PreferenceProfile almacena preferencias globales, por dominio y contextuales. ProviderMapping conserva IDs externos sin usarlos como identidad primaria.

## Taxonomía
Separar domain, work_type, format/subtype, genre, themes y attributes. Anime es un dominio de primera clase: una obra anime tiene domain=anime, aunque work_type sea film o series.

## Recomendación
Pipeline: elegibilidad/exclusiones → candidatos dentro del dominio y, cuando corresponda, entre dominios → señales explícitas e implícitas → puntuación → diversificación → explicación. Preferencias cruzadas solo se ponderan cuando hay evidencia individual.

## Persistencia y evolución
- MVP local: IndexedDB detrás de una interfaz de repositorio.
- Exportación JSON versionada y migraciones idempotentes.
- Backend y base de datos multiusuario (p.ej. PostgreSQL) cuando se requiera sincronización/autenticación.
- Cada registro personal asociado a user_id desde el modelo lógico, aunque el MVP local tenga un único perfil.

## Seguridad
No almacenar secretos de APIs en el cliente. Las claves privadas requieren backend/proxy. No incluir exportaciones personales en repositorios públicos.
