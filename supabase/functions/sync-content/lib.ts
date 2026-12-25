// Fonctions pures de la synchronisation (aucun accès réseau ni base ici : facile à tester).
// Compatibles Deno (Supabase Edge Functions) et Node 22+.

export type Programme = { channel: string; start: string; end: string; title: string; subtitle: string | null; category: string; raw_category: string | null; description: string | null };
export type Channel = { id: string; name: string; sort: number };
export type SportEvent = { sport: string; id: string; competition: string | null; home: string | null; home_logo: string | null; away: string | null; away_logo: string | null; title: string | null; start: string; status: string; venue: string | null };
export type NewsItem = { id: string; title: string; summary: string | null; image: string | null; date: string | null; source: string; url: string | null };

// ---------- Utilitaires ----------
export function decodeXml(s: string): string {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
const clean = (s: string | null | undefined): string | null => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t || null; };

/** Retire toute valeur secrète d'un message avant de l'enregistrer ou de le renvoyer. */
export function redact(msg: unknown, secrets: Array<string | undefined>): string {
  let t = String(msg ?? '');
  for (const s of secrets) {
    if (!s || s.length < 6) continue;
    t = t.split(s).join('«secret»');
    for (const part of s.split(/\s+/)) if (part.length >= 8) t = t.split(part).join('«secret»');   // ex. le jeton après « Bearer »
  }
  return t.replace(/(api[_-]?key|token|secret|authorization|apikey)=[^&\s]+/gi, '$1=«secret»').slice(0, 400);
}

