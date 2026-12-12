// Applies supabase/migrations/*.sql to your project. Safe to re-run. Needs DATABASE_URL in .env.local.
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.error("DATABASE_URL is missing in .env.local.\nSupabase dashboard -> Connect -> 'Session pooler' connection string (replace [YOUR-PASSWORD] with your database password).");
  process.exit(1);
}
const dir = "supabase/migrations";
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
try {
  await client.connect();
  for (const f of files) {
    process.stdout.write(`applying ${f} ... `);
    await client.query(fs.readFileSync(path.join(dir, f), "utf8"));
    console.log("done");
  }
  console.log("\nDatabase is ready. Next: npm run doctor");
} catch (e) {
  console.error("\nFailed:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
