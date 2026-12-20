# Arquitectura — decisiones iniciales

## Objetivo
Mantener un núcleo independiente del tipo de contenido. Añadir música, series o anime debe requerir principalmente registrar un nuevo tipo de medio, sus atributos específicos y su adaptador de catálogo, no reescribir biblioteca, cola o recomendador.

## Capas propuestas
1. Presentación: pantallas y componentes de interfaz. No contiene reglas de negocio ni acceso directo al almacenamiento.
2. Aplicación: casos de uso como agregar obra, cambiar estado, puntuar, ordenar cola y solicitar recomendaciones.
3. Dominio: entidades y reglas compartidas: obra, tipo de medio, interacción, lista/cola, perfil y recomendación.
4. Repositorios: contratos para guardar y consultar obras, interacciones y preferencias.
5. Adaptadores de catálogo: conectores externos como TMDB u Open Library. Cada adaptador transforma datos externos al modelo interno.
6. Persistencia: IndexedDB en la primera etapa. Una implementación futura podrá usar API + PostgreSQL sin cambiar las reglas del dominio.

## Modelo extensible por composición
No se debe crear un módulo independiente para cada categoría. El núcleo utiliza una entidad común de obra con:
- identificador interno estable;
- tipo de medio (media_type);
- título y títulos alternativos;
- metadatos comunes;
- atributos específicos del medio en una estructura complementaria validada;
- identificadores externos por proveedor.

Los atributos específicos no deben forzarse en campos comunes. Por ejemplo, duración de una película, duración de una canción, número de páginas y temporadas son atributos distintos.

## Clasificación frente a tipo de medio
Mantener separados:
- Tipo de medio: libro, película, serie, álbum, canción, podcast, videojuego.
- Formato o presentación: largometraje, documental, novela, ensayo, anime, manga, novela gráfica, etc.
- Géneros y temas: drama, ciencia ficción, existencialismo, historia, jazz, etc.

Así, anime puede describir una forma de animación o categoría editorial sin obligar a duplicar películas o series en un dominio separado. Si la experiencia de usuario necesita una pestaña Anime, se puede ofrecer como vista o filtro transversal.

## Recomendador
El recomendador recibe señales normalizadas de interacción y características de la obra. Debe poder operar dentro de un dominio, entre dominios cuando existan señales suficientes, con un perfil global y con perfiles específicos por dominio.

Las preferencias entre dominios son hipótesis con pesos ajustables, no equivalencias automáticas. Una afinidad por filosofía en libros no implica necesariamente afinidad por cualquier película filosófica.

## Persistencia y migraciones
- IndexedDB será la persistencia local inicial.
- Definir versión del esquema y migraciones explícitas.
- Exportar e importar datos en un formato documentado.
- No guardar secretos de API en el cliente si el proveedor exige credenciales privadas.
- La futura sincronización multiusuario requerirá backend, autenticación y aislamiento de datos por usuario.

## Decisión
Se adopta una arquitectura modular y extensible, pero sin microservicios ni backend prematuro. Primero se valida la experiencia personal y el modelo de dominio.