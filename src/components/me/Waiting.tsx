"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Logo, ResolutionCard, Sheet, Sticker } from "@/components/ui";
import { Countdown } from "@/components/Countdown";
import { LiveCount } from "@/components/LiveCount";
import { MAX_LEN } from "@/lib/config";
import { DownloadIcon, DownloadSheet } from "@/components/share/DownloadSheet";

const MAX = 3; // resolutions per person
type Item = { id: string; body: string; token: string };
type Mode = { kind: "edit"; id: string } | { kind: "add" } | null;

const ERRORS: Record<string, string> = {
  locked: "Entries are locked.",
  limit: "That's 3 already. Edit or remove one first.",
  same: "You already have that one.",
  duplicate: "This email already has an entry.",
};

export function Waiting({ items, initial, name }: { items: Item[]; initial: string; name: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dl, setDl] = useState(false);
  const url = () => `${location.origin}/t/${items[0].token}`;

  const open = (m: Mode, initialText = "") => { setMode(m); setText(initialText); setErr(""); setConfirmDel(false); };
  const close = () => { setMode(null); setConfirmDel(false); };

  async function save() {
    if (!mode) return;
    setBusy(true); setErr("");
    const r = await fetch("/api/resolution", {
      method: mode.kind === "edit" ? "PATCH" : "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(mode.kind === "edit" ? { id: mode.id, text } : { text }),
    });
    setBusy(false);
    if (r.ok) { close(); router.refresh(); return; }
    const j = await r.json().catch(() => ({}));
    setErr(ERRORS[j.error] ?? "That one won't work. No links or @handles, and give it a few words.");
  }
  async function remove() {
    if (mode?.kind !== "edit") return;
    setBusy(true); setErr("");
    const r = await fetch("/api/resolution", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: mode.id }) });
    setBusy(false);
    if (r.ok) { close(); router.refresh(); return; }
    setErr("Couldn't remove it. Try again.");
  }
  const share = async () => {
    const data = { title: "Resolution Twin", text: "Find your 2027 resolution twin.", url: url() };
    if (navigator.share) await navigator.share(data).catch(() => {}); else copy();
  };
  const copy = async () => { await navigator.clipboard?.writeText(url()).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const editing = mode?.kind === "edit" ? items.find((i) => i.id === mode.id) : undefined;

  return (
    <main className="mx-auto max-w-[440px] overflow-x-clip px-4 pt-6 pb-[calc(40px+env(safe-area-inset-bottom))] space-y-6">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/me/settings" aria-label="Your stuff" className="grid size-11 place-content-center rounded-full bg-lime text-bg font-bold">{initial}</Link>
      </header>
      <h1 className="display text-[clamp(56px,18vw,88px)]">You&rsquo;re <span className="hl">in.</span></h1>
      <Countdown />

      <div className="space-y-5">
        {items.map((it, n) => (
          <div key={it.id} className="space-y-2">
            <ResolutionCard name={items.length > 1 ? `${name || "you"} · ${n + 1} of ${items.length}` : name || "you"} rot={n % 2 ? 1.2 : -1.5} delay={n * 220} float>{it.body}</ResolutionCard>
            <div className="flex items-center justify-between text-sm text-muted">
              <button onClick={() => open({ kind: "edit", id: it.id }, it.body)} className="min-h-11 underline underline-offset-4">edit</button>
              {n === 0 && <Sticker tone="outline" rot={2}>locks 31.12 · 9pm</Sticker>}
            </div>
          </div>
        ))}
        {items.length < MAX && (
          <button onClick={() => open({ kind: "add" })}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-lime font-bold text-lime">
            <span aria-hidden className="text-[22px] leading-none">+</span> Add another resolution ({items.length}/{MAX})
          </button>
        )}
        {items.length > 1 && <p className="text-muted text-sm">Each one gets its own twin on 31.12.</p>}
      </div>

      <LiveCount suffix="resolutions in" />
      <section className="rounded-[18px] bg-surface border border-border2 p-5 space-y-4">
        <h2 className="display text-[34px]">More people = <span className="text-lime">better twins.</span></h2>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="light" onClick={() => setDl(true)} className="whitespace-nowrap !px-3"><DownloadIcon />Download card</Button>
          <Button variant="secondary" onClick={share}>Share link</Button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`Find your 2027 resolution twin: `)}`} onClick={(e) => { e.preventDefault(); window.open(`https://wa.me/?text=${encodeURIComponent("Find your 2027 resolution twin: " + url())}`, "_blank"); }} className="inline-flex min-h-11 items-center justify-center rounded-[14px] border-2 border-text font-bold">WhatsApp</a>
          <Button variant="secondary" onClick={copy}>{copied ? "Copied" : "Copy link"}</Button>
        </div>
      </section>

      <DownloadSheet open={dl} onClose={() => setDl(false)} version={items.map((i) => i.body).join("|").length} options={items.map((i) => ({ id: i.id, label: i.body.length > 18 ? i.body.slice(0, 17) + "…" : i.body }))} />
      <Sheet open={!!mode} onClose={close}>
        <div className="space-y-3">
          <h2 className="display text-[32px]">{mode?.kind === "add" ? "Add a resolution" : "Edit resolution"}</h2>
          <div className="relative">
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_LEN} rows={4} autoFocus={mode?.kind === "add"}
              placeholder={mode?.kind === "add" ? "a different goal, one line" : undefined}
              className="w-full resize-none rounded-[14px] border-2 border-lime bg-bg p-4 pb-7 text-[17px] outline-none" />
            <span className="absolute bottom-2 right-3 text-xs text-muted">{text.length} / {MAX_LEN}</span>
          </div>
          <p className="text-muted text-sm">locks 31 Dec, 9 PM IST. {mode?.kind === "add" ? "It gets its own twin." : "Changing it means a fresh match."}</p>
          {err && <p className="text-danger text-sm" role="alert">{err}</p>}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={close}>Cancel</Button>
            <Button onClick={save} disabled={busy || text.trim().length < 3 || (!!editing && text.trim() === editing.body)} className="!h-11 !text-[18px]">{mode?.kind === "add" ? "Add it" : "Save it"}</Button>
          </div>
          {mode?.kind === "edit" && items.length > 1 && (
            confirmDel
              ? <div className="grid grid-cols-2 gap-3"><Button variant="secondary" onClick={() => setConfirmDel(false)}>Keep it</Button><Button variant="danger" onClick={remove} disabled={busy}>Yes, remove</Button></div>
              : <Button variant="danger" onClick={() => setConfirmDel(true)} className="w-full">Remove this resolution</Button>
          )}
        </div>
      </Sheet>
    </main>
  );
}
