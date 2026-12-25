// Cœur de la synchronisation : récupère les sources autorisées, nettoie, enregistre dans la base.
// Aucune dépendance Deno ici (testable sous Node). Les secrets viennent UNIQUEMENT des variables d'environnement serveur.
import { addDays, basketSeason, footballSeason, isoDay, mapFootball, mapFormula1, mapGames, mapMma, mapTmdbUpcoming, parseXmltv, redact } from './lib.ts';
import type { NewsItem, SportEvent } from './lib.ts';

export type Db = { rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: any; error: { message: string } | null }> };
export type Env = Record<string, string | undefined>;
export type SourceReport = { source: string; status: 'skipped_not_due' | 'not_configured' | 'ok' | 'error' | 'budget'; items?: number; skipped?: number; warnings?: string[]; error?: string; sample?: unknown[] };
type Opts = { source?: string; force?: boolean; dry?: boolean; now?: Date; fetchFn?: typeof fetch };

const MAX_XML_BYTES = 80 * 1024 * 1024;
const secretsOf = (env: Env) => [env.APISPORTS_KEY, env.TMDB_READ_TOKEN, env.TMDB_API_KEY, env.TV_XMLTV_URL, env.TV_XMLTV_AUTHORIZATION, env.SYNC_SECRET];

async function fetchRetry(f: typeof fetch, url: string, init: RequestInit = {}, timeoutMs = 20000): Promise<Response> {
  let last: unknown;
  for (let i = 0; i < 2; i++) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await f(url, { ...init, signal: ac.signal });
      if (r.status >= 500 && i === 0) { last = new Error(`HTTP ${r.status}`); await new Promise((ok) => setTimeout(ok, 1500)); continue; }
      return r;
    } catch (e) { last = e; if (i === 0) await new Promise((ok) => setTimeout(ok, 1500)); } finally { clearTimeout(t); }
  }
  throw last instanceof Error ? last : new Error('Réseau indisponible');
}

