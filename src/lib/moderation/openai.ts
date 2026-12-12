import "server-only";

export type OpenAIVerdict = "ok" | "flagged" | "skipped" | "error";

/** Free OpenAI moderation endpoint. Skipped (blocklist-only) when no key is set. */
export async function openaiModerate(text: string): Promise<OpenAIVerdict> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return "skipped";
  try {
    const r = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "omni-moderation-latest", input: text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return "error";
    const j = await r.json();
    return j.results?.[0]?.flagged ? "flagged" : "ok";
  } catch {
    return "error";
  }
}
