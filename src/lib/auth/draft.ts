// Client-side draft storage. localStorage can be wiped in in-app browsers, so a short-lived cookie backs it up
// (the server also reads the cookie after OAuth redirects).
const KEY = "rt_draft";

export function saveDraft(text: string) {
  const t = text.slice(0, 140);
  try { localStorage.setItem(KEY, t); } catch {}
  document.cookie = `${KEY}=${encodeURIComponent(t)}; max-age=86400; path=/; samesite=lax`;
}

export function loadDraft(): string {
  try {
    const l = localStorage.getItem(KEY);
    if (l) return l;
  } catch {}
  const m = document.cookie.match(new RegExp(`(?:^|; )${KEY}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

export function clearDraft() {
  try { localStorage.removeItem(KEY); } catch {}
  document.cookie = `${KEY}=; max-age=0; path=/`;
}

/** Link to open in a real browser: carries the draft because storage isn't shared between browsers. */
export const portableLink = (draft: string) =>
  `${location.origin}/signin${draft ? `?d=${encodeURIComponent(draft)}` : ""}`;
