import "server-only";

// Server-only. Accepts the new "secret" key name or the legacy "service_role" key.
// `server-only` makes the build fail if a client component ever imports this file.
export const SUPABASE_SECRET_KEY = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)!;
export const EMBED_SECRET = process.env.EMBED_SECRET ?? "";
