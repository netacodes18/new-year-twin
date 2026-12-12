// Copies the values from .env.local to your Vercel project's PRODUCTION environment.
// Usage:  npm run vercel:env -- https://YOUR-APP.vercel.app
// Needs: `npx vercel login` and `npx vercel link` done first. Values are sent on stdin (never shown or put on a command line).
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const site = process.argv[2]?.replace(/\/$/, "");
if (!site || !/^https:\/\//.test(site)) { console.error("Give your production URL, e.g.  npm run vercel:env -- https://new-year-twin.vercel.app"); process.exit(1); }
if (!fs.existsSync(".vercel/project.json")) { console.error("Run `npx vercel link` first (this folder isn't linked to a Vercel project)."); process.exit(1); }

// Only what the running site needs. DATABASE_URL is deliberately left out: it is used just by `npm run db:push` on your machine.
const SKIP = new Set(["DATABASE_URL"]);
const vars = {};
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && m[2].trim() && !SKIP.has(m[1]) && !m[1].startsWith("VERCEL_")) vars[m[1]] = m[2].trim(); // VERCEL_* are managed by Vercel itself
}
vars.NEXT_PUBLIC_SITE_URL = site;

const vc = (args, input) => spawnSync("npx", ["vercel", ...args], { input, shell: true, encoding: "utf8" });
const SECRET = new Set(["SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "EMBED_SECRET", "CRON_SECRET", "OPENAI_API_KEY"]); // stored as write-only "sensitive" values
let failed = 0;
for (const [k, v] of Object.entries(vars)) {
  const args = ["env", "add", k, "--environment", "production", "--force", "--yes", SECRET.has(k) ? "--sensitive" : "--no-sensitive"];
  const r = vc(args, v);
  console.log(`${r.status === 0 ? "ok  " : "FAIL"} ${k}`);
  if (r.status !== 0) { failed++; console.log((r.stderr || r.stdout || "").trim().split("\n").slice(-2).join("\n")); }
}
console.log(failed ? `\n${failed} failed. Check you are logged in and linked.` : "\nDone. Now deploy:  npx vercel --prod");
