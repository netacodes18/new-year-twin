import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminRequest } from "@/lib/auth/admin";
import { revealRun } from "@/lib/match/reveal";

export const maxDuration = 60;
const Body = z.object({ mode: z.enum(["dry", "live"]), runId: z.string().uuid().optional(), confirm: z.boolean().optional() });

// POST {mode, runId?}: processes for ~45s and reports. Call again with the returned runId until done:true.
// Live runs need confirm:true (the admin UI asks the human first). Also usable by pg_cron with `Bearer CRON_SECRET`.
export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { mode, runId, confirm } = parsed.data;
  if (mode === "live" && !runId && !confirm) return NextResponse.json({ error: "confirm_required" }, { status: 400 });
  try {
    return NextResponse.json(await revealRun(mode, runId));
  } catch (e) {
    return NextResponse.json({ error: "run_failed", detail: (e as Error).message }, { status: 500 });
  }
}
