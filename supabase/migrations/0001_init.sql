-- Resolution Twin: full database. Safe to re-run: every statement is idempotent.
-- Run in the Supabase SQL editor (or `npx supabase db push`).
-- Free-tier friendly: 384-dim vectors (gte-small), rate limiting in Postgres, no external queue.

create extension if not exists vector;
create extension if not exists pgcrypto;

-- ============ Tables ============

create table if not exists profiles (
  user_id uuid primary key references auth.users on delete cascade,
  first_name text,
  city text,
  age int check (age is null or (age >= 13 and age <= 120)),
  created_at timestamptz not null default now()
);

create table if not exists resolutions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,  -- one resolution per account
  email_norm text not null unique,                                       -- ...and per normalised email, enforced here
  body text not null check (char_length(body) between 3 and 140),
  status text not null default 'pending' check (status in ('pending','approved','flagged','removed')),
  mod_reason text,
  embedding vector(384),
  pool text not null default 'adult' check (pool in ('adult','minor')),
  is_seed boolean not null default false,
  share_token text not null unique default encode(gen_random_bytes(12), 'hex'),  -- 24 hex chars, unguessable
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Adults use the HNSW index. The minor pool is small and uses an exact scan.
create index if not exists resolutions_adult_hnsw on resolutions using hnsw (embedding vector_cosine_ops)
  where pool = 'adult' and status = 'approved';
create index if not exists resolutions_status on resolutions (status);

create table if not exists matches (
  user_id uuid primary key references auth.users on delete cascade,
  twin_user_id uuid references auth.users on delete set null,
  similarity real not null,
  score int not null,
  kind text not null check (kind in ('strong','weak')),
  prev_twin_user_id uuid,
  prev_score int,
  run_id uuid,
  seen_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists matches_twin on matches (twin_user_id);

create table if not exists matches_dry (like matches including defaults);
-- `like` does not copy the primary key, and the dry run upserts on user_id.
do $$ begin
  if not exists (select 1 from pg_constraint where conrelid = 'matches_dry'::regclass and contype = 'p') then
    alter table matches_dry add primary key (user_id);
  end if;
end $$;  -- dry runs write here; never touches live matches

create table if not exists nudges (
  from_user uuid references auth.users on delete cascade,
  to_user uuid references auth.users on delete cascade,
  count int not null default 0,
  last_at timestamptz,
  primary key (from_user, to_user)
);
create index if not exists nudges_to on nudges (to_user);

create table if not exists reveal_runs (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('dry','live')),
  status text not null default 'running',
  matched int default 0,
  weak int default 0,
  cursor text,
  stats jsonb not null default '{"buckets":[0,0,0,0,0,0,0,0,0,0]}',
  started_at timestamptz default now(),
  finished_at timestamptz
);

alter table reveal_runs add column if not exists stats jsonb not null default '{"buckets":[0,0,0,0,0,0,0,0,0,0]}';

create table if not exists app_config (key text primary key, value jsonb not null);   -- 'revealed_at' is set when the reveal is triggered

create table if not exists rate_events (key text not null, at timestamptz not null default now());
create index if not exists rate_events_key_at on rate_events (key, at);

-- ============ Row-level security ============
-- The app reads/writes through the service role (server only). Browsers can only see their own rows.

alter table profiles enable row level security;
alter table resolutions enable row level security;
alter table matches enable row level security;
alter table matches_dry enable row level security;
alter table nudges enable row level security;
alter table reveal_runs enable row level security;
alter table app_config enable row level security;
alter table rate_events enable row level security;

drop policy if exists own_profile on profiles;
create policy own_profile on profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists own_resolution_read on resolutions;
create policy own_resolution_read on resolutions for select using (user_id = auth.uid());
drop policy if exists own_match_read on matches;
create policy own_match_read on matches for select using (user_id = auth.uid());

-- ============ Functions ============

-- Keep resolutions.pool in step with the profile age (under 18 => minor pool).
create or replace function sync_pool() returns trigger language plpgsql security definer as $$
begin
  update resolutions set pool = case when new.age is not null and new.age < 18 then 'minor' else 'adult' end
  where user_id = new.user_id;
  return new;
end $$;
drop trigger if exists profiles_sync_pool on profiles;
create trigger profiles_sync_pool after insert or update of age on profiles
  for each row execute function sync_pool();

-- Sliding-window rate limiter (replaces Upstash). Returns true if allowed.
create or replace function rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer as $$
declare n int;
begin
  perform pg_advisory_xact_lock(hashtext(p_key));
  if random() < 0.02 then delete from rate_events where at < now() - interval '2 days'; end if;  -- keep IP/email traces short-lived
  delete from rate_events where key = p_key and at < now() - make_interval(secs => p_window_seconds);
  select count(*) into n from rate_events where key = p_key;
  if n >= p_limit then return false; end if;
  insert into rate_events(key) values (p_key);
  return true;
end $$;

-- nearest_neighbor / reveal_chunk / similar_count live in 0002_multi_resolution.sql (they work per resolution).

-- Explicit API grants. Needed when the project's "Grant API access to new tables automatically" option is OFF
-- (the safer setting). The server uses the service_role key; signed-in browsers may only READ their own rows (RLS).
grant usage on schema public to service_role, authenticated;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on profiles to authenticated;
grant select on resolutions, matches to authenticated;

-- Server-only functions: browsers and anonymous callers must not run these.
revoke all on function rate_limit(text,int,int) from public, anon, authenticated;

-- ============ Optional: pg_cron backup for the reveal (the admin button is the main trigger) ============
-- Needs the pg_cron + pg_net extensions and your deployed URL. 15:30 UTC = 21:00 IST on 31 Dec 2026.
-- select cron.schedule('reveal-backup', '30 15 31 12 *', $$
--   select net.http_post(
--     url := 'https://YOUR-DOMAIN/api/admin/reveal',
--     headers := '{"Authorization":"Bearer YOUR_CRON_SECRET","Content-Type":"application/json"}'::jsonb,
--     body := '{"mode":"live","confirm":true}'::jsonb);
-- $$);

-- service_role must be able to call the server-only functions (they are revoked from everyone else above).
grant execute on function rate_limit(text,int,int) to service_role;

-- Make the API pick up the new functions and grants immediately.
notify pgrst, 'reload schema';
