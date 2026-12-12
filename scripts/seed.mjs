// Imports consenting people's resolutions as seeds. Usage: npm run seed -- seeds.csv
// CSV header: email,first_name,city,age,resolution   (age and city optional)
// The same email may appear up to 3 times: each row becomes one of that person's resolutions.
// Creates (or reuses) the account for each email, so when that person later signs in with Google they just see their entry.
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { URL_, SECRET, normalizeEmail, embed, ok, bad } from "./lib.mjs";

const file = process.argv[2] || "seeds.csv";
if (!fs.existsSync(file)) { console.error(`File not found: ${file}\nSee seeds.example.csv`); process.exit(1); }

function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell.replace(/\r$/, "")); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
const [head, ...body] = parseCsv(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
const col = Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase(), i]));
if (col.email == null || col.resolution == null) { console.error("CSV needs at least: email, resolution"); process.exit(1); }

const db = createClient(URL_, SECRET, { auth: { persistSession: false } });
let added = 0, skipped = 0;
const slots = {};
for (const r of body) {
  const email = r[col.email]?.trim(), text = r[col.resolution]?.replace(/\s+/g, " ").trim();
  const first = r[col.first_name]?.trim() || null, city = r[col.city]?.trim() || null;
  const age = r[col.age]?.trim() ? parseInt(r[col.age], 10) : null;
  if (!email || !text || text.length < 3 || text.length > 140) { bad(`${email || "(no email)"}: needs an email and a 3-140 char resolution`); skipped++; continue; }
  if (age != null && age < 18) { bad(`${email}: seeds must be adults`); skipped++; continue; }
  try {
    let userId;
    const created = await db.auth.admin.createUser({ email, email_confirm: true });
    if (created.data?.user) userId = created.data.user.id;
    else {
      // already exists: find them
      let page = 1;
      while (!userId) {
        const { data } = await db.auth.admin.listUsers({ page, perPage: 200 });
        if (!data?.users?.length) break;
        userId = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
        page++;
      }
      if (!userId) throw new Error(created.error?.message || "could not create user");
    }
    const { error: pe } = await db.from("profiles").upsert({ user_id: userId, first_name: first, city, age });
    if (pe) throw pe;
    const slot = (slots[userId] = (slots[userId] ?? 0) + 1);
    if (slot > 3) { bad(`${email}: max 3 resolutions per person`); skipped++; continue; }
    const embedding = await embed(text);
    const { error } = await db.from("resolutions").upsert(
      { user_id: userId, slot, email_norm: normalizeEmail(email), body: text, status: "approved", embedding, pool: "adult", is_seed: true },
      { onConflict: "user_id,slot" },
    );
    if (error) throw error;
    ok(`${first || email}: ${text}`); added++;
  } catch (e) { bad(`${email}: ${e.message || e}`); skipped++; }
}
console.log(`\nSeeded ${added}, skipped ${skipped}.`);
