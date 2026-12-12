import "server-only";
import { SUPABASE_URL } from "@/lib/env";
import { EMBED_SECRET } from "@/lib/env.server";

/** 384-dim gte-small vector from the `embed` Edge Function, or null on failure. */
export async function embed(text: string): Promise<number[] | null> {
  try {
    const r = await fetch(`${SUPABASE_URL}/functions/v1/embed`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-embed-secret": EMBED_SECRET },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) return null;
    const { embedding } = await r.json();
    return Array.isArray(embedding) && embedding.length === 384 ? embedding : null;
  } catch {
    return null;
  }
}
