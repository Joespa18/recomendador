# Recomendador · v0.4

Aplicación web personal para organizar una biblioteca cultural y recibir recomendaciones. Esta versión conserva la experiencia del MVP v0.3 y prepara el código para su evolución multidominio.

## Ejecutar en local

Abre `index.html` en un navegador moderno. Para probar instalación PWA y funcionamiento offline, sirve la carpeta mediante un servidor estático (por ejemplo, GitHub Pages o `python -m http.server`).

## Estructura

```text
index.html              estructura HTML y puntos de montaje
app.css                 estilos y tema oscuro
app.js                  lógica de interfaz, biblioteca y recomendaciones
sw.js                   caché offline (versión v0.4)
manifest.webmanifest    metadatos PWA
icon-192.png            icono
icon-512.png            icono
datos/                  catálogos CSV originales
docs/                   visión, diccionario, bitácora y arquitectura
```

## Datos y copias de seguridad

Los registros existentes continúan guardándose en `localStorage` para mantener compatibilidad con la v0.3. En Perfil puedes descargar un respaldo JSON versionado. La importación acepta el formato anterior (arreglo JSON) y el nuevo formato v0.4; valida estructura, notas, IDs y títulos duplicados antes de permitir el reemplazo. Se requiere una segunda confirmación para aplicar una importación. Una importación inválida no modifica la biblioteca.

**Importante:** `localStorage` sigue siendo el almacenamiento principal en esta versión. Descarga copias periódicas y no borres los datos del sitio hasta verificar que tienes un respaldo. La migración a IndexedDB queda para una iteración posterior, una vez validada la compatibilidad del modelo de datos.

## Cambios v0.4

- Separación de HTML, CSS y JavaScript en archivos independientes.
- Tema oscuro consistente con acento naranja.
- Exportación descargable JSON con versión y fecha.
- Importación compatible con respaldos antiguos, validación y doble confirmación.
- Actualización del nombre de caché PWA para evitar servir recursos antiguos.

## Límites conocidos

- El modelo funcional todavía conserva los tipos heredados `p` (películas) y `l` (libros); la taxonomía multidominio se implementará en la siguiente etapa sin reclasificar automáticamente registros ambiguos.
- La lógica de recomendaciones y los catálogos siguen integrados en `app.js`.
- No hay backend ni sincronización entre dispositivos.
