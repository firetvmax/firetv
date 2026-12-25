-- =====================================================================
-- FireTV — Programme TV + Actualités (événements sportifs, sorties cinéma)
-- À lancer UNE SEULE FOIS : Supabase → SQL Editor → coller → Run.
-- Sans danger : ne touche ni aux commandes, ni aux clients, ni aux accès, ni à la comptabilité.
-- Rejouable sans risque (create … if not exists / create or replace).
--
-- Principe : le site ne contacte JAMAIS de source externe. Une fonction serveur
-- (supabase/functions/sync-content) récupère les données à intervalles réguliers,
-- les enregistre ici, et le site lit uniquement cette base (rapide, avec cache).
-- Toutes les heures sont stockées en timestamptz (UTC) ; l'affichage se fait en heure de Paris.
-- =====================================================================

create table if not exists public.tv_channels (
  id         text primary key,                 -- identifiant fourni par la source (ex. « TF1.fr »)
  name       text not null,
  logo_url   text,                              -- facultatif : logo autorisé, déposé dans votre Storage Supabase
  sort       int  not null default 0,
  active     boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists public.tv_programs (
  id           bigint generated always as identity primary key,
  channel_id   text not null references public.tv_channels(id) on delete cascade,
  start_at     timestamptz not null,
  end_at       timestamptz not null,
  title        text not null,
  subtitle     text,
  category     text not null default 'autre'
               check (category in ('sport','film','serie','jeunesse','documentaire','information','divertissement','autre')),
  raw_category text,
  description  text,
  check (end_at > start_at),
  unique (channel_id, start_at)
);
create index if not exists tv_programs_start_idx on public.tv_programs (start_at);
create index if not exists tv_programs_end_idx   on public.tv_programs (end_at);

create table if not exists public.sports_events (
  id            bigint generated always as identity primary key,
  provider      text not null,
  sport         text not null check (sport in ('football','basketball','rugby','mma','formula1','tennis','motogp','boxing','other')),
  external_id   text not null,
  competition   text,
  home_name     text,
  home_logo     text,
  away_name     text,
  away_logo     text,
  title         text,                           -- libellé pour les épreuves sans deux équipes (F1, MMA…)
  start_at      timestamptz not null,
  status        text not null default 'scheduled' check (status in ('scheduled','live','finished','postponed','cancelled')),
  venue         text,
  updated_at    timestamptz not null default now(),
  unique (provider, sport, external_id)
);
create index if not exists sports_events_start_idx on public.sports_events (start_at);

create table if not exists public.news_items (
  id           bigint generated always as identity primary key,
  kind         text not null check (kind in ('movie','series','event')),
  external_id  text not null,
  title        text not null,
  summary      text,
  image_url    text,
  release_date date,
  source       text not null,
  url          text,
  updated_at   timestamptz not null default now(),
  unique (kind, external_id)
);

-- État des synchronisations (jamais lisible directement par le public : voir content_status())
create table if not exists public.sync_state (
  source          text primary key,            -- 'tv' | 'sports' | 'movies'
  configured      boolean not null default false,
  last_attempt_at timestamptz,
  last_success_at timestamptz,
  last_error      text,
  items           int not null default 0,
  next_due        timestamptz,
  requests_day    date,
  requests_count  int not null default 0
);

-- ---------- Sécurité : lecture publique du contenu, écriture réservée au serveur ----------
alter table public.tv_channels   enable row level security;
alter table public.tv_programs   enable row level security;
alter table public.sports_events enable row level security;
alter table public.news_items    enable row level security;
alter table public.sync_state    enable row level security;

revoke all on public.tv_channels, public.tv_programs, public.sports_events, public.news_items, public.sync_state from anon, authenticated;
grant select on public.tv_channels, public.tv_programs, public.sports_events, public.news_items to anon, authenticated;

drop policy if exists tv_channels_read   on public.tv_channels;
drop policy if exists tv_programs_read   on public.tv_programs;
drop policy if exists sports_events_read on public.sports_events;
drop policy if exists news_items_read    on public.news_items;
create policy tv_channels_read   on public.tv_channels   for select to anon, authenticated using (active);
create policy tv_programs_read   on public.tv_programs   for select to anon, authenticated using (true);
create policy sports_events_read on public.sports_events for select to anon, authenticated using (true);
create policy news_items_read    on public.news_items    for select to anon, authenticated using (true);

-- ---------- Lecture par le site (une seule requête chacune, données compactes) ----------
-- Programme TV : de « maintenant − 2 h » à la fin de demain (heure de Paris).
-- programs : [index_chaîne, début_epoch, fin_epoch, titre, sous-titre, catégorie, description courte]
create or replace function public.tv_guide()
returns jsonb language sql stable security definer set search_path = public as $$
  with win as (
    select now() - interval '2 hours' as lo,
           (((now() at time zone 'Europe/Paris')::date + 2)::timestamp at time zone 'Europe/Paris') as hi
  ), ch as (
    select c.id, c.name, c.logo_url, row_number() over (order by c.sort, c.name) - 1 as idx
    from tv_channels c where c.active
  ), pr as (
    select ch.idx, p.start_at, p.end_at, p.title, p.subtitle, p.category, left(p.description, 220) as descr
    from tv_programs p join ch on ch.id = p.channel_id, win
    where p.end_at > win.lo and p.start_at < win.hi
  )
  select jsonb_build_object(
    'channels', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'logo', logo_url) order by idx) from ch), '[]'::jsonb),
    'programs', coalesce((select jsonb_agg(jsonb_build_array(idx, extract(epoch from start_at)::bigint, extract(epoch from end_at)::bigint, title, subtitle, category, descr) order by start_at) from pr), '[]'::jsonb),
    'updated',  (select last_success_at from sync_state where source = 'tv')
  );
