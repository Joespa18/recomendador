# Modelo de datos inicial

## Entidades

### Work
- id: identificador interno estable (UUID).
- domain: literatura, audiovisual, series, anime, music, etc.
- work_type: tipo dentro del dominio.
- title y original_title.
- description y fecha parcial/completa cuando existan.
- creators: personas/entidades con rol (autor, director, artista, estudio).
- genres, themes, languages, country.
- domain_data: atributos específicos validados por el módulo.
- provider_mappings: identificadores externos.

### UserWork
- id, user_id, work_id.
- status: estado normalizado y extensible.
- rating: decimal nullable; escala documentada.
- notes, private_notes.
- started_at, completed_at, abandoned_at.
- progress: unidad y valor (páginas, episodios, minutos, porcentaje, pistas).
- priority, created_at, updated_at.

### Interaction
- id, user_id, work_id, event_type, occurred_at, context, metadata.
- Eventos: added_to_library, added_to_queue, started, progress_updated, completed, abandoned, dismissed, rated, status_changed.

### PreferenceProfile
- user_id, scope (global/domain/context), domain nullable, features, updated_at.
- Distinguir preferencias declaradas e inferidas; las inferidas deben poder recalcularse desde interacciones.

## Reglas
- Separar catálogo de actividad personal.
- No sobrescribir historial al cambiar estado: registrar interacción.
- No inferir que abandono implica disgusto.
- Ausencia de puntuación no equivale a nota cero.
- Mantener precisión decimal de las puntuaciones.
- Conservar campos originales durante migración y documentar transformaciones.

## Mapeo de exportación legacy
La exportación usa claves compactas: k (tipo heredado: p película, l libro), t (título mostrado), o (título original o autor según tipo), f (formato), e (estado), n (puntuación), m (nota), c (comentario), id (ID legacy), g (etiquetas abreviadas), p (prioridad), ot (campo adicional).

No asumir que o significa lo mismo para todos los tipos. Preservar el registro bruto y resolver significado por dominio/tipo.
