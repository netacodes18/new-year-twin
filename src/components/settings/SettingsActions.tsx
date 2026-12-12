"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { DownloadIcon } from "@/components/share/DownloadSheet";
import { createClient } from "@/lib/supabase/client";

export function SettingsActions() {
  const router = useRouter();
  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/");
    router.refresh();
  }
  return (
    <div className="space-y-3">
      <a href="/api/me/export" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-text px-5 font-bold text-bg"><DownloadIcon />Download my data</a>
      <Button variant="secondary" onClick={signOut} className="w-full">Sign out</Button>
      <Button variant="danger" onClick={() => router.push("/me/delete")} className="w-full">Delete my data</Button>
    </div>
  );
}
