# Habilitar búsqueda de películas con TMDB

La app consulta películas a través de un Cloudflare Worker para no exponer el token de TMDB en el JavaScript público.

## 1. Desplegar el Worker

1. En Cloudflare, abre **Workers & Pages**.
2. Crea un Worker nuevo.
3. En el editor de código, reemplaza el ejemplo por el contenido de `workers/tmdb-proxy.js`.
4. Guarda y despliega el Worker.

## 2. Configurar el secreto

En la configuración del Worker, abre **Settings → Variables and Secrets** y agrega:

- Nombre: `TMDB_READ_TOKEN`
- Tipo: **Secret**
- Valor: tu TMDB API Read Access Token.

No pongas el token en GitHub, en `app.js`, ni lo compartas en el chat.

Opcionalmente, configura `ALLOWED_ORIGIN` con `https://joespa18.github.io`. Ese es también el valor predeterminado del Worker.

## 3. Conectar la app

Cloudflare mostrará una URL pública similar a `https://nombre-del-worker.tu-cuenta.workers.dev`.

Comparte únicamente esa URL pública (nunca el token). Después se configura en `app.js` en la constante:

```js
const MOVIE_SEARCH_PROXY='https://nombre-del-worker.tu-cuenta.workers.dev';
```

La ruta `/search/movie` la agrega automáticamente la aplicación.

## 4. Comprobación

Al buscar una película desde el formulario, el Worker debe devolver una lista de resultados. Si no responde, la app conserva el ingreso manual.

El Worker limita la búsqueda a títulos de al menos 2 caracteres y devuelve resultados en español de Chile. Para evitar abuso del endpoint público, conviene activar límites de solicitudes en Cloudflare si el uso aumenta.
