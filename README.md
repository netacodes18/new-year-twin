# Resolution Twin

Live: https://new-year-twin.vercel.app

Write your 2027 resolution (140 characters). On **31 Dec 2026, 9:00 PM IST** everyone is matched with the stranger whose resolution is closest in meaning, and gets a shareable card. Up to three resolutions per person, each with its own twin. No chat, ever.

## How matching works
- Each resolution is turned into a 384-number vector by Supabase's built-in `gte-small` model (an Edge Function).
- At reveal time every resolution is matched to its nearest neighbour (cosine similarity, pgvector + HNSW), within the same pool. Under-18s only match under-18s.
- Similarity is stretched into a friendly 0-100 score (`src/lib/match/score.ts`). Below 70 is shown honestly as "Close enough".
- After the reveal, newcomers are matched instantly and existing users can get "twin upgrades".

## Stack
Next.js 16 (App Router, Cache Components) · Tailwind 4 · Supabase (Postgres, pgvector, Auth, Edge Functions) · Vercel. Everything runs on free tiers.

## Run it yourself
1. Create a Supabase project and a Google OAuth client.
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm install`, then `npm run db:push`, `npm run sb:login`, `npm run sb:link`, `npm run sb:secrets`, `npm run sb:deploy`, `npm run doctor`.
4. `npm run dev`

Full walkthrough: [SETUP.md](SETUP.md).

## Scripts
| Script | What it does |
|---|---|
| `npm run db:push` | Applies `supabase/migrations/*.sql` (safe to re-run) |
| `npm run doctor` | Checks env, database, auth and the embedding function |
| `npm run seed -- seeds.csv` | Imports consenting people's resolutions (see `seeds.example.csv`) |
| `npm run vercel:env -- <url>` | Copies `.env.local` to Vercel production |

## Privacy rules built in
Never show email, surname or Google photo. Nothing more precise than city. Unguessable share links. Under-18s show a first name only. Users can export and delete everything.

## Notes
- Score constants (`SIM_LOW` / `SIM_HIGH`) need calibrating on real data: the admin dry run returns a score histogram.
- Secrets live in `.env.local` (gitignored). Never commit them.

## License

[MIT](LICENSE). The bundled fonts (Anton, Space Grotesk) are separate works under their own open font licenses (SIL OFL).