async function readXml(r: Response): Promise<string> {
  const len = Number(r.headers.get('content-length') ?? 0);
  if (len > MAX_XML_BYTES) throw new Error('Fichier XMLTV trop volumineux : utilisez un flux limité à vos chaînes.');
  let buf = new Uint8Array(await r.arrayBuffer());
  if (buf.length > MAX_XML_BYTES) throw new Error('Fichier XMLTV trop volumineux : utilisez un flux limité à vos chaînes.');
  if (buf[0] === 0x1f && buf[1] === 0x8b) {                                 // gzip
    const ds = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')));
    buf = new Uint8Array(await ds.arrayBuffer());
  }
  const head = new TextDecoder('latin1').decode(buf.slice(0, 200));
  const enc = (head.match(/encoding\s*=\s*["']([\w-]+)["']/i) || [])[1] || 'utf-8';
  try { return new TextDecoder(enc).decode(buf); } catch { return new TextDecoder('utf-8').decode(buf); }
}

// ---------- Programme TV (flux XMLTV autorisé, configuré par TV_XMLTV_URL) ----------
async function syncTv(db: Db, env: Env, o: Required<Pick<Opts, 'now'>> & Opts, f: typeof fetch): Promise<{ rep: SourceReport; nextMin: number; requests: number }> {
  const interval = Number(env.TV_INTERVAL_MIN) || 720;                       // 2 fois par jour
  const url = env.TV_XMLTV_URL!;
  const headers: Record<string, string> = { 'user-agent': 'firetv-sync/1.0', accept: 'application/xml,text/xml,application/gzip,*/*' };
  if (env.TV_XMLTV_AUTHORIZATION) headers.authorization = env.TV_XMLTV_AUTHORIZATION;
  const r = await fetchRetry(f, url, { headers });
  if (!r.ok) throw new Error(`Source programme TV : HTTP ${r.status}`);
  const xml = await readXml(r);
  const only = (env.TV_CHANNELS || '').split(',').map((x) => x.trim()).filter(Boolean);
  const { channels, programs, skipped } = parseXmltv(xml, { from: addDays(o.now, -0.125), to: addDays(o.now, 2.1), only });
  if (!programs.length) throw new Error('Flux XMLTV sans programme exploitable pour la période (chaînes absentes ou flux vide).');
  if (!o.dry) { const { error } = await db.rpc('sync_replace_tv', { p_channels: channels, p_programs: programs }); if (error) throw new Error(error.message); }
  return { rep: { source: 'tv', status: 'ok', items: programs.length, skipped, sample: programs.slice(0, 2) }, nextMin: interval, requests: 1 };
}

// ---------- Sports (API-Sports : une seule clé pour football, basket, rugby, MMA, F1) ----------
type SportsItem = { sport: 'football' | 'basketball' | 'rugby' | 'mma' | 'formula1'; league?: number; season?: string | number; days?: number; nameFilter?: string };
export const DEFAULT_SPORTS: SportsItem[] = [
  ...[61, 62, 66, 2, 3, 39, 140, 135, 78].map((league) => ({ sport: 'football' as const, league })),  // L1, L2, Coupe de France, C1, C3, PL, Liga, Serie A, Bundesliga
  { sport: 'basketball', league: 12 }, { sport: 'basketball', league: 120 },                          // NBA, Euroligue
  { sport: 'formula1' },
  { sport: 'rugby', days: 3, nameFilter: 'top 14|pro d2|six nations|champions cup|challenge cup|rugby championship|world cup' },
  { sport: 'mma', days: 5 },
];
const HOSTS: Record<string, string> = { football: 'v3.football.api-sports.io', basketball: 'v1.basketball.api-sports.io', rugby: 'v1.rugby.api-sports.io', mma: 'v1.mma.api-sports.io', formula1: 'v1.formula-1.api-sports.io' };

function planSports(env: Env, now: Date): Array<{ label: string; url: string; map: (j: any) => { events: SportEvent[]; skipped: number }; windowed: boolean }> {
  let cfg: SportsItem[] = DEFAULT_SPORTS;
  if (env.SPORTS_CONFIG) { try { const j = JSON.parse(env.SPORTS_CONFIG); if (Array.isArray(j)) cfg = j; } catch { throw new Error('SPORTS_CONFIG : JSON invalide'); } }
  const out: ReturnType<typeof planSports> = [];
  const from = isoDay(addDays(now, -1)); const to = isoDay(addDays(now, 14));
  for (const it of cfg) {
    const base = `https://${HOSTS[it.sport]}`;
    if (!HOSTS[it.sport]) continue;
    if (it.sport === 'football') out.push({ label: `football:${it.league}`, url: `${base}/fixtures?league=${it.league}&season=${it.season ?? footballSeason(now)}&from=${from}&to=${to}`, map: mapFootball, windowed: false });
    else if (it.sport === 'basketball') out.push({ label: `basketball:${it.league}`, url: `${base}/games?league=${it.league}&season=${it.season ?? basketSeason(now)}`, map: (j) => mapGames(j, 'basketball'), windowed: true });
    else if (it.sport === 'formula1') out.push({ label: 'formula1', url: `${base}/races?season=${it.season ?? now.getUTCFullYear()}`, map: mapFormula1, windowed: true });
    else {
      const re = it.nameFilter ? new RegExp(it.nameFilter, 'i') : null;
      for (let d = 0; d < (it.days ?? 3); d++) {
        const day = isoDay(addDays(now, d));
        if (it.sport === 'rugby') out.push({ label: `rugby:${day}`, url: `${base}/games?date=${day}`, map: (j) => mapGames(j, 'rugby', re), windowed: false });
        else out.push({ label: `mma:${day}`, url: `${base}/fights?date=${day}`, map: mapMma, windowed: false });
      }
    }
  }
  return out;
}

async function syncSports(db: Db, env: Env, o: Required<Pick<Opts, 'now'>> & Opts, f: typeof fetch, usedToday: number): Promise<{ rep: SourceReport; nextMin: number; requests: number }> {
  const plan = planSports(env, o.now);
  const budget = Number(env.SPORTS_DAILY_BUDGET) || 90;
  if (usedToday + plan.length > budget) return { rep: { source: 'sports', status: 'budget', error: `Budget de requêtes du jour atteint (${usedToday}/${budget})` }, nextMin: 180, requests: 0 };
  const key = env.APISPORTS_KEY!; const warnings: string[] = [];
  const all = new Map<string, SportEvent>(); let skipped = 0; let okCalls = 0; let requests = 0;
  const lo = addDays(o.now, -0.125).getTime(); const hi = addDays(o.now, 21).getTime();
  for (const p of plan) {
    requests++;
    try {
      const r = await fetchRetry(f, p.url, { headers: { 'x-apisports-key': key, accept: 'application/json' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      const errs = j?.errors; if (errs && (Array.isArray(errs) ? errs.length : Object.keys(errs).length)) throw new Error('réponse en erreur : ' + redact(JSON.stringify(errs), [key]).slice(0, 120));
      const { events, skipped: sk } = p.map(j); skipped += sk; okCalls++;
      for (const e of events) { const t = new Date(e.start).getTime(); if (p.windowed && (t < lo || t > hi)) continue; all.set(`${e.sport}:${e.id}`, e); }
    } catch (e) { warnings.push(`${p.label} : ${redact((e as Error).message, secretsOf(env))}`); }
  }
  if (!okCalls) throw new Error('Aucune requête sports n’a abouti — ' + warnings.slice(0, 3).join(' ; '));
  const events = [...all.values()];
  if (!o.dry) { const { error } = await db.rpc('sync_replace_events', { p_provider: 'api-sports', p_events: events }); if (error) throw new Error(error.message); }
  const near = events.some((e) => { const t = new Date(e.start).getTime(); return e.status !== 'finished' && t > o.now.getTime() - 2 * 3600e3 && t < o.now.getTime() + 3 * 3600e3; });
  return { rep: { source: 'sports', status: 'ok', items: events.length, skipped, warnings, sample: events.slice(0, 2) }, nextMin: near ? 60 : (Number(env.SPORTS_INTERVAL_MIN) || 360), requests };
}

// ---------- Sorties cinéma (TMDB — facultatif ; licence commerciale à valider auprès de TMDB) ----------
async function syncMovies(db: Db, env: Env, o: Required<Pick<Opts, 'now'>> & Opts, f: typeof fetch): Promise<{ rep: SourceReport; nextMin: number; requests: number }> {
  const headers: Record<string, string> = { accept: 'application/json' }; let url = 'https://api.themoviedb.org/3/movie/upcoming?language=fr-FR&region=FR&page=1';
  if (env.TMDB_READ_TOKEN) headers.authorization = `Bearer ${env.TMDB_READ_TOKEN}`; else url += `&api_key=${encodeURIComponent(env.TMDB_API_KEY!)}`;
  const r = await fetchRetry(f, url, { headers });
  if (!r.ok) throw new Error(`TMDB : HTTP ${r.status}`);
  const { items, skipped } = mapTmdbUpcoming(await r.json());
  const keepFrom = isoDay(addDays(o.now, -7));
  const list: NewsItem[] = items.filter((i) => (i.date ?? '') >= keepFrom).map((i) => ({ ...i, kind: 'movie' } as NewsItem));
  if (!o.dry) { const { error } = await db.rpc('sync_replace_news', { p_kind: 'movie', p_items: list }); if (error) throw new Error(error.message); }
  return { rep: { source: 'movies', status: 'ok', items: list.length, skipped, sample: list.slice(0, 2) }, nextMin: 1440, requests: 1 };
}

// ---------- Orchestration ----------
export async function runSync(db: Db, env: Env, opts: Opts = {}): Promise<SourceReport[]> {
  const now = opts.now ?? new Date(); const f = opts.fetchFn ?? fetch;
  const o = { ...opts, now };
  const wanted = (opts.source && opts.source !== 'all') ? [opts.source] : ['tv', 'sports', 'movies'];
  const st = await db.rpc('sync_get_state'); if (st.error) throw new Error('Base inaccessible : ' + st.error.message);
  const state = new Map<string, any>((st.data ?? []).map((r: any) => [r.source, r]));
  const configured: Record<string, boolean> = { tv: !!env.TV_XMLTV_URL, sports: !!env.APISPORTS_KEY, movies: !!(env.TMDB_READ_TOKEN || env.TMDB_API_KEY) };
  const reports: SourceReport[] = [];
  for (const source of wanted) {
    if (!(source in configured)) continue;
    if (!configured[source]) {
      if (!opts.dry) await db.rpc('sync_mark', { p_source: source, p_configured: false, p_ok: false, p_items: 0, p_error: 'Source non configurée (clé ou adresse manquante)', p_next_minutes: 1440, p_requests: 0 });
      reports.push({ source, status: 'not_configured' }); continue;
    }
    const s = state.get(source);
    if (!opts.force && s?.next_due && new Date(s.next_due) > now) { reports.push({ source, status: 'skipped_not_due' }); continue; }
    const usedToday = s?.requests_day === isoDay(now) ? Number(s.requests_count) : 0;
    try {
      const res = source === 'tv' ? await syncTv(db, env, o, f) : source === 'sports' ? await syncSports(db, env, o, f, usedToday) : await syncMovies(db, env, o, f);
      if (!opts.dry) await db.rpc('sync_mark', { p_source: source, p_configured: true, p_ok: res.rep.status === 'ok', p_items: res.rep.items ?? 0, p_error: res.rep.status === 'ok' ? null : res.rep.error ?? null, p_next_minutes: res.nextMin, p_requests: res.requests });
      reports.push(res.rep);
    } catch (e) {
      const msg = redact((e as Error).message, secretsOf(env));
      // Échec : les dernières données valides restent affichées ; on réessaie plus tard (progressif : 30 min → 2 h)
      const prevFails = s?.last_error ? 1 : 0;
      if (!opts.dry) await db.rpc('sync_mark', { p_source: source, p_configured: true, p_ok: false, p_items: 0, p_error: msg, p_next_minutes: prevFails ? 120 : 30, p_requests: 0 });
      reports.push({ source, status: 'error', error: msg });
    }
  }
  return reports;
}
