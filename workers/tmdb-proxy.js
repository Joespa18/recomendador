export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "https://joespa18.github.io").split(",").map(x => x.trim());
    const corsHeaders = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : "null",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    if (!allowed.includes(origin)) return new Response("Origin not allowed", { status: 403 });
    if (!["/search/movie", "/search/person"].includes(url.pathname)) return new Response("Not found", { status: 404 });
    const query = (url.searchParams.get("query") || "").trim();
    if (query.length < 2 || query.length > 120) return Response.json({ results: [] }, { headers: corsHeaders });
    if (!env.TMDB_READ_TOKEN) return new Response("TMDB token not configured", { status: 503, headers: corsHeaders });
    const upstream = new URL("https://api.themoviedb.org/3" + url.pathname);
    upstream.searchParams.set("query", query);
    upstream.searchParams.set("include_adult", "false");
    upstream.searchParams.set("language", "es-CL");
    const response = await fetch(upstream, {
      headers: { Authorization: "Bearer " + env.TMDB_READ_TOKEN, accept: "application/json" }
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" }
    });
  }
};