$$;

-- Actualités : événements sportifs à venir (ou en cours) + sorties cinéma.
create or replace function public.actus_feed()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'sports', coalesce((
      select jsonb_agg(jsonb_build_object(
        'sport', sport, 'competition', competition, 'home', home_name, 'homeLogo', home_logo,
        'away', away_name, 'awayLogo', away_logo, 'title', title,
        'start', extract(epoch from start_at)::bigint, 'status', status, 'venue', venue) order by start_at)
      from (select * from sports_events
            where start_at > now() - interval '3 hours' and start_at < now() + interval '21 days' and status <> 'cancelled'
            order by start_at limit 300) e), '[]'::jsonb),
    'news', coalesce((
      select jsonb_agg(jsonb_build_object(
        'kind', kind, 'title', title, 'summary', left(summary, 260), 'image', image_url,
        'date', release_date, 'source', source, 'url', url) order by release_date nulls last)
      from (select * from news_items where release_date is null or release_date >= current_date - 7
            order by release_date nulls last limit 40) n), '[]'::jsonb),
    'updated', jsonb_build_object(
      'sports', (select last_success_at from sync_state where source = 'sports'),
      'movies', (select last_success_at from sync_state where source = 'movies'))
  );
$$;
revoke all on function public.tv_guide(), public.actus_feed() from public;
grant execute on function public.tv_guide(), public.actus_feed() to anon, authenticated;

