import { connection } from "next/server";
import { cardDataFor } from "@/lib/cards/data";
import { renderOg } from "@/lib/cards/render";

// /api/og            -> generic site preview (sample cards)
// /api/og?t=<token>  -> that person's twin preview (first names only). Falls back to the generic one if they have no twin yet.
export async function GET(req: Request) {
  await connection();
  const token = new URL(req.url).searchParams.get("t");
  const data = token ? await cardDataFor({ token }) : null;
  const res = await renderOg(data?.twin ? { name: data.mine.name, mine: data.mine.body, twin: data.twin.body, score: data.twin.score, weak: data.twin.weak } : undefined);
  res.headers.set("Cache-Control", "public, max-age=300");
  return res;
}
