// Checks that everything is wired: env vars, database, functions, auth, embed function.
import { createClient } from "@supabase/supabase-js";
import { env, URL_, SECRET, PUBLIC, ok, bad, warn, embed } from "./lib.mjs";

console.log("\nEnvironment");
for (const [name, val] of [["NEXT_PUBLIC_SUPABASE_URL", URL_], ["Supabase publishable/anon key", PUBLIC], ["Supabase secret/service_role key", SECRET], ["EMBED_SECRET", env("EMBED_SECRET")], ["ADMIN_EMAILS", env("ADMIN_EMAILS")], ["CRON_SECRET", env("CRON_SECRET")]])
  val ? ok(name) : bad(name + " is missing", "see .env.example");
if (!URL_ || !SECRET) process.exit(1);
if (!env("NEXT_PUBLIC_SITE_URL")) warn("NEXT_PUBLIC_SITE_URL not set (needed for share links and OG images in production)");
if (!env("OPENAI_API_KEY")) warn("OPENAI_API_KEY not set: moderation uses the blocklist only (fine for launch, recommended later)");
if (!env("NEXT_PUBLIC_TURNSTILE_SITE_KEY")) warn("Turnstile not set: email codes will have no bot protection");

const db = createClient(URL_, SECRET, { auth: { persistSession: false } });

console.log("\nDatabase");
for (const t of ["profiles", "resolutions", "matches", "matches_dry", "nudges", "reveal_runs", "app_config", "rate_events"]) {
  const { error } = await db.from(t).select("*", { head: true, count: "exact" }).limit(1);
  error ? bad(`table ${t}: ${error.message}`, "run: npm run db:push (or paste the SQL in the Supabase SQL editor)") : ok(`table ${t}`);
}
const z = "00000000-0000-0000-0000-000000000000";
for (const [fn, args] of [["rate_limit", { p_key: "doctor", p_limit: 1000, p_window_seconds: 60 }], ["similar_count", { p_resolution: z, p_min: 0.9 }], ["nearest_neighbor", { p_resolution: z, p_k: 1 }], ["reveal_chunk", { p_after: z, p_limit: 1 }]]) {
  const { error } = await db.rpc(fn, args);
  error ? bad(`function ${fn}: ${error.message}`, "re-run the SQL") : ok(`function ${fn}`);
}

console.log("\nAuth");
{
  const { error } = await db.auth.admin.listUsers({ perPage: 1 });
  error ? bad("secret key rejected: " + error.message, "use the secret / service_role key, not the publishable one") : ok("secret key works");
}

console.log("\nEmbedding function");
try {
  const v = await embed("learn to cook");
  ok(`embed function returns ${v.length} dimensions`);
} catch (e) {
  bad(e.message, "npm run sb:login, sb:link, sb:secrets, sb:deploy (see SETUP.md). EMBED_SECRET must match in .env.local and .env.local.functions");
}

console.log(process.exitCode ? "\nSome checks failed. Fix the lines marked FAIL and re-run: npm run doctor\n" : "\nAll good. Start the app: npm run dev\n");