/** « 20261017200000 +0200 » → ISO UTC. Sans fuseau, la norme XMLTV impose l'UTC. */
export function parseXmltvDate(v: string | null | undefined): string | null {
  const m = String(v ?? '').trim().match(/^(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?(\d{2})?\s*([+-]\d{4}|Z)?$/);
  if (!m) return null;
  const [, y, mo, d, h = '00', mi = '00', se = '00', tz = '+0000'] = m;
  const off = tz === 'Z' ? 0 : (tz[0] === '-' ? -1 : 1) * (parseInt(tz.slice(1, 3), 10) * 60 + parseInt(tz.slice(3, 5), 10));
  const t = Date.UTC(+y, +mo - 1, +d, +h, +mi, +se) - off * 60000;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

// ---------- Catégories du Programme TV ----------
const CATS: Array<[string, RegExp]> = [
  ['sport', /\b(sport|football|foot|rugby|tennis|basket|cyclisme|formule 1|f1|moto|golf|handball|volley|boxe|mma|ufc|athl[ée]tisme|natation|équitation|jeux olympiques|ligue des champions|top 14|ligue 1)\b/i],
  ['jeunesse', /\b(jeunesse|enfant|dessin|anim[ée]|animation|cartoon|ados?)\b/i],
  ['documentaire', /\b(documentaire|docu|reportage|histoire|nature|découverte|science)\b/i],
  ['information', /\b(information|info|journal|actualit[ée]|jt|météo|débat|politique|magazine d'information)\b/i],
  ['serie', /\b(s[ée]rie|feuilleton|soap|sitcom|saga|mini-?s[ée]rie)\b/i],
  ['film', /\b(film|cin[ée]ma|t[ée]l[ée]film|long[- ]m[ée]trage|court[- ]m[ée]trage|western|thriller|com[ée]die)\b/i],
  ['divertissement', /\b(divertissement|jeu|jeux|vari[ée]t[ée]s?|talk|t[ée]l[ée]-?r[ée]alit[ée]|r[ée]alit[ée]|[ée]mission|concert|musique|humour|spectacle|magazine|cuisine)\b/i],
];
export function normalizeCategory(raw: string | null | undefined): string {
  const t = String(raw ?? '');
  for (const [k, re] of CATS) if (re.test(t)) return k;
  return 'autre';
}

// ---------- XMLTV ----------
function firstTag(block: string, tag: string): string | null {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i');
  const m = block.match(re);
  return m ? clean(decodeXml(m[1])) : null;
}
function allTags(block: string, tag: string): string[] {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'gi');
  const out: string[] = []; let m;
  while ((m = re.exec(block))) { const t = clean(decodeXml(m[1])); if (t) out.push(t); }
  return out;
}
function attr(tagOpen: string, name: string): string | null {
  const m = tagOpen.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? decodeXml(m[2] ?? m[3] ?? '') : null;
}

/**
 * Lit un fichier XMLTV. Ne garde que la fenêtre [from, to] et, si `only` est fourni, que ces chaînes (dans cet ordre).
 * Analyse par balayage (rapide, mémoire stable) : un fichier de plusieurs dizaines de Mo reste exploitable.
 */
export function parseXmltv(xml: string, opts: { from: Date; to: Date; only?: string[] }): { channels: Channel[]; programs: Programme[]; skipped: number } {
  const only = opts.only && opts.only.length ? opts.only : null;
  const names = new Map<string, string>(); const order: string[] = [];
  const chRe = /<channel\s([^>]*)>([\s\S]*?)<\/channel>/gi; let m;
  while ((m = chRe.exec(xml))) {
    const id = attr(' ' + m[1], 'id');
    if (!id) continue;
    names.set(id, firstTag(m[2], 'display-name') ?? id); order.push(id);
  }
  const programs: Programme[] = []; let skipped = 0; const used = new Set<string>();
  const prRe = /<programme\s([^>]*)>([\s\S]*?)<\/programme>/gi;
  while ((m = prRe.exec(xml))) {
    const open = ' ' + m[1];
    const ch = attr(open, 'channel'); const st = parseXmltvDate(attr(open, 'start')); let en = parseXmltvDate(attr(open, 'stop'));
    if (!ch || !st || (only && !only.includes(ch))) { if (ch && st) continue; skipped++; continue; }
    if (!en) en = new Date(new Date(st).getTime() + 30 * 60000).toISOString();     // sans heure de fin : 30 min par défaut
    if (new Date(en) <= opts.from || new Date(st) >= opts.to) continue;
    if (new Date(en) <= new Date(st)) { skipped++; continue; }
    const body = m[2];
    const title = firstTag(body, 'title'); if (!title) { skipped++; continue; }
    const cats = allTags(body, 'category'); const raw = cats.length ? cats.join(' · ') : null;
    programs.push({ channel: ch, start: st, end: en, title, subtitle: firstTag(body, 'sub-title'), category: normalizeCategory(raw), raw_category: raw, description: firstTag(body, 'desc') });
    used.add(ch);
  }
  const ids = (only ?? order).filter((id) => used.has(id));
  return { channels: ids.map((id, i) => ({ id, name: names.get(id) ?? id, sort: i })), programs, skipped };
}

// ---------- API-Sports (football, basket, rugby, MMA, Formule 1) ----------
// Les formes de réponse ci-dessous suivent la documentation d'API-Sports ; tout élément inattendu est ignoré (et compté).
const iso = (v: unknown): string | null => { const d = new Date(String(v ?? '')); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };
const str = (v: unknown): string | null => { const t = String(v ?? '').trim(); return t || null; };
export function mapStatus(short: string | null | undefined): string {
  const s = String(short ?? '').toUpperCase();
  if (['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE', 'Q1', 'Q2', 'Q3', 'Q4', 'OT', 'BT', 'INT', 'IN', 'R1', 'R2', 'R3', 'R4', 'R5'].includes(s)) return 'live';
  if (['FT', 'AET', 'PEN', 'AWD', 'WO', 'FIN', 'FINISHED', 'AOT', 'EOR', 'ENDED'].includes(s)) return 'finished';
  if (['PST', 'SUSP', 'POSTPONED', 'DELAYED'].includes(s)) return 'postponed';
  if (['CANC', 'ABD', 'CANCELLED', 'CANCELED'].includes(s)) return 'cancelled';
  return 'scheduled';
}
type Any = Record<string, any>;
export function mapFootball(resp: Any): { events: SportEvent[]; skipped: number } {
  const events: SportEvent[] = []; let skipped = 0;
  for (const r of (resp?.response ?? []) as Any[]) {
    const start = iso(r?.fixture?.date); const id = str(r?.fixture?.id);
    if (!start || !id || !r?.teams?.home?.name || !r?.teams?.away?.name) { skipped++; continue; }
    events.push({ sport: 'football', id, competition: str(r?.league?.name), home: str(r.teams.home.name), home_logo: str(r.teams.home.logo), away: str(r.teams.away.name), away_logo: str(r.teams.away.logo), title: null, start, status: mapStatus(r?.fixture?.status?.short), venue: [str(r?.fixture?.venue?.name), str(r?.fixture?.venue?.city)].filter(Boolean).join(', ') || null });
  }
  return { events, skipped };
}
/** Basket et rugby : même forme (« games »), filtrable par nom de compétition. */
export function mapGames(resp: Any, sport: 'basketball' | 'rugby', nameFilter?: RegExp | null): { events: SportEvent[]; skipped: number } {
  const events: SportEvent[] = []; let skipped = 0;
  for (const r of (resp?.response ?? []) as Any[]) {
    const comp = str(r?.league?.name); const start = iso(r?.date ?? (r?.timestamp ? r.timestamp * 1000 : null)); const id = str(r?.id);
    if (nameFilter && !(comp && nameFilter.test(comp))) continue;
    if (!start || !id || !r?.teams?.home?.name || !r?.teams?.away?.name) { skipped++; continue; }
    events.push({ sport, id, competition: comp, home: str(r.teams.home.name), home_logo: str(r.teams.home.logo), away: str(r.teams.away.name), away_logo: str(r.teams.away.logo), title: null, start, status: mapStatus(r?.status?.short), venue: null });
  }
  return { events, skipped };
}
export function mapFormula1(resp: Any): { events: SportEvent[]; skipped: number } {
  const events: SportEvent[] = []; let skipped = 0;
  for (const r of (resp?.response ?? []) as Any[]) {
    const start = iso(r?.date); const id = str(r?.id); const type = String(r?.type ?? '');
    if (!start || !id) { skipped++; continue; }
    if (type && !/^(race|sprint|qualifying)/i.test(type)) continue;       // on garde course, sprint et qualifications
    const gp = str(r?.competition?.name) ?? 'Grand Prix';
    const label = /^race/i.test(type) || !type ? gp : `${gp} — ${/^sprint/i.test(type) ? 'Sprint' : 'Qualifications'}`;
    events.push({ sport: 'formula1', id, competition: 'Formule 1', home: null, home_logo: null, away: null, away_logo: null, title: label, start, status: mapStatus(r?.status), venue: [str(r?.circuit?.name), str(r?.competition?.location?.city)].filter(Boolean).join(', ') || null });
  }
  return { events, skipped };
}
export function mapMma(resp: Any): { events: SportEvent[]; skipped: number } {
  const events: SportEvent[] = []; let skipped = 0;
  for (const r of (resp?.response ?? []) as Any[]) {
    const start = iso(r?.date ?? (r?.timestamp ? r.timestamp * 1000 : null)); const id = str(r?.id);
    const a = str(r?.fighters?.first?.name); const b = str(r?.fighters?.second?.name);
    if (!start || !id || !a || !b) { skipped++; continue; }
    if (r?.is_main === false) continue;                                     // combats principaux uniquement (lisibilité)
    events.push({ sport: 'mma', id, competition: str(r?.slug) ?? str(r?.category) ?? 'MMA', home: a, home_logo: str(r?.fighters?.first?.logo), away: b, away_logo: str(r?.fighters?.second?.logo), title: null, start, status: mapStatus(r?.status?.short), venue: null });
  }
  return { events, skipped };
}

// ---------- TMDB (sorties cinéma — facultatif) ----------
export function mapTmdbUpcoming(resp: Any, imageBase = 'https://image.tmdb.org/t/p/w342'): { items: NewsItem[]; skipped: number } {
  const items: NewsItem[] = []; let skipped = 0;
  for (const r of (resp?.results ?? []) as Any[]) {
    const id = str(r?.id); const title = str(r?.title); const date = str(r?.release_date);
    if (!id || !title || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { skipped++; continue; }
    items.push({ id, title, summary: str(r?.overview), image: r?.poster_path ? imageBase + r.poster_path : null, date, source: 'TMDB', url: `https://www.themoviedb.org/movie/${id}` });
  }
  return { items, skipped };
}

// ---------- Planification ----------
/** Saison de football : démarre en juillet. */
export function footballSeason(d: Date): number { return d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; }
export function basketSeason(d: Date): string { const y = footballSeason(d); return `${y}-${y + 1}`; }
export function isoDay(d: Date): string { return d.toISOString().slice(0, 10); }
export function addDays(d: Date, n: number): Date { return new Date(d.getTime() + n * 86400000); }
