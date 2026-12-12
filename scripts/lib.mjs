// Shared helpers for the setup scripts. Run via npm scripts (they load .env.local with node --env-file).
export const env = (k) => process.env[k]?.trim() || "";
export const URL_ = env("NEXT_PUBLIC_SUPABASE_URL");
export const SECRET = env("SUPABASE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");
export const PUBLIC = env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") || env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
export const ok = (m) => console.log("  \x1b[32mOK\x1b[0m   " + m);
export const bad = (m, fix) => { console.log("  \x1b[31mFAIL\x1b[0m " + m + (fix ? "\n         -> " + fix : "")); process.exitCode = 1; };
export const warn = (m) => console.log("  \x1b[33mWARN\x1b[0m " + m);
export function normalizeEmail(email) {
  const [l0, d0] = email.trim().toLowerCase().split("@");
  let local = l0.split("+")[0], domain = d0 === "googlemail.com" ? "gmail.com" : d0;
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}
export async function embed(text) {
  const r = await fetch(`${URL_}/functions/v1/embed`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-embed-secret": env("EMBED_SECRET") },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`embed function returned ${r.status}`);
  const { embedding } = await r.json();
  if (!Array.isArray(embedding) || embedding.length !== 384) throw new Error("embed function returned a bad vector");
  return embedding;
}
