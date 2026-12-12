"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, MatchBadge, ResolutionCard } from "@/components/ui";

export function ProfileForm({ resolution, initialName, initialCity = "", initialAge = "", next = "/me", settings = false }: { resolution: string; initialName: string; initialCity?: string; initialAge?: string; next?: string; settings?: boolean }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [city, setCity] = useState(initialCity);
  const [age, setAge] = useState(initialAge);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const n = age ? Number(age) : null;
  const minor = n !== null && n < 18;
  const badAge = age !== "" && (!Number.isInteger(n) || n! < 13 || n! > 120);

  async function save() {
    if (badAge) return;
    setBusy(true); setErr("");
    const r = await fetch("/api/profile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ first_name: name, city: minor ? null : city, age: n }) });
    if (r.ok) router.push(next); else { setErr("Couldn't save. Try again."); setBusy(false); }
  }

  const meta = minor ? undefined : [city.trim(), n && !badAge ? String(n) : ""].filter(Boolean).join(" · ");
  const input = "w-full h-14 rounded-[14px] border-2 border-border2 focus:border-lime bg-surface px-4 text-[17px] outline-none";
  return (
    <div className="space-y-5">
      <div className="relative pr-8">
        <ResolutionCard kind="twin" rot={1.5} name={name.trim() || "someone"} meta={meta}>{resolution}</ResolutionCard>
        <MatchBadge pct={94} className="absolute -right-1 -bottom-6 !size-20 scale-90" />
      </div>
      <p className="text-muted text-sm -mt-1">This is how you&rsquo;ll look to your twin.</p>
      <label className="block space-y-1"><span className="label">first name</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" /></label>
      {!minor && <label className="block space-y-1"><span className="label">city</span>
        <input className={input} value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} autoComplete="address-level2" /></label>}
      <label className="block space-y-1"><span className="label">age</span>
        <input className={input} value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" autoComplete="off" /></label>
      {badAge && <p className="text-danger text-sm" role="alert">Age must be 13 or older.</p>}
      <p className="text-muted text-[14px]">Under 18? You&rsquo;re only matched with other under-18s, and only your first name is shown.</p>
      {err && <p className="text-danger text-sm" role="alert">{err}</p>}
      <Button onClick={save} disabled={busy || badAge}>{settings ? "Save" : "Save & finish →"}</Button>
      {!settings && <button onClick={() => router.push("/me")} className="w-full min-h-11 text-muted underline underline-offset-4">skip, stay mysterious</button>}
    </div>
  );
}
