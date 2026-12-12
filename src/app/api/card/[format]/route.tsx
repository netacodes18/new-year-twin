import { NextResponse, connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cardDataFor } from "@/lib/cards/data";
import { FORMATS, renderCard, type Format } from "@/lib/cards/render";

// /api/card/story|post|square          -> the signed-in user's own card (?r=<resolution id> picks which; default: first)
// /api/card/story?t=<share_token>      -> a public card (first names only)
export async function GET(req: Request, { params }: { params: Promise<{ format: string }> }) {
  await connection();
  const { format } = await params;
  if (!(format in FORMATS)) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const token = new URL(req.url).searchParams.get("t");
  let data;
  if (token) {
    data = await cardDataFor({ token });
  } else {
    const { data: { user } } = await (await createClient()).auth.getUser();
    if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
    data = await cardDataFor({ userId: user.id, resolutionId: new URL(req.url).searchParams.get("r") ?? undefined, all: new URL(req.url).searchParams.has("all") });
  }
  if (!data) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const res = await renderCard(data, format as Format);
  res.headers.set("Cache-Control", token ? "public, max-age=300" : "private, no-store");
  return res;
}