-- ---------- Écriture par la fonction serveur uniquement (clé « service_role », jamais dans le site) ----------
create or replace function public.sync_replace_tv(p_channels jsonb, p_programs jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare n int; lo timestamptz;
begin
  if p_programs is null or jsonb_array_length(p_programs) = 0 then return -1; end if;   -- jamais d'écrasement par une réponse vide
  insert into tv_channels (id, name, sort, updated_at)
  select c->>'id', c->>'name', coalesce((c->>'sort')::int, 0), now() from jsonb_array_elements(p_channels) c
  on conflict (id) do update set name = excluded.name, sort = excluded.sort, updated_at = now();

  select min((p->>'start')::timestamptz) into lo from jsonb_array_elements(p_programs) p;
  if lo is not null then
    delete from tv_programs where start_at >= lo and channel_id in (select c->>'id' from jsonb_array_elements(p_channels) c);
  end if;
  insert into tv_programs (channel_id, start_at, end_at, title, subtitle, category, raw_category, description)
  select p->>'channel', (p->>'start')::timestamptz, (p->>'end')::timestamptz, left(p->>'title', 200), left(p->>'subtitle', 200),
         coalesce(p->>'category', 'autre'), left(p->>'raw_category', 120), left(p->>'description', 600)
  from jsonb_array_elements(p_programs) p
  where exists (select 1 from tv_channels c where c.id = p->>'channel') and (p->>'end')::timestamptz > (p->>'start')::timestamptz
  on conflict (channel_id, start_at) do update set end_at = excluded.end_at, title = excluded.title, subtitle = excluded.subtitle,
    category = excluded.category, raw_category = excluded.raw_category, description = excluded.description;
  get diagnostics n = row_count;
  delete from tv_programs where end_at < now() - interval '6 hours';
  return n;
end $$;

create or replace function public.sync_replace_events(p_provider text, p_events jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into sports_events (provider, sport, external_id, competition, home_name, home_logo, away_name, away_logo, title, start_at, status, venue, updated_at)
  select p_provider, e->>'sport', e->>'id', left(e->>'competition', 120), left(e->>'home', 120), e->>'home_logo', left(e->>'away', 120), e->>'away_logo',
         left(e->>'title', 200), (e->>'start')::timestamptz, coalesce(e->>'status', 'scheduled'), left(e->>'venue', 160), now()
  from jsonb_array_elements(p_events) e
  on conflict (provider, sport, external_id) do update set competition = excluded.competition, home_name = excluded.home_name,
    home_logo = excluded.home_logo, away_name = excluded.away_name, away_logo = excluded.away_logo, title = excluded.title,
    start_at = excluded.start_at, status = excluded.status, venue = excluded.venue, updated_at = now();
  get diagnostics n = row_count;
  delete from sports_events where start_at < now() - interval '2 days';
  return n;
end $$;

create or replace function public.sync_replace_news(p_kind text, p_items jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then return -1; end if;   -- jamais d'écrasement par une réponse vide
  insert into news_items (kind, external_id, title, summary, image_url, release_date, source, url, updated_at)
  select p_kind, i->>'id', left(i->>'title', 200), left(i->>'summary', 600), i->>'image', nullif(i->>'date', '')::date, i->>'source', i->>'url', now()
  from jsonb_array_elements(p_items) i
  on conflict (kind, external_id) do update set title = excluded.title, summary = excluded.summary, image_url = excluded.image_url,
    release_date = excluded.release_date, source = excluded.source, url = excluded.url, updated_at = now();
  get diagnostics n = row_count;
  delete from news_items where kind = p_kind and external_id not in (select i->>'id' from jsonb_array_elements(p_items) i);
  return n;
end $$;

-- Journal d'une synchronisation : succès (message d'erreur effacé) ou échec (les anciennes données restent affichées)
create or replace function public.sync_mark(p_source text, p_configured boolean, p_ok boolean, p_items int, p_error text, p_next_minutes int, p_requests int)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into sync_state (source, configured, last_attempt_at, last_success_at, last_error, items, next_due, requests_day, requests_count)
  values (p_source, p_configured, now(), case when p_ok then now() end, left(p_error, 400), coalesce(p_items, 0),
          now() + make_interval(mins => greatest(p_next_minutes, 1)), current_date, coalesce(p_requests, 0))
  on conflict (source) do update set
    configured = excluded.configured,
    last_attempt_at = now(),
    last_success_at = case when p_ok then now() else sync_state.last_success_at end,
    last_error = case when p_ok then null else left(p_error, 400) end,
    items = case when p_ok then excluded.items else sync_state.items end,
    next_due = excluded.next_due,
    requests_day = current_date,
    requests_count = case when sync_state.requests_day = current_date then sync_state.requests_count + coalesce(p_requests, 0) else coalesce(p_requests, 0) end;
end $$;

create or replace function public.sync_get_state()
returns setof public.sync_state language sql security definer set search_path = public as $$ select * from sync_state $$;

revoke all on function public.sync_replace_tv(jsonb, jsonb), public.sync_replace_events(text, jsonb), public.sync_replace_news(text, jsonb),
  public.sync_mark(text, boolean, boolean, int, text, int, int), public.sync_get_state() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.sync_replace_tv(jsonb, jsonb), public.sync_replace_events(text, jsonb), public.sync_replace_news(text, jsonb),
      public.sync_mark(text, boolean, boolean, int, text, int, int), public.sync_get_state() to service_role;
  end if;
end $$;
