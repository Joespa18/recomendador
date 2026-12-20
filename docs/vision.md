# Visión del producto

Construir un sistema personal de descubrimiento y seguimiento cultural que aprenda de preferencias explícitas e implícitas y recomiende contenidos relevantes, diversos y explicables.

## Experiencia
- Descubrir: actividad actual, cola y recomendaciones.
- Mi biblioteca: historial y estados, con filtros por dominio.
- Perfil: preferencias globales y específicas por dominio.

## Principios
1. La utilidad de recomendación prima sobre el volumen del catálogo.
2. Interfaz minimalista aprobada: fondo oscuro, tipografía clara, acento naranja, tarjetas textuales; no usar imágenes de portada.
3. El usuario controla sus datos, estados, puntuaciones y señales.
4. No confundir «no me interesa», «no me gustó» y «no lo consumí».
5. Nuevos dominios se incorporan mediante módulos, sin reescribir el núcleo.

## Dominios
- Literatura: novelas, cuentos, poesía, ensayo, historieta/manga según evolución.
- Audiovisual: películas y documentales.
- Series: series y miniseries.
- Anime: dominio independiente con atributos propios (formato, estudio, temporadas/episodios y demografía cuando aplique). Puede incluir series y películas anime. No se modela simplemente como etiqueta de audiovisual.
- Música: álbumes, sencillos, canciones y artistas.
- Futuros candidatos: videojuegos, podcasts, fotografía y otros.

## Perfiles de preferencias
- Global: patrones compartidos que el sistema haya aprendido.
- Por dominio: gustos y señales específicas.
- Contextual: intención/interés temporal elegido por el usuario.

La transferencia de preferencias entre dominios debe validarse con interacciones individuales, no asumirse.
