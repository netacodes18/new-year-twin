// Cheap first-pass filter: links, @handles, long numbers. Blocklist + OpenAI layers run after it.
const RULES: { re: RegExp; reason: string }[] = [
  { re: /https?:|www\.|\b[\w-]+\.(com|in|io|me|co|net|org|app|ly|xyz|gg)\b/i, reason: "links" },
  { re: /@\w{2,}/, reason: "handles" },
  { re: /\b\d[\d\s-]{8,}\d\b/, reason: "numbers" },
];

export function prefilter(text: string): { ok: true } | { ok: false; reason: string } {
  const t = text.trim();
  if (t.length < 3) return { ok: false, reason: "short" };
  for (const r of RULES) if (r.re.test(t)) return { ok: false, reason: r.reason };
  return { ok: true };
}

export const REASON_COPY: Record<string, string> = {
  links: "Links aren't allowed. Just say what you want to do.",
  handles: "No @handles please. Keep it about you.",
  numbers: "Phone numbers and long numbers aren't allowed.",
  short: "That's a bit short. Give us a few words.",
  abuse: "Keep it kind and clean. Say what you want to do, not who to hurt.",
  names: "No names of other people. Keep it about you.",
  openai: "That one tripped our filter. Try rewording it.",
  blocked: "That one tripped our filter. Try rewording it.",
};
