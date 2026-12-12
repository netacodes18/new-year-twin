# Quick path (after you have created the Supabase project)

1. Copy `.env.example` to `.env.local` and fill in every value (add `DATABASE_URL`, the Session pooler string).
2. Put the same `EMBED_SECRET=...` line in `.env.local.functions`.
3. Run, in order:
   ```
   npm run db:push      # applies every migration in supabase/migrations (safe to re-run)
   npm run sb:login
   npm run sb:link
   npm run sb:secrets
   npm run sb:deploy    # deploys the embedding function
   npm run doctor       # checks env, database, auth and the embedding function
   npm run dev
   ```
4. Optional: put consenting friends' resolutions in `seeds.csv` (see `seeds.example.csv`) and run `npm run seed -- seeds.csv`. The same email can appear up to 3 times (3 resolutions per person).

Google login, the Supabase URL settings and the OTP email template are dashboard settings, so they remain manual (below).

---

# Resolution Twin: setup (Windows)

Everything runs on free tiers. Commands are for PowerShell or Git Bash, from the project folder.

## 1. Supabase project
1. supabase.com -> New project. Region: **Mumbai (ap-south-1)**. Save the database password.
2. Project Settings -> **API Keys**. Copy the Project URL and the two keys:
   - new projects: **publishable** (public) and **secret** (server only)
   - older projects: **anon** and **service_role**

## 2. Database (SQL)
SQL Editor -> New query -> paste all of `supabase/migrations/0001_init.sql` -> Run.
It is safe to run again if it fails halfway.

## 3. Environment
1. Copy `.env.example` to `.env.local`.
2. Fill in `NEXT_PUBLIC_SUPABASE_URL`, the public key and the secret key (either naming works).
3. Make up a long random string for `EMBED_SECRET` (for example, run `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`).
4. Set `ADMIN_EMAILS` to the address(es) allowed into `/admin`.
5. Restart `npm run dev` after any change to `.env.local`.

`.env.local` is git-ignored. The secret key is only read in server code (`src/lib/env.server.ts`).

## 4. Embedding function (needed before any resolution can be approved)
No global install and no Docker needed:
```
npm run sb:login                                  # opens the browser
npm run sb:link -- --project-ref YOUR_PROJECT_REF   # ref = the id in your project URL
```
Create a file named `.env.local.functions` containing one line (same value as in `.env.local`):
```
EMBED_SECRET=the-same-long-random-string
```
Then:
```
npm run sb:secrets      # uploads EMBED_SECRET to the function
npm run sb:deploy       # deploys `embed` (uses --use-api, so no Docker)
```
The first call after a deploy can take a few seconds (the model loads).

## 5. Google sign-in
1. console.cloud.google.com -> create a project.
2. **APIs & Services -> OAuth consent screen**:
   - User type: External. Fill in the app name, support email and developer email.
   - Scopes: only `openid`, `email`, `profile` (these need no Google review).
   - Publishing status stays **Testing** for now. **Under Test users, add every Google account that will sign in** (including yours). Anyone not listed gets "access blocked".
3. **Credentials -> Create credentials -> OAuth client ID -> Web application**:
   - Authorized JavaScript origins: `http://localhost:3000` (and your real domain later)
   - Authorized redirect URI: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
4. Copy the Client ID and Client secret.
5. Supabase -> Authentication -> Providers -> **Google**: enable, paste both, save.
6. Before launch: switch the consent screen to **In production** (needs your public Privacy and Terms URLs, which are `/privacy` and `/terms`).

## 6. URL configuration
Supabase -> Authentication -> **URL Configuration**:
- Site URL: `http://localhost:3000` (change to your real domain at launch)
- Redirect URLs: add `http://localhost:3000/auth/callback` (and `https://YOUR-DOMAIN/auth/callback` later)

## 7. Try it
`npm run dev` -> http://localhost:3000 -> type a resolution -> Lock it in -> Google -> `/profile` -> waiting room.
If it stays "pending" (nothing counts toward matches), the embed function is not deployed or `EMBED_SECRET` differs between `.env.local` and the function.

## 8. Email codes (only for Instagram/WhatsApp browsers; do this later)
1. Create a Resend account (free: 100 emails/day) and verify your domain.
2. Supabase -> Project Settings -> Authentication -> **SMTP Settings**: enable custom SMTP with Resend (host `smtp.resend.com`, port 465, user `resend`, password = your Resend API key, sender on your verified domain).
3. Authentication -> Providers -> Email: set **OTP length 6** and **OTP expiry 600** seconds.
4. Authentication -> **Email Templates**: paste `supabase/templates/otp.html` into BOTH **Magic Link** and **Confirm signup**
   (new users get the Confirm signup template, returning users get Magic Link). Set the subject to `{{ .Token }} is your Resolution Twin code`.
5. Authentication -> Attack Protection -> enable **Captcha** with Cloudflare Turnstile (secret key there; site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY`).
6. Email codes only work in in-app browsers by design. To test in a desktop browser, temporarily add `|Chrome` to the pattern in `src/lib/auth/inapp-browser.ts`, and remove it again.

## Useful
- Run the reveal as a rehearsal: `POST /api/admin/reveal` with `{"mode":"dry"}` (admin UI comes in step 10).
- To see reveal screens early, set `NEXT_PUBLIC_REVEAL_AT` to a past time and restart.
