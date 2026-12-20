# Modelo de datos conceptual

Este documento describe el modelo objetivo. No representa todavía una implementación física definitiva.

## 1. Obra (Work)
Representa una entidad del catálogo independiente de quién la consume.

Campos comunes sugeridos:
- id: identificador interno estable.
- media_type: tipo de medio controlado por catálogo (book, movie, series, album, track, podcast, videogame...).
- title: título preferido.
- original_title: título original, opcional.
- alternate_titles: lista de títulos alternativos y sus idiomas.
- description: descripción breve, opcional.
- release_date o publication_date: fecha pertinente, opcional.
- creators: personas y su rol (autor, director, compositor, intérprete, etc.).
- genres: géneros normalizados.
- themes: temas o conceptos.
- formats: formatos o clasificaciones como documental, novela, anime, manga, etc.
- attributes: atributos específicos validados según media_type.
- external_ids: identificadores de TMDB, Open Library u otros proveedores.

## 2. Interacción del usuario (UserInteraction)
Representa la relación de un usuario con una obra:
- id.
- user_id (en modo local puede ser un identificador local; necesario para futura sincronización).
- work_id.
- status: planned, in_progress, completed, abandoned, incomplete.
- rating: número opcional, conservando decimales.
- started_at, completed_at, updated_at.
- notes.
- abandonment_reason o interaction_context, opcionales.
- source: manual, importación o integración.

No asumir que todos los medios usan exactamente los mismos estados. El núcleo tendrá estados comunes y cada dominio podrá definir etiquetas de interfaz o reglas específicas cuando sea necesario.

## 3. Eventos de interacción (InteractionEvent)
Para que el recomendador aprenda la evolución, registrar eventos relevantes:
- agregado a biblioteca o cola;
- inicio de consumo;
- cambio de estado;
- puntuación asignada o modificada;
- obra descartada;
- obra abandonada y motivo;
- reordenamiento o priorización.

Los eventos deben tener fecha y no sustituir el estado actual. En una primera versión puede mantenerse un historial acotado y exportable.

## 4. Perfil de preferencias (PreferenceProfile)
- user_id.
- scope: global o un media_type específico.
- feature_weights: pesos derivados de interacciones y características.
- updated_at.
- model_version.

## 5. Recomendación (Recommendation)
- work_id.
- user_id.
- score y componentes del puntaje.
- reason_codes: razones legibles que explican la sugerencia.
- profile_scope.
- generated_at.
- model_version.

## Reglas importantes
- Una obra puede pertenecer a un solo tipo de medio principal, pero tener múltiples formatos, géneros y temas.
- Una serie y sus temporadas/episodios pueden modelarse como entidades relacionadas cuando se implemente ese dominio.
- Un álbum y sus canciones deben poder relacionarse sin confundir sus puntuaciones.
- El mismo contenido puede tener varios identificadores externos.
- No inferir que un campo vacío significa que al usuario no le gusta esa característica.
- Los datos importados deben conservar referencia a su valor original cuando sea necesario para auditoría.