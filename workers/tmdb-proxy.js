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
    const allowedPath = url.pathname === "/search/movie" || url.pathname === "/search/person" || /^\/person\/\d+\/movie_credits$/.test(url.pathname) || /^\/movie\/\d+$/.test(url.pathname);
    if (!allowedPath) return new Response("Not found", { status: 404, headers: corsHeaders });
    const query = (url.searchParams.get("query") || "").trim();
    if ((url.pathname.startsWith("/search/") && (query.length < 2 || query.length > 120))) return Response.json({ results: [] }, { headers: corsHeaders });
    if (!env.TMDB_READ_TOKEN) return new Response("TMDB token not configured", { status: 503, headers: corsHeaders });
    const upstream = new URL("https://api.themoviedb.org/3" + url.pathname);
    if (url.pathname.startsWith("/search/")) { upstream.searchParams.set("query", query); upstream.searchParams.set("include_adult", "false"); }
    if (url.pathname === "/movie/" + url.pathname.split("/")[2]) upstream.searchParams.set("append_to_response", "credits");
    const requestedLanguage = url.searchParams.get("language");
    const language = requestedLanguage === "en-US" ? "en-US" : "es-CL";
    upstream.searchParams.set("language", language);
    const response = await fetch(upstream, {
      headers: { Authorization: "Bearer " + env.TMDB_READ_TOKEN, accept: "application/json" }
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" }
    });
  }
};
