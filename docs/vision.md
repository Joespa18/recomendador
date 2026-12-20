# Visión del producto

## Propósito
Crear un recomendador personal que aprenda de lo que cada persona consume, valora, abandona, guarda o descarta. Su objetivo no es ser un catálogo visual, sino ayudar a descubrir obras relevantes y ampliar los intereses del usuario.

## Dominios de contenido
Los dominios iniciales son libros y películas. El sistema debe permitir incorporar posteriormente series, anime, música, podcasts, videojuegos, cursos, artículos u otros tipos de contenido sin rediseñar el núcleo.

Anime no debe asumirse necesariamente como un dominio excluyente: puede ser una clasificación, formato o medio dentro de películas y series. El modelo debe permitir representar esa distinción sin duplicar una obra.

## Experiencia
- Interfaz oscura, minimalista y centrada en texto.
- Sin portadas, posters ni imágenes decorativas.
- Navegación principal: Descubrir, Mi biblioteca y Perfil.
- Las recomendaciones deben explicar por qué se sugieren.
- El usuario mantiene el control sobre sus registros y preferencias.

## Principios del recomendador
1. Separar gustos históricos de intereses actuales.
2. Aprender de puntuaciones y de otras interacciones.
3. Distinguir señales negativas: desinterés, falta de tiempo, dificultad, abandono y descarte.
4. Evitar recomendaciones repetitivas mediante diversificación.
5. Permitir recomendaciones dentro y fuera de la zona de confort.
6. Mantener perfiles por dominio y un perfil general transversal, sin asumir que las preferencias se transfieren automáticamente entre dominios.
7. Tratar los datos incompletos como desconocidos, no como preferencias negativas.

## No objetivos iniciales
- No construir una plataforma social.
- No convertir la interfaz en un servicio de streaming o tienda.
- No incorporar pagos, suscripciones ni infraestructura multiusuario hasta que exista una necesidad real.