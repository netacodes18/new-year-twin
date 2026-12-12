-- Up to 3 resolutions per person, each with its own twin. Safe to re-run.

-- ============ resolutions: slots instead of "one per user" ============
alter table resolutions add column if not exists slot smallint not null default 1;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'resolutions_slot_range') then
    alter table resolutions add constraint resolutions_slot_range check (slot between 1 and 3);
  end if;
end $$;
alter table resolutions drop constraint if exists resolutions_user_id_key;
alter table resolutions drop constraint if exists resolutions_email_norm_key;
create unique index if not exists resolutions_user_slot  on resolutions (user_id, slot);
create unique index if not exists resolutions_email_slot on resolutions (email_norm, slot);  -- one account per email, per slot
create index  if not exists resolutions_user on resolutions (user_id);

-- ============ matches: one row per RESOLUTION ============
-- Matches are derived data (rebuilt by the reveal), so the old per-user shape is replaced once, on first run.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'matches' and column_name = 'resolution_id') then
    drop table if exists matches_dry;
    drop table if exists matches;
    create table matches (
      resolution_id uuid primary key references resolutions(id) on delete cascade,
      user_id uuid not null references auth.users on delete cascade,
      twin_resolution_id uuid references resolutions(id) on delete set null,
      twin_user_id uuid references auth.users on delete set null,
      similarity real not null,
      score int not null,
      kind text not null check (kind in ('strong','weak')),
      prev_twin_resolution_id uuid,
      prev_score int,
      run_id uuid,
      seen_at timestamptz,
      updated_at timestamptz not null default now()
    );
    create table matches_dry (like matches including defaults);   -- dry runs write here; never touches live matches
    alter table matches_dry add primary key (resolution_id);
  end if;
end $$;
create index if not exists matches_user on matches (user_id);
create index if not exists matches_twin_res on matches (twin_resolution_id);
alter table matches enable row level security;
alter table matches_dry enable row level security;
drop policy if exists own_match_read on matches;
create policy own_match_read on matches for select using (user_id = auth.uid());

-- ============ matching functions (now per resolution; never match a person to themselves) ============
drop function if exists nearest_neighbor(uuid, int);
drop function if exists reveal_chunk(uuid, int);
drop function if exists similar_count(uuid, real);

create function nearest_neighbor(p_resolution uuid, p_k int default 1)
returns table (twin_resolution_id uuid, twin_user_id uuid, similarity real) language plpgsql stable as $$
declare v vector(384); pl text; uid uuid;
begin
  select embedding, pool, user_id into v, pl, uid from resolutions where id = p_resolution and status = 'approved';
  if v is null then return; end if;
  if pl = 'adult' then
    return query select r2.id, r2.user_id, (1 - (r2.embedding <=> v))::real from resolutions r2
      where r2.pool = 'adult' and r2.status = 'approved' and r2.embedding is not null and r2.user_id <> uid
      order by r2.embedding <=> v limit p_k;
  else
    return query select r2.id, r2.user_id, (1 - (r2.embedding <=> v))::real from resolutions r2
      where r2.pool = 'minor' and r2.status = 'approved' and r2.embedding is not null and r2.user_id <> uid
      order by r2.embedding <=> v limit p_k;
  end if;
end $$;

create function reveal_chunk(p_after uuid, p_limit int)
returns table (resolution_id uuid, user_id uuid, twin_resolution_id uuid, twin_user_id uuid, similarity real) language sql stable as $$
  with batch as (
    select r.id, r.user_id, r.embedding, r.pool from resolutions r
    where r.status = 'approved' and r.embedding is not null and r.id > p_after
    order by r.id limit p_limit)
  select b.id, b.user_id, nn.rid, nn.uid, nn.sim from batch b
  cross join lateral (
    select r2.id rid, r2.user_id uid, (1 - (r2.embedding <=> b.embedding))::real sim from resolutions r2
    where b.pool = 'adult' and r2.pool = 'adult' and r2.status = 'approved' and r2.embedding is not null and r2.user_id <> b.user_id
    order by r2.embedding <=> b.embedding limit 1) nn
  union all
  select b.id, b.user_id, nn.rid, nn.uid, nn.sim from batch b
  cross join lateral (
    select r2.id rid, r2.user_id uid, (1 - (r2.embedding <=> b.embedding))::real sim from resolutions r2
    where b.pool = 'minor' and r2.pool = 'minor' and r2.status = 'approved' and r2.embedding is not null and r2.user_id <> b.user_id
    order by r2.embedding <=> b.embedding limit 1) nn;
$$;

-- "you're 1 of N people with a similar resolution" (counts people, not entries)
create function similar_count(p_resolution uuid, p_min real) returns int language sql stable as $$
  select count(distinct r2.user_id)::int from resolutions r1 join resolutions r2
    on r2.user_id <> r1.user_id and r2.pool = r1.pool and r2.status = 'approved' and r2.embedding is not null
  where r1.id = p_resolution and (1 - (r2.embedding <=> r1.embedding)) >= p_min;
$$;

revoke all on function nearest_neighbor(uuid,int) from public, anon, authenticated;
revoke all on function reveal_chunk(uuid,int) from public, anon, authenticated;
revoke all on function similar_count(uuid,real) from public, anon, authenticated;
grant execute on function nearest_neighbor(uuid,int) to service_role;
grant execute on function reveal_chunk(uuid,int) to service_role;
grant execute on function similar_count(uuid,real) to service_role;
grant all on all tables in schema public to service_role;
grant select on resolutions, matches to authenticated;

notify pgrst, 'reload schema';
