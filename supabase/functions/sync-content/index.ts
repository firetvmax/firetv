// Supabase Edge Function « sync-content » — appelée par la planification (pg_cron) ou à la main.
// Déploiement : supabase functions deploy sync-content --no-verify-jwt   (l'accès est protégé par SYNC_SECRET)
// Secrets (jamais dans le site) : supabase secrets set SYNC_SECRET=… TV_XMLTV_URL=… APISPORTS_KEY=… (voir README)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { runSync } from './sync.ts';

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): void };

const env = (k: string) => Deno.env.get(k);
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

Deno.serve(async (req) => {
  const secret = env('SYNC_SECRET');
  if (!secret || secret.length < 16) return json({ error: 'SYNC_SECRET non configuré (16 caractères minimum)' }, 503);
  if (!safeEqual(req.headers.get('x-sync-secret') ?? '', secret)) return json({ error: 'forbidden' }, 403);
  const url = new URL(req.url);
  const db = createClient(env('SUPABASE_URL')!, env('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const all: Record<string, string | undefined> = {};
  for (const k of ['SYNC_SECRET', 'TV_XMLTV_URL', 'TV_XMLTV_AUTHORIZATION', 'TV_CHANNELS', 'TV_INTERVAL_MIN', 'APISPORTS_KEY', 'SPORTS_CONFIG', 'SPORTS_DAILY_BUDGET', 'SPORTS_INTERVAL_MIN', 'TMDB_READ_TOKEN', 'TMDB_API_KEY']) all[k] = env(k);
  try {
    const reports = await runSync(db, all, { source: url.searchParams.get('source') ?? 'all', force: url.searchParams.get('force') === '1', dry: url.searchParams.get('dry') === '1' });
    console.log(JSON.stringify(reports.map(({ sample: _s, ...r }) => r)));          // journal : jamais de secret (messages déjà nettoyés)
    return json({ ok: true, reports });
  } catch (e) {
    console.error('sync-content :', String((e as Error).message).slice(0, 300));
    return json({ ok: false, error: 'Synchronisation impossible (voir les journaux de la fonction)' }, 500);
  }
});
