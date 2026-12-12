// Supabase Edge Function: text -> 384-dim gte-small embedding (free, runs inside Supabase).
// JWT verification is OFF (supabase/config.toml) because the new secret API keys are not JWTs.
// Instead the caller must send the shared secret in `x-embed-secret` (set with: npx supabase secrets set EMBED_SECRET=...).
const session = new Supabase.ai.Session("gte-small");

Deno.serve(async (req) => {
  const secret = Deno.env.get("EMBED_SECRET");
  if (!secret || req.headers.get("x-embed-secret") !== secret) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403 });
  try {
    const { text } = await req.json();
    if (typeof text !== "string" || !text.trim() || text.length > 500) return new Response(JSON.stringify({ error: "bad_text" }), { status: 400 });
    const embedding = await session.run(text, { mean_pool: true, normalize: true });
    return new Response(JSON.stringify({ embedding }), { headers: { "content-type": "application/json" } });
  } catch {
    return new Response(JSON.stringify({ error: "embed_failed" }), { status: 500 });
  }
});
