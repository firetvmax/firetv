'use strict';
window.SITE = 'manager';
/* =====================================================================
   FireTV — noyau commun (Boutique + Manager, Supabase)
   ===================================================================== */


/* ---------- Gabarits sûrs ---------- */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
const esc = (v) => String(v).replace(/[&<>"'`]/g, (c) => ESC[c]);
function rv(v) {
  if (v === null || v === undefined || v === false) return '';
  if (v instanceof Safe) return v.s;
  if (Array.isArray(v)) return v.map(rv).join('');
  return esc(v);
}
function h(strings, ...vals) { let o = strings[0]; for (let i = 0; i < vals.length; i++) o += rv(vals[i]) + strings[i + 1]; return new Safe(o); }
const raw = (s) => new Safe(String(s ?? ''));
const nl2br = (t) => (t ? raw(String(t).split(/\r?\n\r?\n/).map((p) => `<p>${esc(p).replace(/\r?\n/g, '<br>')}</p>`).join('')) : '');
const chk = (c) => (c ? raw(' checked') : '');
const sel = (a, b) => (String(a ?? '') === String(b ?? '') ? raw(' selected') : '');

/* ---------- Icônes ---------- */
const ICONS = {
  tv: '<rect x="2.5" y="5" width="19" height="12.5" rx="2"/><path d="M8 21h8M12 17.5V21M9 2.5l3 2.5 3-2.5"/>',
  stick: '<rect x="3" y="9" width="13" height="6" rx="1.6"/><path d="M16 11h3.5a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1-1.5 1.5H16"/><circle cx="7" cy="12" r="1"/>',
  android: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M4 16h16M10 18.5h4"/><path d="M9 8.5l1.5 1.5L9 11.5M13 11.5h2"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  tablet: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  laptop: '<rect x="4.5" y="4.5" width="15" height="10.5" rx="1.5"/><path d="M2 19h20l-1.5-4h-17z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  playCircle: '<circle cx="12" cy="12" r="9.5"/><path d="M10 8.5v7l6-3.5z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.3 2.2 3.8 5"/>',
  bag: '<path d="M5 7.5h14l-1 13H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8 20 3M16.5 6.5 19 9M14.5 8.5l2 2"/>',
  shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  bolt: '<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.5"/>',
  mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  call: '<path d="M5 3.5h3.5l2 5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5 5 2V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M4 18.5V6a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 6v8a2.5 2.5 0 0 1-2.5 2.5H8z"/><path d="M8.5 9h7M8.5 12.5h4.5"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 4"/><path d="M12 17.2v.1"/>',
  book: '<path d="M4 4.5A2 2 0 0 1 6 2.5h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 20.5a2 2 0 0 0 2 1h13v-3"/><path d="M8.5 7h6"/>',
  home: '<path d="M3 11 12 3.5 21 11"/><path d="M5.5 9.5V20.5h13V9.5"/><path d="M10 20.5v-6h4v6"/>',
  menu: '<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  logout: '<path d="M9.5 20.5H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h4.5"/><path d="M16 16.5 20.5 12 16 7.5M20.5 12H9.5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
  trend: '<path d="M3.5 17.5l5.5-6 4 3.5 7.5-8.5"/><path d="M15 6.5h5.5V12"/>',
  chart: '<path d="M3.5 20.5h17"/><path d="M6.5 16.5v-5M11 16.5v-9M15.5 16.5v-6.5M20 16.5V5"/>',
  list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><circle cx="4.5" cy="6.5" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17.5" r="1"/>',
  box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  file: '<path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5M9 12h6M9 16h6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5"/>',
  arrowRight: '<path d="M4 12h15.5M14 6.5l5.5 5.5-5.5 5.5"/>',
  arrowDown: '<path d="M12 4v15.5M6.5 14l5.5 5.5 5.5-5.5"/>',
  arrowUp: '<path d="M12 20V4.5M6.5 10 12 4.5l5.5 5.5"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  arrowLeft: '<path d="M20 12H4.5M10 6.5 4.5 12l5.5 5.5"/>',
  chevronRight: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  chevronDown: '<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  chevronUp: '<path d="m5.5 15 6.5-6.5 6.5 6.5"/>',
  alert: '<path d="M12 3 2 20.5h20z"/><path d="M12 9.5v5M12 17.5v.1"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.8L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.8l2.2-2.3"/><path d="M20.5 20.5v-5h-5"/>',
  plus: '<path d="M12 4.5v15M4.5 12h15"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4h5v2.5M6 6.5l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="11" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 2.5v5M16 2.5v5"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.8 3.8 6 3.8 9.5S14.6 18.7 12 21.5C9.4 18.7 8.2 15.5 8.2 12S9.4 5.3 12 2.5z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m21 16-5-5-9 9"/>',
  inbox: '<path d="M3 13.5 5.5 4.5h13l2.5 9v6H3z"/><path d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5M12 7.5V12l3 2"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  download: '<path d="M12 3.5v12M7 10.5l5 5 5-5M4 20.5h16"/>',
  filter: '<path d="M3.5 5h17l-6.5 8v6l-4 2v-8z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  tiktok: '<path d="M14 3.5v11.5a3.75 3.75 0 1 1-3.75-3.75"/><path d="M14 3.5c.4 2.6 2.2 4.4 5 4.6"/>',
  facebook: '<path d="M14.5 21v-7.5h2.8l.5-3.2h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V4a17 17 0 0 0-2.5-.2c-2.6 0-4.1 1.5-4.1 4.2v2.3H8.5v3.2h2.8V21"/>',
  camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11.5H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
};
const DEVICE_ICONS = ['tv', 'stick', 'android', 'phone', 'tablet', 'laptop', 'globe', 'box', 'playCircle'];
const icon = (n, cls = '') => raw(`<svg class="i ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.tv}</svg>`);

/* ---------- Formats ---------- */
const TZ = 'Europe/Paris';
const moneyFmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const money = (c) => moneyFmt.format((Number(c) || 0) / 100);
const fD = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
const fDT = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fKey = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const fShort = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: '2-digit', month: '2-digit' });
const fLong = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
const fMonth = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, month: 'short', year: '2-digit' });
const date = (iso) => (iso ? fD.format(new Date(iso)) : '—');
const dateTime = (iso) => (iso ? fDT.format(new Date(iso)) : '—');
const dayKey = (d) => fKey.format(d instanceof Date ? d : new Date(d));
const daysLeft = (iso) => (iso ? Math.ceil((new Date(iso) - Date.now()) / 86400000) : null);
const nowIso = () => new Date().toISOString();
const DAY = 86400000;
function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'element';
}
function toCents(v) { const n = Number(String(v || '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null; }
const centsInput = (c) => (Number(c || 0) / 100).toFixed(2).replace('.', ',');
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || ''));
const uid = () => (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : Math.random().toString(36).slice(2, 18));
function mask(s) { if (!s) return ''; if (s.length <= 3) return '•••'; return s.slice(0, 2) + '•'.repeat(Math.min(8, s.length - 3)) + s.slice(-1); }
function inputDateToIso(v, end = false) { return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? new Date(`${v}T${end ? '23:59:00' : '00:00:00'}Z`).toISOString() : null; }

const ORDER_STATUS = {
  pending: { label: 'En attente', tone: 'warn' }, paid: { label: 'Payée', tone: 'info' }, preparing: { label: 'En préparation', tone: 'violet' },
  active: { label: 'Active', tone: 'ok' }, expired: { label: 'Expirée', tone: 'muted' }, cancelled: { label: 'Annulée', tone: 'danger' },
};
const ACCESS_STATUS = {
  available: { label: 'Disponible', tone: 'info' }, assigned: { label: 'Attribué', tone: 'violet' }, active: { label: 'Actif', tone: 'ok' },
  expired: { label: 'Expiré', tone: 'muted' }, suspended: { label: 'Suspendu', tone: 'danger' },
};
const SUB_STATUS = { active: { label: 'Actif', tone: 'ok' }, suspended: { label: 'Suspendu', tone: 'danger' }, expired: { label: 'Expiré', tone: 'muted' }, cancelled: { label: 'Annulé', tone: 'danger' } };
const CUSTOMER_STATUS = { active: { label: 'Actif', tone: 'ok' }, suspended: { label: 'Suspendu', tone: 'danger' } };
/* Commande en attente : « À confirmer » tant que le client n'a pas envoyé sa demande (WhatsApp / Snapchat), puis « Demande envoyée » */
const orderBadge = (o) => (o.status === 'pending'
  ? h`<span class="badge tone-${o.requestSentAt ? 'info' : 'warn'}">${o.requestSentAt ? 'Demande envoyée' : 'À confirmer'}</span>`
  : badge(ORDER_STATUS, o.status));
const badge = (map, st) => h`<span class="badge tone-${(map[st] || {}).tone || 'muted'}">${(map[st] || {}).label || st}</span>`;


/* ---------- Stockage navigateur (confort uniquement) ---------- */
const local = {
  get(k) { try { return window.localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { if (v === null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); } catch { /* indisponible */ } },
};

const DEFAULT_SETTINGS = {
  'hero.eyebrow': 'Télévision & streaming premium',
  'hero.title': 'VOTRE DIVERTISSEMENT, PARTOUT.',
  'hero.subtitle': 'Vos programmes sur Smart TV, Fire Stick, Android, iPhone et iPad.',
  'offers.title': 'NOS OFFRES', 'offers.subtitle': 'Choisissez la formule qui vous correspond. Activation suivie par notre équipe.',
  'devices.title': 'COMPATIBLE AVEC VOS ÉCRANS', 'devices.subtitle': 'Regardez sur l’appareil de votre choix, à la maison ou en déplacement.',
  'install.title': 'INSTALLATION', 'install.subtitle': 'Choisissez votre appareil et suivez le guide pas à pas.',
  'contact.email': '', 'contact.phone': '', 'contact.whatsapp': '+33 7 56 84 13 60', 'brand.logo': '', 'contact.snapchat': 'firetv.store', 'contact.hours': '', 'social.instagram': '', 'social.tiktok': '', 'social.facebook': '',
  'contact.intro': 'Une question sur une offre, une commande ou une installation ? Écrivez-nous.',
  'payment.instructions': '1. Choisissez votre moyen de paiement.\n2. Cliquez sur « Envoyer ma demande » : WhatsApp s’ouvre automatiquement avec votre commande déjà remplie.\n3. Envoyez simplement ce message à FireTV. Notre équipe vous répond pour finaliser le paiement.\n4. Pas de WhatsApp ? Envoyez-nous directement un message sur Snapchat : firetv.store.',
  'payment.methods': '', 'checkout.players': 'Smarters Player Lite\niRON TV Max\nPeu importe / Je ne sais pas', 'install.devices': 'iphone-ipad\nandroid\nfire-stick', 'legal.mentions': '', 'legal.terms': '', 'legal.privacy': '', 'footer.tagline': 'Votre divertissement, partout.',
};
const setting = (k) => (/^social\./.test(k) && /canalplous/i.test(String(S.settings[k] || '')) ? '' : S.settings[k] !== undefined && S.settings[k] !== null && !((k === 'contact.whatsapp' || k === 'contact.snapchat') && S.settings[k] === '') ? S.settings[k] : DEFAULT_SETTINGS[k] ?? '');

/* Page « Contenu » de la boutique : mêmes clés que la boutique */
const UNIVERS = [
  ['univ1', 'Films & séries', 'Netflix, Amazon Prime Video, Disney+, Apple TV+, HBO Max, Paramount+, Canal+, Ciné+ OCS, Universal+'],
  ['univ2', 'Sport', 'beIN Sports, Canal+ Sport, Eurosport, RMC Sport, DAZN, Ligue 1+, Sky Sports, TNT Sports, ESPN'],
  ['univ3', 'Disciplines sportives', 'Football, MMA/UFC, boxe, Formule 1, MotoGP, tennis, basketball, rugby, cyclisme, golf'],
  ['univ4', 'Télévision française', 'TF1, France 2, France 3, France 4, France 5, M6, Arte, W9, TMC, TFX, chaînes Canal+'],
  ['univ5', 'Enfants & animation', 'Gulli, Canal J, TiJi, Nickelodeon, Nickelodeon Junior, Cartoon Network, Boomerang, contenus Disney et Pixar'],
];
const CONTENT_SLOTS = 8;
const PLUS = [
  ['plus1', 'Mangas & animes', 'Contenus Crunchyroll, ADN, films d’animation et séries japonaises'],
  ['plus2', 'Documentaires', 'National Geographic, Discovery, Planète+, Histoire TV, animaux, nature, sciences, voyages'],
  ['plus3', 'Actualités', 'BFM TV, CNews, LCI, franceinfo, France 24, CNN, BBC News, Al Jazeera'],
];
const GENRES = [['action', 'Action'], ['aventure', 'Aventure'], ['comedie', 'Comédie'], ['drame', 'Drame'], ['thriller', 'Thriller'], ['policier', 'Policier'], ['horreur', 'Horreur'], ['science-fiction', 'Science-fiction'], ['fantastique', 'Fantastique'], ['romance', 'Romance'], ['animation', 'Animation'], ['anime', 'Anime'], ['documentaire', 'Documentaire'], ['historique', 'Historique'], ['guerre', 'Guerre'], ['western', 'Western'], ['famille', 'Famille'], ['jeunesse', 'Jeunesse']];
Object.assign(DEFAULT_SETTINGS, {
  'universe.title': 'NOS UNIVERS', 'universe.subtitle': 'Découvrez toutes nos catégories et explorez un monde de contenus incroyables.',
  'genres.title': 'GENRES DE FILMS ET SÉRIES', 'genres.subtitle': 'Un catalogue varié pour tous les goûts.',
  'content.note': 'Cette base présente 28 pays, mais ce n’est pas le nombre confirmé dans ton abonnement. Pour une annonce commerciale exacte, il faudra vérifier les bouquets disponibles et éviter de promettre les catalogues complets des plateformes.',
});
for (let i = 1; i <= CONTENT_SLOTS; i++) DEFAULT_SETTINGS[`page.img${i}`] = i <= 2 ? `/img/contenu/page-${i}.webp` : '';
Object.assign(DEFAULT_SETTINGS, { 'plus.title': 'PLUS DE CONTENUS', 'plus.subtitle': 'Encore plus d’univers à découvrir dans votre abonnement.', 'genres.banner': '/img/contenu/genres-banner.webp' });
[...UNIVERS, ...PLUS].forEach(([k, t, x]) => { DEFAULT_SETTINGS[`${k}.title`] = t; DEFAULT_SETTINGS[`${k}.text`] = x; DEFAULT_SETTINGS[`${k}.image`] = `/img/contenu/${k}.webp`; });
GENRES.forEach(([k]) => { DEFAULT_SETTINGS[`genre.${k}.image`] = `/img/contenu/genre-${k}.webp`; });
const CT_LISTS = {
  "univ1": ["Films & séries", "Plateformes et univers", "Netflix\nAmazon Prime Video\nDisney+\nApple TV+\nHBO Max\nParamount+\nCanal+\nCiné+\nOCS\nUniversal+"],
  "univ2": ["Sport", "Chaînes et bouquets sportifs", "beIN Sports\nCanal+ Sport\nEurosport\nRMC Sport\nDAZN\nLigue 1+\nSky Sports\nTNT Sports\nESPN"],
  "univ3": ["Disciplines sportives", "", "Football\nMMA / UFC\nBoxe\nFormule 1\nMotoGP\nTennis\nBasketball\nRugby\nCyclisme\nGolf"],
  "univ4": ["Télévision française", "", "TF1\nFrance 2\nFrance 3\nFrance 4\nFrance 5\nM6\nArte\nW9\nTMC\nTFX\nChaînes Canal+"],
  "univ5": ["Enfants & animation", "", "Gulli\nCanal J\nTiJi\nNickelodeon\nNickelodeon Junior\nCartoon Network\nBoomerang\nContenus Disney\nContenus Pixar"],
  "plus1": ["Mangas & animes", "", "Crunchyroll\nADN (Animation Digital Network)\nFilms d’animation japonais\nSéries d’animation japonaises"],
  "plus2": ["Documentaires", "", "National Geographic\nDiscovery\nPlanète+\nHistoire TV\nDocumentaires animaliers\nNature\nSciences\nVoyages"],
  "plus3": ["Actualités", "", "BFM TV\nCNews\nLCI\nfranceinfo\nFrance 24\nCNN\nBBC News\nAl Jazeera"],
  "tv-algerie": ["Algérie", "Télévision internationale", "Télévision Algérienne\nCanal Algérie\nEchorouk TV\nEchorouk News\nEnnahar TV\nSamira TV\nEl Bilad TV"],
  "tv-tunisie": ["Tunisie", "Télévision internationale", "Watania 1\nWatania 2\nEl Hiwar Ettounsi\nHannibal TV\nAttessia TV\nNessma"],
  "tv-maroc": ["Maroc", "Télévision internationale", "Al Aoula\n2M\nArryadia\nTamazight\nAl Maghribia\nMedi 1 TV"],
  "tv-belgique": ["Belgique", "Télévision internationale", "La Une\nTipik\nRTL-TVI\nRTL Club"],
  "tv-suisse": ["Suisse", "Télévision internationale", "RTS 1\nRTS 2\nSRF 1\nSRF zwei"],
  "tv-royaume-uni": ["Royaume-Uni", "Télévision internationale", "BBC\nITV\nChannel 4\nChannel 5\nSky"],
  "tv-espagne": ["Espagne", "Télévision internationale", "La 1\nLa 2\nAntena 3\nTelecinco\nlaSexta"],
  "tv-portugal": ["Portugal", "Télévision internationale", "RTP 1\nRTP 2\nRTP Internacional\nSIC\nTVI"],
  "tv-italie": ["Italie", "Télévision internationale", "Rai 1\nRai 2\nRai 3\nCanale 5\nItalia 1\nRete 4"],
  "tv-allemagne": ["Allemagne", "Télévision internationale", "Das Erste\nZDF\nRTL\nVOX\nProSieben\nSat.1"],
  "tv-turquie": ["Turquie", "Télévision internationale", "TRT\nATV\nKanal D\nShow TV\nStar TV"],
  "tv-egypte": ["Égypte", "Télévision internationale", "DMC\nCBC\nON\nAl Hayat"],
  "tv-arabie-saoudite": ["Arabie saoudite", "Télévision internationale", "Saudi TV\nAl Ekhbariya\nChaînes sportives SSC"],
  "tv-emirats": ["Émirats arabes unis", "Télévision internationale", "Dubai TV\nSama Dubai\nAbu Dhabi TV\nDubai Sports"],
  "tv-qatar": ["Qatar", "Télévision internationale", "Qatar TV\nAl Jazeera\nAl Kass"],
  "tv-liban": ["Liban", "Télévision internationale", "LBCI\nMTV Lebanon\nAl Jadeed"],
  "tv-etats-unis": ["États-Unis", "Télévision internationale", "ABC\nCBS\nNBC\nFox\nCNN\nESPN"],
  "tv-canada": ["Canada", "Télévision internationale", "ICI Radio-Canada Télé\nTVA\nTélé-Québec\nCBC\nCTV"],
  "tv-bresil": ["Brésil", "Télévision internationale", "Globo\nRecord\nSBT\nBand"],
  "tv-inde": ["Inde", "Télévision internationale", "Star Plus\nZee TV\nSony Entertainment Television\nChaînes cinéma et régionales"],
  "tv-pakistan": ["Pakistan", "Télévision internationale", "Geo TV\nARY Digital\nHum TV"],
  "tv-chine": ["Chine", "Télévision internationale", "CCTV\nCGTN\nChaînes régionales"],
  "tv-japon": ["Japon", "Télévision internationale", "NHK\nNippon TV\nTV Asahi\nFuji TV\nTV Tokyo"],
  "tv-coree-du-sud": ["Corée du Sud", "Télévision internationale", "KBS\nMBC\nSBS\ntvN"],
  "tv-senegal": ["Sénégal", "Télévision internationale", "RTS\nTFM\n2STV"],
  "tv-cote-d-ivoire": ["Côte d’Ivoire", "Télévision internationale", "RTI 1\nRTI 2\nNCI"],
  "tv-cameroun": ["Cameroun", "Télévision internationale", "CRTV\nCanal 2 International\nEquinoxe TV"],
  "tv-nigeria": ["Nigeria", "Télévision internationale", "NTA\nChannels Television\nTVC"],
};
Object.keys(CT_LISTS).forEach((k) => { DEFAULT_SETTINGS[`ctlist.${k}`] = CT_LISTS[k][2]; });
const CONTENT_IMG_KEYS = [...UNIVERS.map(([k]) => `${k}.image`), ...PLUS.map(([k]) => `${k}.image`), 'genres.banner', ...GENRES.map(([k]) => `genre.${k}.image`)];

const bySort = (a, b) => (a.sort || 0) - (b.sort || 0) || String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''));
const findBy = (list, id) => list.find((x) => x.id === id) || null;

/* ---------- Rendu ---------- */
let renderPending = false; let renderDeferred = false;
function busy() {
  const a = document.activeElement;
  const open = document.querySelector('dialog[open]');
  return !!open || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#app') && a.type !== 'checkbox');
}
function scheduleRender() {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(() => {
    renderPending = false;
    if (busy()) { renderDeferred = true; return; }
    render();
  });
}
document.addEventListener('focusout', () => setTimeout(() => { if (renderDeferred && !busy()) { renderDeferred = false; render(); } }, 150));
document.addEventListener('close', () => setTimeout(() => { if (renderDeferred && !busy()) { renderDeferred = false; render(); } }, 50), true);

function flash(type, message) { S.flash = { type, message, at: Date.now() }; toast(type, message); }
function toast(type, message) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.className = `toast toast-${type} show`;
  t.textContent = message;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.className = 'toast'; }, 3800);
  // Une fenêtre modale recouvre le toast : l'erreur est aussi affichée DANS la fenêtre
  const dlg = document.querySelector('dialog[open]');
  if (dlg && type === 'error') {
    let box = dlg.querySelector('.dlg-error');
    if (!box) { box = document.createElement('p'); box.className = 'dlg-error'; box.setAttribute('role', 'alert'); const body = dlg.querySelector('.modal-body') || dlg; body.insertBefore(box, body.firstChild); }
    box.textContent = message; box.scrollIntoView({ block: 'nearest' });
  }
}


/* ---------- Actions déclenchées depuis le HTML ---------- */
const ACTIONS = {};
const FORMS = {};

function formData(form) {
  const o = {};
  for (const el of form.elements) {
    if (!el.name || el.disabled) continue;
    if (el.type === 'checkbox') { if (el.checked) { if (el.dataset.multi) (o[el.name] = o[el.name] || []).push(el.value); else o[el.name] = el.value || '1'; } else if (el.dataset.multi && !o[el.name]) o[el.name] = []; continue; }
    if (el.type === 'file') { o[el.name] = el.files && el.files[0] ? el.files[0] : null; continue; }
    if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; continue; }
    o[el.name] = typeof el.value === 'string' ? el.value.trim() : el.value;
  }
  return o;
}

class UserError extends Error { constructor(m) { super(m); this.user = true; } }
/** Message d'erreur lisible (erreurs métier renvoyées par les fonctions Supabase comprises). */
function errMessage(e) {
  if (!e) return 'Une erreur est survenue. Réessayez.';
  if (e.user) return e.message;
  const m = String(e.message || '');
  if (e.code === 'P0001' || e.code === '42501') return m.replace(/^.*?ERROR:\s*/, '');
  if (e.code === '42883' || e.code === 'PGRST202' || /Could not find the function|does not exist/i.test(m)) return 'Mise à jour de la base requise : lancez une fois le fichier 02_application_commande.sql dans Supabase (SQL Editor), puis réessayez.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Connexion impossible. Vérifiez votre réseau et réessayez.';
  if (/row-level security|permission denied/i.test(m)) return 'Action refusée : vos droits ne permettent pas cette opération.';
  if (/JWT expired|invalid JWT|session/i.test(m)) return 'Session expirée. Reconnectez-vous.';
  console.error(e);
  return 'Une erreur est survenue. Réessayez.';
}
function fail(e) { flash('error', errMessage(e)); }
/** Lève une erreur si la réponse Supabase en contient une. */
function ok(res) { if (res && res.error) throw res.error; return res ? res.data : null; }

document.addEventListener('click', async (ev) => {
  const t = ev.target;
  const pwt = t.closest('[data-pw-toggle]');
  if (pwt) {
    ev.preventDefault();
    const input = pwt.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    pwt.setAttribute('aria-pressed', show ? 'true' : 'false');
    pwt.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    pwt.innerHTML = String(icon(show ? 'eyeOff' : 'eye'));
    return;
  }
  const go = t.closest('[data-go]');
  if (go && (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1)) return; // ouverture dans un nouvel onglet
  if (go) {
    ev.preventDefault(); if (go.dataset.tab) FILTERS['content.tab'] = go.dataset.tab; navigate(go.dataset.go);
    if (go.dataset.anchor) setTimeout(() => { const el = document.getElementById(go.dataset.anchor); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 60);
    return;
  }
  const anc = t.closest('[data-anchor-only]');
  if (anc) { ev.preventDefault(); const el = document.getElementById(anc.dataset.anchorOnly); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
  const op = t.closest('[data-open]');
  if (op) { const d = document.getElementById(op.dataset.open); if (d && d.showModal) d.showModal(); return; }
  if (t.closest('[data-close]')) { const d = t.closest('dialog'); if (d) d.close(); return; }
  if (t.tagName === 'DIALOG') { t.close(); return; }
  const cp = t.closest('[data-copy]');
  if (cp) {
    const v = cp.dataset.copy;
    const done = () => { cp.classList.add('done'); setTimeout(() => cp.classList.remove('done'), 1400); };
    try { await navigator.clipboard.writeText(v); done(); } catch { const s = window.getSelection(); const r = document.createRange(); const code = cp.parentElement.querySelector('code'); if (code) { r.selectNodeContents(code); s.removeAllRanges(); s.addRange(r); } }
    return;
  }
  const act = t.closest('[data-act]');
  if (act) {
    ev.preventDefault();
    if (act.dataset.confirm && act.dataset.armed !== '1') { // confirmation intégrée (pas de confirm())
      act.dataset.armed = '1'; const old = act.innerHTML; act.classList.add('armed'); act.innerHTML = esc(act.dataset.confirm);
      setTimeout(() => { if (act.isConnected) { act.dataset.armed = ''; act.classList.remove('armed'); act.innerHTML = old; } }, 3500);
      return;
    }
    const fn = ACTIONS[act.dataset.act];
    if (!fn) return;
    act.disabled = true;
    try { await fn(act.dataset, act); } catch (e) { fail(e); }
    act.disabled = false;
    render();
    return;
  }
  const row = t.closest('tr[data-go-row]');
  if (row && !t.closest('a,button,input,select,label')) navigate(row.dataset.goRow);
  if (!t.closest('details.mobile-menu')) document.querySelectorAll('details.mobile-menu[open]').forEach((d) => d.removeAttribute('open'));
});

document.addEventListener('submit', async (ev) => {
  const form = ev.target;
  if (!form.dataset.form) return;
  ev.preventDefault();
  if (form.dataset.busy) return;
  const fn = FORMS[form.dataset.form];
  if (!fn) return;
  form.dataset.busy = '1';
  const oldErr = form.closest('dialog') && form.closest('dialog').querySelector('.dlg-error'); if (oldErr) oldErr.remove();
  const btn = form.querySelector('[type=submit]'); if (btn) btn.disabled = true;
  let keepOpen = false; let failed = false;
  const snap = snapshotForm(form);
  try { keepOpen = (await fn(formData(form), form)) === 'keep'; } catch (e) { fail(e); keepOpen = true; failed = true; }
  delete form.dataset.busy; if (btn) btn.disabled = false;
  const dlg = form.closest('dialog');
  if (dlg && !keepOpen) dlg.close();
  if (!keepOpen || !dlg) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); render(); }
  // En cas d'erreur, rien de ce qui a été saisi n'est perdu : seul le champ en cause est signalé
  if (failed || (typeof formHadError === 'function' && formHadError())) restoreForm(form.dataset.form, snap);
});

/* ---------- Formulaires : conservation des saisies et affichage des mots de passe ---------- */
function snapshotForm(form) {
  const v = {};
  form.querySelectorAll('input[id], select[id], textarea[id]').forEach((el) => {
    if (el.type === 'file') return;
    v[el.id] = el.type === 'checkbox' || el.type === 'radio' ? { checked: el.checked } : { value: el.value };
  });
  return v;
}
function restoreForm(name, snap) {
  const form = document.querySelector(`form[data-form="${name}"]`);
  if (!form) return;
  Object.entries(snap).forEach(([id, st]) => {
    const el = document.getElementById(id);
    if (!el || !form.contains(el)) return;
    if ('checked' in st) el.checked = st.checked; else el.value = st.value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const bad = typeof formBadField === 'function' ? formBadField() : null;
  const el = bad && document.getElementById(bad);
  if (el && form.contains(el)) {
    el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true');
    el.addEventListener('input', () => { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); }, { once: true });
    try { el.focus({ preventScroll: false }); } catch { /* ignore */ }
  }
}
/** Ajoute un bouton « afficher / masquer » à chaque champ mot de passe (sans changer le formulaire). */
function enhancePasswords(root = document) {
  root.querySelectorAll('input[type="password"]:not([data-pw])').forEach((input) => {
    input.dataset.pw = '1';
    const wrap = document.createElement('span'); wrap.className = 'pw-field';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pw-toggle'; b.dataset.pwToggle = '1';
    b.setAttribute('aria-label', 'Afficher le mot de passe'); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = String(icon('eye'));
    wrap.appendChild(b);
  });
}

document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset.filter) { setFilter(el.dataset.filter, el.value); }
});

/* ---------- Navigation (adresses réelles : /offres, /commande/CP-…) ---------- */
const HOME = window.SITE === 'manager' ? 'dash' : 'home';
/** Le Manager vit dans le même site, sous /manager */
const BASE = window.SITE === 'manager' ? '/manager' : '';
function routeToPath(route) { const r = Array.isArray(route) ? route : String(route).split(':'); return BASE + (r[0] === HOME ? '/' : '/' + r.map(encodeURIComponent).join('/')); }
function pathToRoute(p) {
  let path = String(p || '/');
  if (BASE && (path === BASE || path.startsWith(BASE + '/'))) path = path.slice(BASE.length);
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent); return parts.length ? parts : [HOME];
}
function navigate(target, { replace = false } = {}) {
  const t = String(target).replace(/^(shop|mgr):?/, '') || HOME;
  S.route = t.split(':');
  const path = routeToPath(S.route);
  try { if (replace) history.replaceState(null, '', path); else if (location.pathname !== path) history.pushState(null, '', path); } catch { /* ignore */ }
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  if (typeof resetViewState === 'function') resetViewState();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener('popstate', () => { S.route = pathToRoute(location.pathname); if (typeof resetViewState === 'function') resetViewState(); render(); });
const FILTERS = {};
function setFilter(key, value) { FILTERS[key] = value; render(); }

/* =====================================================================
   ESPACE MANAGER (back-office)
   Accès réservé : Propriétaire de l'artefact = Administrateur,
   Éditeurs = Manager. Contrôlé par les droits claude.ai + règles de la base.
   ===================================================================== */


const M = (route) => raw(`href="${esc(routeToPath(route))}" data-go="${esc(route)}"`);
const role = () => (S.staff ? S.staff.role : null);
const isAdmin = () => role() === 'admin';
const F = (k, d = '') => (FILTERS[k] !== undefined ? FILTERS[k] : d);
const accLabel = (a) => `#${a.ref || a.id.slice(0, 5)}`;
/* ---------- Stock d'accès : APPLICATION + DURÉE ---------- */
const APPS = [['Smarters Player Lite', 'Smarters Player Lite'], ['iRON TV Max', 'iRON TV MAX']];
const DURS = [1, 6, 12];
const appLabel = (t) => (APPS.find(([v]) => v === t) || [0, t || '—'])[1];
const durLabel = (m) => (m ? `${m} mois` : 'À compléter');
const monthsFromDays = (d) => (d >= 28 && d <= 31 ? 1 : d >= 178 && d <= 186 ? 6 : d >= 360 && d <= 370 ? 12 : null);
/** Application + durée d'une commande (même règle que la base) */
const orderStockProfile = (o) => ({ app: APPS.some(([v]) => v === o.player) ? o.player : null, months: monthsFromDays(o.durationDays) });
const profileComplete = (a) => APPS.some(([v]) => v === a.accessType) && DURS.includes(a.durationMonths);
/** Accès du stock compatibles EXACTEMENT avec la commande (application + durée + disponible), le plus ancien d'abord */
function compatibleStock(o) {
  const p = orderStockProfile(o);
  if (!p.app || !p.months) return [];
  return S.accesses.filter((a) => a.status === 'available' && !a.orderId && a.accessType === p.app && a.durationMonths === p.months)
    .sort((x, y) => x.createdAt.localeCompare(y.createdAt) || (x.ref || 0) - (y.ref || 0));
}
const plural = (n, one, many) => (n > 1 ? many : one);

/* ---------- Composants ---------- */
function tabs(key, items, current) {
  return h`<nav class="filter-tabs" aria-label="Filtres">${items.map(([v, l, n]) => h`<button type="button" class="tab" data-act="filter" data-k="${key}" data-v="${v}"${String(current) === String(v) ? raw(' aria-current="true"') : ''}>${l}${n !== undefined ? h`<em>${n}</em>` : ''}</button>`)}</nav>`;
}
function searchBox(key, placeholder) {
  return h`<form class="search-inline" data-form="filter" data-k="${key}">${icon('search')}<input id="q-${key.replace(/\W/g, '')}" type="search" name="q" value="${F(key)}" placeholder="${placeholder}"></form>`;
}
FORMS.filter = (d, form) => { FILTERS[form.dataset.k] = d.q || ''; };
const emptyM = (ic, title, text = '', action = '') => h`<div class="empty">${icon(ic)}<h2>${title}</h2>${text ? h`<p>${text}</p>` : ''}${action}</div>`;
function stat({ label, value, ic, tone = '', hint = '', go = null }) {
  const inner = h`<span class="stat-icon">${icon(ic)}</span><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong>${hint ? h`<small>${hint}</small>` : ''}`;
  return go ? h`<a class="stat ${tone}" ${M(go)}>${inner}</a>` : h`<div class="stat ${tone}">${inner}</div>`;
}
const kv = (l, v) => h`<div class="kv"><span>${l}</span><strong>${v === null || v === undefined || v === '' ? '—' : v}</strong></div>`;
function modal(id, title, content) {
  return h`<dialog class="modal" id="${id}" aria-labelledby="${id}-t"><div class="modal-head"><h2 id="${id}-t">${title}</h2><button type="button" class="icon-btn" data-close aria-label="Fermer">${icon('x')}</button></div><div class="modal-body">${content}</div></dialog>`;
}
const openBtn = (id, label, ic = 'plus', cls = 'btn-primary') => h`<button type="button" class="btn ${cls}" data-open="${id}">${icon(ic)}${label}</button>`;
function actBtn(act, label, { ic = null, cls = 'btn-ghost btn-sm', confirm = null, data = {} } = {}) {
  const attrs = Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
  return h`<button type="button" class="btn ${cls}" data-act="${act}"${raw(attrs)}${confirm ? raw(` data-confirm="${esc(confirm)}"`) : ''}>${ic ? icon(ic) : ''}${label}</button>`;
}
function paginate(list, key, per = 30) {
  const page = Math.max(1, Number(F(`${key}.page`, 1)) || 1);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const p = Math.min(page, pages);
  const foot = h`<div class="table-foot"><span>${list.length} résultat${list.length > 1 ? 's' : ''}${pages > 1 ? ` · page ${p}/${pages}` : ''}</span>${pages > 1 ? h`<div class="pager">
    ${p > 1 ? h`<button class="btn btn-ghost btn-sm" data-act="filter" data-k="${key}.page" data-v="${p - 1}">${icon('arrowLeft')}Préc.</button>` : ''}
    ${p < pages ? h`<button class="btn btn-ghost btn-sm" data-act="filter" data-k="${key}.page" data-v="${p + 1}">Suiv.${icon('arrowRight')}</button>` : ''}</div>` : ''}</div>`;
  return { items: list.slice((p - 1) * per, p * per), foot };
}
const custName = (id) => { const c = findBy(S.customers, id); return c ? `${c.firstName} ${c.lastName}` : '—'; };
/** Client d'une commande : compte client, ou coordonnées saisies pour une commande sans compte. */
/* Commande en attente dont le client a confirmé l'envoi sur WhatsApp / Snapchat */
const mgrOrderBadge = (o) => (o.status === 'pending' && o.requestSentAt ? h`<span class="badge tone-info">Demande envoyée</span>` : badge(ORDER_STATUS, o.status));
const orderWho = (o) => { const c = findBy(S.customers, o.customerId); return c ? { ...c, name: `${c.firstName} ${c.lastName}`, guest: false } : { name: o.guestPseudo || '—', pseudo: o.guestPseudo, email: o.guestEmail, phone: o.guestPhone, guest: true }; };
const waLink = (phone) => { let n = String(phone || '').replace(/[^0-9+]/g, ''); if (n.startsWith('+')) n = n.slice(1); else if (n.startsWith('00')) n = n.slice(2); else if (/^0[1-9]\d{8}$/.test(n)) n = `33${n.slice(1)}`; return n.length >= 8 ? `https://wa.me/${n}` : ''; };
const has = (s, q) => String(s || '').toLowerCase().includes(q);
/** Titulaire d'un abonnement : compte client, client d'une commande sans compte, ou client saisi à la main */
const subWho = (s) => {
  const c = findBy(S.customers, s.customerId);
  if (c) return { name: `${c.firstName} ${c.lastName}`, email: c.email, phone: c.phone, pseudo: c.pseudo, account: true };
  const o = findBy(S.orders, s.orderId);
  if (o) return { name: o.guestPseudo || '—', email: o.guestEmail, phone: o.guestPhone, pseudo: o.guestPseudo, account: false };
  return { name: s.holderName || '—', email: s.holderEmail, phone: s.holderPhone, pseudo: '', account: false };
};

/* ---------- Graphiques SVG ---------- */
const CW = 640; const CH = 220; const PAD = { t: 18, r: 14, b: 30, l: 52 };
function niceMax(v) { if (v <= 0) return 1; const e = 10 ** Math.floor(Math.log10(v)); const f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
function scaleMax(vals, integer) { const m = niceMax(Math.max(...vals)); return integer ? Math.max(4, Math.ceil(m / 4) * 4) : m; }
function axis(max, fmt) {
  const ih = CH - PAD.t - PAD.b; let o = '';
  for (let i = 0; i <= 4; i++) { const v = (max / 4) * i; const y = PAD.t + ih - (ih * i) / 4; o += `<line class="grid" x1="${PAD.l}" x2="${CW - PAD.r}" y1="${y}" y2="${y}"/><text class="tick" x="${PAD.l - 8}" y="${y + 4}" text-anchor="end">${esc(fmt(v, true))}</text>`; }
  return o;
}
function xLabels(data, xs) {
  const every = Math.max(1, Math.ceil(data.length / 8));
  return data.map((d, i) => ((i % every === 0 && data.length - 1 - i >= every / 2) || i === data.length - 1 ? `<text class="tick" x="${xs(i)}" y="${CH - 8}" text-anchor="middle">${esc(d.label)}</text>` : '')).join('');
}
function columnChart(data, fmt, title, integer = false) {
  const max = scaleMax(data.map((d) => d.value), integer); const iw = CW - PAD.l - PAD.r; const ih = CH - PAD.t - PAD.b;
  const slot = iw / data.length; const bw = Math.max(3, Math.min(24, slot - 2)); const xs = (i) => PAD.l + slot * i + slot / 2;
  const top = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  let bars = '';
  data.forEach((d, i) => {
    const hh = (d.value / max) * ih; const x = xs(i) - bw / 2; const y = PAD.t + ih - hh; const r = Math.min(4, hh / 2, bw / 2);
    const tip = esc(`${d.tip} : ${fmt(d.value)}`);
    bars += `<g class="hit" data-tip="${tip}"><rect class="hit-area" x="${PAD.l + slot * i}" y="${PAD.t}" width="${slot}" height="${ih}"/>`;
    if (hh > 0) bars += `<path class="bar" d="M${x},${y + hh} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${y + hh} Z"/>`;
    bars += '</g>';
  });
  const lab = data[top].value > 0 ? `<text class="val" x="${xs(top)}" y="${PAD.t + ih - (data[top].value / max) * ih - 6}" text-anchor="middle">${esc(fmt(data[top].value))}</text>` : '';
  return raw(`<svg class="chart" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="${esc(title)}">${axis(max, fmt)}<line class="base" x1="${PAD.l}" x2="${CW - PAD.r}" y1="${PAD.t + ih}" y2="${PAD.t + ih}"/>${bars}${lab}${xLabels(data, xs)}</svg>`);
}
function lineChart(data, title) {
  const fmt = (v) => String(Math.round(v));
  const max = scaleMax(data.map((d) => d.value), true); const iw = CW - PAD.l - PAD.r; const ih = CH - PAD.t - PAD.b;
  const step = data.length > 1 ? iw / (data.length - 1) : 0; const xs = (i) => PAD.l + step * i; const ys = (v) => PAD.t + ih - (v / max) * ih;
  const pts = data.map((d, i) => `${xs(i).toFixed(1)},${ys(d.value).toFixed(1)}`);
  let hits = '';
  data.forEach((d, i) => {
    const x0 = i === 0 ? PAD.l : xs(i) - step / 2; const w = i === 0 || i === data.length - 1 ? step / 2 : step;
    hits += `<g class="hit" data-tip="${esc(`${d.tip} : ${fmt(d.value)}`)}"><rect class="hit-area" x="${x0}" y="${PAD.t}" width="${w}" height="${ih}"/><line class="cross" x1="${xs(i)}" x2="${xs(i)}" y1="${PAD.t}" y2="${PAD.t + ih}"/><circle class="dot" cx="${xs(i)}" cy="${ys(d.value)}" r="4.5"/></g>`;
  });
  const last = data[data.length - 1]; const lx = xs(data.length - 1); const ly = ys(last.value);
  return raw(`<svg class="chart" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="${esc(title)}">${axis(max, fmt)}<path class="area" d="M${xs(0)},${PAD.t + ih} L${pts.join(' L')} L${lx},${PAD.t + ih} Z"/><polyline class="line" points="${pts.join(' ')}"/><circle class="end-dot" cx="${lx}" cy="${ly}" r="4.5"/><text class="val" x="${lx - 8}" y="${ly - 10}" text-anchor="end">${fmt(last.value)}</text>${hits}${xLabels(data, xs)}</svg>`);
}
function buckets(period) {
  const out = []; const now = new Date();
  if (period === 'jour') for (let i = 29; i >= 0; i--) { const d = new Date(now - i * DAY); out.push({ key: dayKey(d), label: fShort.format(d), tip: fLong.format(d), value: 0 }); }
  else if (period === 'semaine') for (let i = 11; i >= 0; i--) { const e = new Date(now - i * 7 * DAY); const s = new Date(e - 6 * DAY); out.push({ from: dayKey(s), to: dayKey(e), label: fShort.format(s), tip: `Semaine du ${fShort.format(s)} au ${fShort.format(e)}`, value: 0 }); }
  else { const [y, m] = dayKey(now).split('-').map(Number); for (let i = 11; i >= 0; i--) { const d = new Date(Date.UTC(y, m - 1 - i, 15)); out.push({ key: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`, label: fMonth.format(d), tip: fMonth.format(d), value: 0 }); } }
  return out;
}
function place(bs, period, iso, amt = 1) {
  if (!iso) return; const k = dayKey(iso);
  const b = period === 'jour' ? bs.find((x) => x.key === k) : period === 'semaine' ? bs.find((x) => k >= x.from && k <= x.to) : bs.find((x) => x.key === k.slice(0, 7));
  if (b) b.value += amt;
}
const PAID = ['paid', 'preparing', 'active', 'expired'];
const euro = (c, short) => { const v = c / 100; return short && v >= 1000 ? `${(v / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} k€` : money(c).replace(/,00\s/, ' '); };

/* ---------- Structure du Manager ---------- */
function derivedNotifications() { return S.notes.map((n) => ({ ...n, read: !!n.readAt })).sort((x, y) => y.at.localeCompare(x.at)); }
const NOTIF = {
  new_order: ['Nouvelle commande', 'bag'], new_customer: ['Nouveau client', 'user'], payment_validated: ['Paiement validé', 'check'], access_assigned: ['Accès attribué', 'key'],
  access_expiring: ['Accès bientôt expiré', 'clock'], access_expired: ['Accès expiré', 'calendar'], order_problem: ['Problème sur une commande', 'alert'],
  password_reset: ['Mot de passe oublié', 'lock'], new_message: ['Nouveau message', 'inbox'],
};
function counters() {
  return {
    notifications: derivedNotifications().filter((n) => !n.read).length,
    messages: S.messages.filter((m) => !m.handledAt).length,
    pending: S.orders.filter((o) => ['pending', 'paid', 'preparing'].includes(o.status)).length,
  };
}
const NAV = [
  { s: 'Pilotage' }, { r: 'dash', l: 'Dashboard', i: 'chart' }, { r: 'stats', l: 'Statistiques', i: 'trend' }, { r: 'notifications', l: 'Notifications', i: 'bell', c: 'notifications' }, { r: 'messages', l: 'Messages', i: 'inbox', c: 'messages' },
  { s: 'Ventes' }, { r: 'commandes', l: 'Commandes', i: 'bag', c: 'pending', m: ['commande'] }, { r: 'clients', l: 'Clients', i: 'users', m: ['client'] }, { r: 'abonnements', l: 'Abonnements', i: 'calendar', m: ['abonnement', 'abonnement-nouveau'] }, { r: 'acces', l: 'Accès', i: 'key', m: ['acces-detail', 'acces-nouveau'] }, { r: 'comptabilite', l: 'Comptabilité', i: 'chart', admin: true },
  { s: 'Boutique' }, { r: 'offres', l: 'Offres', i: 'crown', m: ['offre'] }, { r: 'guides', l: 'Guides', i: 'book', m: ['guide'] }, { r: 'contenu', l: 'Contenu', i: 'layers' },
  { s: 'Administration' }, { r: 'journal', l: 'Journal', i: 'history', admin: true }, { r: 'equipe', l: 'Équipe', i: 'shield' },
];
let sidebarOpen = false;
function mgrShell(title, body, { sub = '', actions = '', crumb = null } = {}) {
  const cnt = counters(); const r = S.route[0];
  const items = NAV.filter((n) => n.s || !n.admin || isAdmin());
  return h`<div class="mgr"><div class="app">
  <aside class="sidebar${sidebarOpen ? ' open' : ''}" id="sidebar">
    <a class="side-brand" ${M('dash')}><img src="${customLogo() ? blob(customLogo()) : LOGO_LG}"${logoCls()} alt="FireTV" width="130" height="42"><small>MANAGER</small></a>
    <nav class="side-nav" aria-label="Modules">${items.map((n) => (n.s ? h`<p class="side-section">${n.s}</p>` : h`<a ${M(n.r)}${r === n.r || (n.m || []).includes(r) ? raw(' aria-current="page"') : ''}>${icon(n.i)}<span>${n.l}</span>${n.c && cnt[n.c] ? h`<em>${cnt[n.c]}</em>` : ''}</a>`))}</nav>
    <div class="side-user"><div class="side-avatar">${(S.staff.name || 'É').slice(0, 1).toUpperCase()}</div><div class="side-user-info"><strong>${S.staff.name || 'Équipe'}</strong><small>${isAdmin() ? 'Administrateur' : 'Manager'}</small></div>
      <a class="icon-btn" href="${CFG.boutiqueUrl}" target="_blank" rel="noopener" title="Voir la boutique">${icon('globe')}</a></div>
  </aside>
  <div class="side-backdrop" data-act="toggle-side"></div>
  <div class="main">
    <header class="topbar">
      <button class="icon-btn menu-toggle" type="button" data-act="toggle-side" aria-label="Menu">${icon('menu')}</button>
      <form class="global-search" data-form="global-search" role="search">${icon('search')}<input id="gsearch" type="search" name="q" placeholder="Rechercher un client, une commande, un accès, une offre…" value="${F('global')}" aria-label="Recherche globale"></form>
      <a class="icon-btn bell" ${M('notifications')} title="Notifications">${icon('bell')}${cnt.notifications ? h`<em>${cnt.notifications > 99 ? '99+' : cnt.notifications}</em>` : ''}</a>
      <a class="btn btn-ghost btn-sm hide-sm" href="${CFG.boutiqueUrl}" target="_blank" rel="noopener">${icon('globe')}Voir la boutique</a>
    </header>
    <main class="content">
      <div class="page-head"><div>${crumb ? h`<a class="crumb" ${M(crumb[0])}>${icon('arrowLeft')}${crumb[1]}</a>` : ''}<h1>${title}</h1>${sub ? h`<p class="page-sub">${sub}</p>` : ''}</div>${actions ? h`<div class="page-actions">${actions}</div>` : ''}</div>
      ${body}
    </main>
  </div>
</div></div>`;
}

let loginError = null; let loginInfo = null;
function mgrGate() {
  return h`<div class="mgr"><div class="login-body"><main class="login-card">
  <img src="${customLogo() ? blob(customLogo()) : LOGO_LG}"${logoCls()} alt="FireTV" width="220" height="70"><h1>MANAGER</h1>
  <p class="muted">Espace d’administration réservé à l’équipe FireTV.</p>
  ${loginError ? h`<div class="flash flash-error">${icon('alert')}<span>${loginError}</span></div>` : ''}
  ${loginInfo ? h`<div class="flash flash-success">${icon('check')}<span>${loginInfo}</span></div>` : ''}
  ${S.recovery ? h`<form class="form" data-form="staff-newpw"><label>Nouveau mot de passe<input id="snp" type="password" name="password" required minlength="10" autocomplete="new-password"><small>10 caractères minimum, lettres et chiffres.</small></label><button class="btn btn-primary btn-block" type="submit">${icon('check')}Enregistrer</button></form>`
  : h`<form class="form" data-form="staff-login">
    <label>Email<input id="sl-email" type="email" name="email" required autocomplete="username"></label>
    <label>Mot de passe<input id="sl-pw" type="password" name="password" required autocomplete="current-password"></label>
    <button class="btn btn-primary btn-block" type="submit">${icon('lock')}Se connecter</button>
  </form>
  <p class="small"><a href="#" data-act="staff-forgot">Mot de passe oublié ?</a></p>`}
</main></div></div>`;
}

/* ---------- Dashboard ---------- */
function vDash() {
  const t = nowIso(); const today = dayKey(new Date()); const month = today.slice(0, 7); const soon = new Date(Date.now() + 7 * DAY).toISOString();
  const paid = S.orders.filter((o) => PAID.includes(o.status));
  const k = {
    rev: paid.reduce((s, o) => s + o.amountCents, 0),
    revMonth: paid.filter((o) => o.paidAt && dayKey(o.paidAt).startsWith(month)).reduce((s, o) => s + o.amountCents, 0),
    revToday: paid.filter((o) => o.paidAt && dayKey(o.paidAt) === today).reduce((s, o) => s + o.amountCents, 0),
    today: S.orders.filter((o) => dayKey(o.createdAt) === today).length,
    pending: S.orders.filter((o) => o.status === 'pending').length,
    toDeliver: S.orders.filter((o) => ['paid', 'preparing'].includes(o.status)).length,
    active: S.orders.filter((o) => o.status === 'active').length,
    subsActive: S.subscriptions.filter((s) => subStatus(s) === 'active').length,
    subsExpired: S.subscriptions.filter((s) => subStatus(s) === 'expired').length,
    subsSusp: S.subscriptions.filter((s) => s.status === 'suspended').length,
    expSoon: S.subscriptions.filter((s) => subStatus(s) === 'active' && s.endDate <= soon).length,
    newCust: S.customers.filter((c) => c.createdAt >= new Date(Date.now() - 7 * DAY).toISOString()).length,
    cust: S.customers.length,
    accAvail: S.accesses.filter((a) => a.status === 'available').length,
    accAssigned: S.accesses.filter((a) => ['assigned', 'active'].includes(a.status)).length,
    accExpired: S.accesses.filter((a) => a.status === 'expired').length,
    accSusp: S.accesses.filter((a) => a.status === 'suspended').length,
  };
  const period = F('dash.period', 'jour');
  const rev = buckets(period); paid.forEach((o) => place(rev, period, o.paidAt, o.amountCents));
  const ords = buckets(period); S.orders.forEach((o) => place(ords, period, o.createdAt));
  const cn = buckets(period); S.customers.forEach((c) => place(cn, period, c.createdAt));
  const firstKey = cn[0].key ? (cn[0].key.length === 7 ? `${cn[0].key}-01` : cn[0].key) : cn[0].from;
  let base = S.customers.filter((c) => dayKey(c.createdAt) < firstKey).length;
  const ct = cn.map((b) => { base += b.value; return { ...b, value: base }; });
  const tot = k.subsActive + k.subsExpired + k.subsSusp; const pct = (n) => (tot ? Math.round((n / tot) * 100) : 0);
  const toDo = S.orders.filter((o) => ['pending', 'paid', 'preparing'].includes(o.status) || (o.problem && !['cancelled', 'expired'].includes(o.status))).sort((a, b) => (b.problem ? 1 : 0) - (a.problem ? 1 : 0) || b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const exp = S.subscriptions.filter((s) => subStatus(s) === 'active' && s.endDate <= soon).sort((a, b) => a.endDate.localeCompare(b.endDate)).slice(0, 8);
  const notifs = derivedNotifications().slice(0, 6);
  const empty = !S.orders.length && !S.customers.length;
  return mgrShell('Dashboard', h`
${empty ? h`<div class="notice">${icon('bolt')}<div><strong>Bienvenue dans le Manager FireTV</strong><p>Les statistiques se remplissent avec les vraies commandes. Pour démarrer : vérifiez vos <a ${M('offres')}>offres</a>, ajoutez des <a ${M('acces')}>accès</a> en stock, publiez vos <a ${M('guides')}>guides</a> et complétez le <a ${M('contenu')}>contenu</a> (contact, paiement). Pour tester, passez une commande depuis la boutique.</p></div></div>` : ''}
<section class="stats-grid">
  ${stat({ label: 'Chiffre d’affaires', value: euro(k.rev), ic: 'chart', tone: 'hero', hint: `${euro(k.revMonth)} ce mois · ${euro(k.revToday)} aujourd’hui` })}
  ${stat({ label: 'Commandes du jour', value: k.today, ic: 'bag', go: 'commandes' })}
  ${stat({ label: 'En attente', value: k.pending, ic: 'clock', tone: k.pending ? 'warn' : '', hint: k.toDeliver ? `${k.toDeliver} à livrer` : 'paiement à valider', go: 'commandes' })}
  ${stat({ label: 'Commandes actives', value: k.active, ic: 'check', go: 'commandes' })}
  ${stat({ label: 'Abonnements actifs', value: k.subsActive, ic: 'calendar', tone: 'ok', go: 'abonnements' })}
  ${stat({ label: 'Expirent sous 7 j', value: k.expSoon, ic: 'alert', tone: k.expSoon ? 'warn' : '', go: 'abonnements' })}
  ${stat({ label: 'Nouveaux clients (7 j)', value: k.newCust, ic: 'user', go: 'clients' })}
  ${stat({ label: 'Clients au total', value: k.cust, ic: 'users', go: 'clients' })}
  ${stat({ label: 'Accès disponibles', value: k.accAvail, ic: 'key', tone: k.accAvail <= 2 ? 'danger' : '', hint: k.accAvail <= 2 ? 'stock faible' : 'en stock', go: 'acces' })}
  ${stat({ label: 'Accès attribués', value: k.accAssigned, ic: 'shield', go: 'acces' })}
</section>
<section class="panel">
  <div class="panel-head"><div><h2>Évolution</h2><p class="muted small">${{ jour: '30 derniers jours', semaine: '12 dernières semaines', mois: '12 derniers mois' }[period]}</p></div>${tabs('dash.period', [['jour', 'Par jour'], ['semaine', 'Par semaine'], ['mois', 'Par mois']], period)}</div>
  <div class="charts-grid">
    <figure class="chart-card"><figcaption>Ventes (CA encaissé)</figcaption>${columnChart(rev, euro, 'Ventes')}</figure>
    <figure class="chart-card"><figcaption>Commandes passées</figcaption>${lineChart(ords, 'Commandes')}</figure>
    <figure class="chart-card"><figcaption>Évolution des clients (total)</figcaption>${lineChart(ct, 'Clients')}</figure>
    <figure class="chart-card"><figcaption>Abonnements</figcaption>
      <div class="split-meter" role="img" aria-label="Répartition des abonnements">${tot ? h`<i class="seg-active" style="width:${pct(k.subsActive)}%"></i><i class="seg-suspended" style="width:${pct(k.subsSusp)}%"></i><i class="seg-expired" style="width:${pct(k.subsExpired)}%"></i>` : h`<i class="seg-empty" style="width:100%"></i>`}</div>
      <ul class="legend"><li><span class="sw seg-active"></span>Actifs<strong>${k.subsActive}</strong><small>${pct(k.subsActive)} %</small></li><li><span class="sw seg-suspended"></span>Suspendus<strong>${k.subsSusp}</strong><small>${pct(k.subsSusp)} %</small></li><li><span class="sw seg-expired"></span>Expirés<strong>${k.subsExpired}</strong><small>${pct(k.subsExpired)} %</small></li></ul>
      <div class="mini-kv"><span>Accès expirés</span><strong>${k.accExpired}</strong><span>Accès suspendus</span><strong>${k.accSusp}</strong></div>
    </figure>
  </div>
</section>
<div class="two-col">
  <section class="panel"><div class="panel-head"><h2>${icon('bag')}À traiter</h2><a class="small" ${M('commandes')}>Tout voir</a></div>
    ${toDo.length ? h`<ul class="list">${toDo.map((o) => h`<li><a ${M(`commande:${o.id}`)}><span class="list-main"><strong>${o.number}${o.problem ? h` <span class="badge tone-danger">Problème</span>` : ''}</strong><small>${orderWho(o).name}${o.customerId ? '' : ' (sans compte)'} · ${o.offerName} · ${money(o.amountCents)}</small></span>${mgrOrderBadge(o)}</a></li>`)}</ul>` : emptyM('check', 'Rien à traiter', 'Aucune commande en attente.')}</section>
  <section class="panel"><div class="panel-head"><h2>${icon('alert')}Expirations proches</h2><a class="small" ${M('abonnements')}>Tout voir</a></div>
    ${exp.length ? h`<ul class="list">${exp.map((s) => { const d = daysLeft(s.endDate); return h`<li><a ${M(`abonnement:${s.id}`)}><span class="list-main"><strong>${subWho(s).name}</strong><small>${s.offerName} · ${s.number}</small></span><span class="badge ${d <= 1 ? 'tone-danger' : 'tone-warn'}">${d <= 0 ? 'Aujourd’hui' : d === 1 ? 'Demain' : `${d} jours`}</span></a></li>`; })}</ul>` : emptyM('calendar', 'Aucune expiration proche', 'Aucun abonnement n’expire dans les 7 prochains jours.')}</section>
</div>
<section class="panel"><div class="panel-head"><h2>${icon('bell')}Dernières notifications</h2><a class="small" ${M('notifications')}>Centre de notifications</a></div>
  ${notifs.length ? h`<ul class="list">${notifs.map((n) => h`<li class="${n.read ? '' : 'unread'}"><a ${M(n.link || 'notifications')}><span class="list-main"><strong>${n.title}</strong>${n.body ? h`<small>${n.body.split('\n').slice(0, 3).join(' · ')}</small>` : ''}</span><small class="muted nowrap">${dateTime(n.at)}</small></a></li>`)}</ul>` : emptyM('bell', 'Aucune notification')}
</section>`, { sub: `Bonjour ${S.staff.name || ''}`.trim() });
}

/* ---------- Statistiques ---------- */
const STATS = { data: {}, pending: {} };
const GRAIN = { jour: 'day', semaine: 'week', mois: 'month' };
async function loadStats(period, force) {
  const c = STATS.data[period];
  if (STATS.pending[period] || (!force && c && Date.now() - c.at < 60000)) return;
  STATS.pending[period] = true;
  try { STATS.data[period] = { at: Date.now(), r: await rpc('staff_visit_stats', { p_grain: GRAIN[period], p_tz: TZ }), err: '' }; }
  catch (e) { STATS.data[period] = { at: Date.now(), r: null, err: (e && e.message) || String(e) }; }
  finally { STATS.pending[period] = false; scheduleRender(); }
}
ACTIONS['stats-refresh'] = async () => { const p = F('stats.period', 'jour'); await loadStats(p, true); };
const PAGE_NAMES = { '/': 'Accueil', '/offres': 'Offres', '/contenu': 'Contenu', '/installation': 'Installation', '/comparatif': 'Comparatif', '/aide': 'Aide', '/contact': 'Contact', '/connexion': 'Connexion', '/inscription': 'Inscription', '/commander': 'Commande', '/compte': 'Espace client', '/guide': 'Procédure', '/appareil': 'Appareil', '/sans-compte': 'Commande sans compte', '/offre': 'Détail d’une offre' };
const DEVICE_NAMES = { mobile: 'Mobile', tablet: 'Tablette', desktop: 'Ordinateur' };
const sumV = (bs) => bs.reduce((t, b) => t + b.value, 0);
function rankList(items, total, empty) {
  if (!items.length) return h`<p class="muted small">${empty}</p>`;
  const max = Math.max(...items.map((i) => i.c), 1);
  return h`<ul class="rank">${items.map((i) => h`<li><span class="rank-name">${i.label}</span><strong>${i.c}</strong><small>${total ? Math.round((i.c / total) * 100) : 0} %</small><i class="rank-bar" style="width:${Math.max(2, Math.round((i.c / max) * 100))}%"></i></li>`)}</ul>`;
}
function vStats() {
  const period = F('stats.period', 'jour');
  loadStats(period);
  const c = STATS.data[period]; const r = c && c.r; const loading = !c;
  const mk = () => buckets(period);
  const vis = mk(); const vsr = mk(); const pgv = mk();
  if (r) r.series.forEach((x) => { if (vis[x.k]) { vis[x.k].value = x.visits; vsr[x.k].value = x.visitors; pgv[x.k].value = x.views; } });
  const reg = mk(); S.customers.forEach((cu) => place(reg, period, cu.createdAt));
  const ord = mk(); S.orders.forEach((o) => place(ord, period, o.createdAt));
  const paid = S.orders.filter((o) => PAID.includes(o.status));
  const sal = mk(); paid.forEach((o) => place(sal, period, o.paidAt));
  const rev = mk(); paid.forEach((o) => place(rev, period, o.paidAt, o.amountCents));
  const first = vis[0].key ? (vis[0].key.length === 7 ? `${vis[0].key}-01` : vis[0].key) : vis[0].from;
  const inRange = (iso) => !!iso && dayKey(iso) >= first;
  const nSal = sumV(sal); const nRev = sumV(rev); const nOrd = sumV(ord); const nReg = sumV(reg);
  const T = r ? r.totals : null; const last = (bs) => bs[bs.length - 1].value;
  const isDay = period === 'jour';
  const dash = '—';
  const conv = T && T.visitors ? `${((nSal / T.visitors) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %` : dash;
  const ppv = T && T.visits ? (T.views / T.visits).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) : dash;
  const span = { jour: '30 derniers jours', semaine: '12 dernières semaines', mois: '12 derniers mois' }[period];
  const byOffer = {}; S.orders.filter((o) => inRange(o.createdAt) && PAID.includes(o.status)).forEach((o) => { byOffer[o.offerName] = byOffer[o.offerName] || { c: 0, rev: 0 }; byOffer[o.offerName].c++; byOffer[o.offerName].rev += o.amountCents; });
  const offerItems = Object.entries(byOffer).sort((a, b) => b[1].c - a[1].c).map(([n, v]) => ({ label: `${n} · ${euro(v.rev)}`, c: v.c }));
  const byStatus = {}; S.orders.filter((o) => inRange(o.createdAt)).forEach((o) => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });
  const statusItems = Object.entries(byStatus).sort((a, b) => b[1] - a[1]).map(([k2, n]) => ({ label: (ORDER_STATUS[k2] || { label: k2 }).label, c: n }));
  const byPay = {}; S.orders.filter((o) => inRange(o.createdAt) && PAID.includes(o.status)).forEach((o) => { const k2 = (o.paymentMethod || '').trim() || 'Non précisé'; byPay[k2] = (byPay[k2] || 0) + 1; });
  const payItems = Object.entries(byPay).sort((a, b) => b[1] - a[1]).map(([n, v]) => ({ label: n, c: v }));
  const pages = r ? r.pages.map((x) => ({ label: PAGE_NAMES[x.n] || x.n, c: x.c })) : [];
  const devs = r ? r.devices.map((x) => ({ label: DEVICE_NAMES[x.n] || x.n, c: x.c })) : [];
  const refs = r ? r.refs.map((x) => ({ label: x.n === 'direct' ? 'Accès direct' : x.n, c: x.c })) : [];
  const dTot = devs.reduce((t, x) => t + x.c, 0); const rTot = refs.reduce((t, x) => t + x.c, 0);
  const note = loading ? h`<div class="notice">${icon('refresh')}<div><strong>Chargement des visites…</strong></div></div>`
    : !r ? h`<div class="notice">${icon('alert')}<div><strong>Le suivi des visites n’est pas encore activé sur la base</strong><p>Les chiffres de commandes, d’inscriptions et de ventes ci-dessous fonctionnent déjà. Pour compter aussi les visites : dans Supabase, ouvrez « SQL Editor », collez le contenu du fichier <code>supabase-statistiques.sql</code> et lancez-le une seule fois.</p></div></div>`
    : T.views === 0 ? h`<div class="notice">${icon('globe')}<div><strong>Aucune visite enregistrée pour le moment</strong><p>Le compteur démarre dès qu’un visiteur ouvre la boutique. Les visites sont anonymes : ni cookie, ni adresse IP, seulement un identifiant aléatoire.</p></div></div>` : '';
  return mgrShell('Statistiques', h`
<section class="panel"><div class="panel-head"><div><h2>${icon('trend')}Chiffres clés</h2><p class="muted small">${span}</p></div>
  <div class="row-gap">${tabs('stats.period', [['jour', 'Par jour'], ['semaine', 'Par semaine'], ['mois', 'Par mois']], period)}<button type="button" class="btn btn-ghost btn-sm" data-act="stats-refresh">${icon('refresh')}Actualiser</button></div></div>
  ${note}
  <section class="stats-grid stats-wide">
    ${stat({ label: 'Visiteurs uniques', value: T ? T.visitors : dash, ic: 'eye', hint: T && isDay ? `${last(vsr)} aujourd’hui` : 'personnes différentes' })}
    ${stat({ label: 'Visites', value: T ? T.visits : dash, ic: 'globe', hint: T && isDay ? `${last(vis)} aujourd’hui` : 'sessions sur le site' })}
    ${stat({ label: 'Pages vues', value: T ? T.views : dash, ic: 'layers', hint: T ? `${ppv} page${ppv === '1' ? '' : 's'} par visite` : '' })}
    ${stat({ label: 'Inscriptions', value: nReg, ic: 'user', hint: isDay ? `${last(reg)} aujourd’hui` : 'nouveaux comptes', go: 'clients' })}
    ${stat({ label: 'Commandes', value: nOrd, ic: 'bag', hint: isDay ? `${last(ord)} aujourd’hui` : 'passées', go: 'commandes' })}
    ${stat({ label: 'Ventes', value: nSal, ic: 'check', hint: isDay ? `${last(sal)} aujourd’hui` : 'commandes payées' })}
    ${stat({ label: 'Chiffre d’affaires', value: euro(nRev), ic: 'chart', hint: nSal ? `panier moyen ${euro(Math.round(nRev / nSal))}` : 'encaissé' })}
    ${stat({ label: 'Taux de conversion', value: conv, ic: 'trend', hint: 'ventes ÷ visiteurs uniques' })}
  </section>
</section>
<section class="panel">
  <div class="panel-head"><div><h2>Évolution</h2><p class="muted small">${span}</p></div></div>
  <div class="charts-grid">
    <figure class="chart-card"><figcaption>Visites</figcaption>${columnChart(vis, (v) => String(Math.round(v)), 'Visites', true)}</figure>
    <figure class="chart-card"><figcaption>Visiteurs uniques</figcaption>${lineChart(vsr, 'Visiteurs uniques')}</figure>
    <figure class="chart-card"><figcaption>Pages vues</figcaption>${lineChart(pgv, 'Pages vues')}</figure>
    <figure class="chart-card"><figcaption>Inscriptions</figcaption>${columnChart(reg, (v) => String(Math.round(v)), 'Inscriptions', true)}</figure>
    <figure class="chart-card"><figcaption>Commandes passées</figcaption>${lineChart(ord, 'Commandes')}</figure>
    <figure class="chart-card"><figcaption>Ventes (commandes payées)</figcaption>${columnChart(sal, (v) => String(Math.round(v)), 'Ventes', true)}</figure>
    <figure class="chart-card wide"><figcaption>Chiffre d’affaires encaissé</figcaption>${columnChart(rev, euro, 'Chiffre d’affaires')}</figure>
  </div>
</section>
<div class="two-col">
  <section class="panel"><div class="panel-head"><h2>${icon('layers')}Pages les plus vues</h2></div>${rankList(pages, T ? T.views : 0, 'Pas encore de données.')}</section>
  <section class="panel"><div class="panel-head"><h2>${icon('phone')}Appareils des visiteurs</h2></div>${rankList(devs, dTot, 'Pas encore de données.')}</section>
</div>
<div class="two-col">
  <section class="panel"><div class="panel-head"><h2>${icon('link')}D’où viennent les visites</h2></div>${rankList(refs, rTot, 'Pas encore de données.')}</section>
  <section class="panel"><div class="panel-head"><h2>${icon('crown')}Ventes par offre</h2></div>${rankList(offerItems, offerItems.reduce((t, x) => t + x.c, 0), 'Aucune vente sur cette période.')}</section>
</div>
<div class="two-col">
  <section class="panel"><div class="panel-head"><h2>${icon('bag')}Statut des commandes</h2></div>${rankList(statusItems, nOrd, 'Aucune commande sur cette période.')}</section>
  <section class="panel"><div class="panel-head"><h2>${icon('key')}Moyens de paiement</h2></div>${rankList(payItems, payItems.reduce((t, x) => t + x.c, 0), 'Aucune vente sur cette période.')}</section>
</div>`, { sub: 'Visites, inscriptions, commandes et ventes' });
}

/* ---------- Commandes ---------- */
function vOrders() {
  const st = F('orders.status'); const q = F('orders.q').toLowerCase(); const pb = F('orders.problem');
  let list = [...S.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const counts = {}; S.orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
  if (st) list = list.filter((o) => o.status === st);
  if (pb) list = list.filter((o) => o.problem);
  if (q) list = list.filter((o) => { const c = orderWho(o); return has(o.number, q) || has(o.offerName, q) || has(c.email, q) || has(c.name, q) || has(c.pseudo, q) || has(c.phone, q); });
  const { items, foot } = paginate(list, 'orders');
  const problems = S.orders.filter((o) => o.problem).length;
  return mgrShell('Commandes', h`<section class="panel">
  <div class="toolbar">${searchBox('orders.q', 'N° de commande, client, email, offre…')}
    ${tabs('orders.status', [['', 'Toutes', S.orders.length], ...Object.entries(ORDER_STATUS).map(([k2, v]) => [k2, v.label, counts[k2] || 0])], st)}
    ${problems ? tabs('orders.problem', [['', 'Tout'], ['1', 'Avec problème', problems]], pb) : ''}</div>
  ${items.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>N° commande</th><th>Client</th><th>Offre</th><th class="num">Montant</th><th>Date</th><th>Statut</th><th>Accès</th></tr></thead>
    <tbody>${items.map((o) => { const c = orderWho(o); const a = o.accessId ? findBy(S.accesses, o.accessId) : null; return h`<tr data-go-row="mgr:commande:${o.id}">
      <td><a class="strong" ${M(`commande:${o.id}`)}>${o.number}</a>${o.problem ? h` <span class="badge tone-danger">Problème</span>` : ''}</td>
      <td>${c.name}${c.guest ? h` <span class="badge tone-muted">Sans compte</span>` : ''}<small class="muted block">${c.email || ''}</small></td>
      <td>${o.offerName}<small class="muted block">${o.durationLabel}</small></td><td class="num">${money(o.amountCents)}</td><td>${dateTime(o.createdAt)}</td>
      <td>${mgrOrderBadge(o)}</td><td>${a ? h`<a ${M(`acces-detail:${a.id}`)}>${accLabel(a)}</a> ${badge(ACCESS_STATUS, a.status)}` : h`<span class="muted">—</span>`}</td></tr>`; })}</tbody></table></div>${foot}`
    : emptyM('bag', st || q || pb ? 'Aucune commande ne correspond' : 'Aucune commande pour le moment', st || q ? 'Modifiez les filtres.' : 'Les commandes passées sur la boutique apparaîtront ici.')}
</section>`, { sub: `${S.orders.length} commande${S.orders.length > 1 ? 's' : ''}` });
}
const STATUS_BTN = { paid: ['Marquer payée', 'check', 'btn-primary'], pending: ['Remettre en attente', 'clock', 'btn-ghost'], cancelled: ['Annuler la commande', 'x', 'btn-danger'], expired: ['Marquer expirée', 'calendar', 'btn-ghost'] };
/** Identifiants à saisir selon l'application : iRON TV Max = 1 ligne, Smarters Player Lite = 3 lignes. */
const PLAYER_FIELDS = {
  'iRON TV Max': [['line1', 'Code d’identification iRON TV Max']],
  'Smarters Player Lite': [['line1', 'Nom d’utilisateur'], ['line2', 'Mot de passe'], ['line3', 'URL du serveur (http://…)']],
};
/* « Générer le code » : ouvre le panel du fournisseur (lien réglé dans Contenu → Outils) */
const genUrl = () => ((S.staffSettings || {})['tools.code_generator_url'] || '').trim();
function genBtn() {
  const u = genUrl();
  if (u) return h`<a class="btn btn-ghost btn-block" href="${u}" target="_blank" rel="noopener noreferrer">${icon('key')}Générer le code ${icon('arrowRight')}</a>`;
  return isAdmin() ? h`<a class="btn btn-ghost btn-block" ${M('contenu')} data-tab="outils">${icon('key')}Régler le lien « Générer le code »</a>` : '';
}
/** Écran de confirmation : rien n'est attribué ni livré tant que « Confirmer et livrer » n'est pas cliqué */
function stockConfirm(o, a, prof) {
  const c = orderWho(o); const smarters = a.accessType === 'Smarters Player Lite';
  const cred = (l, v) => h`<div class="cred"><span>${l}</span><code>${v || '—'}</code></div>`;
  return h`<div class="stock-confirm">
  <h3 class="h-sub">${icon('bag')}Commande</h3>
  <div class="kv-grid one">${kv('Numéro', o.number)}${kv('Client', h`${c.name}${c.guest ? ' (sans compte)' : ''}`)}</div>
  <h3 class="h-sub">${icon('crown')}Offre</h3>
  <div class="kv-grid one">${kv('Application', appLabel(prof.app))}${kv('Durée', `${prof.months} mois`)}</div>
  <h3 class="h-sub">${icon('key')}Accès sélectionné — ${accLabel(a)}</h3>
  <div class="cred-list">${cred('Identifiant', a.username)}${smarters ? h`${cred('Mot de passe', a.password)}${cred('URL', a.extra)}` : ''}</div>
  <p class="small muted">Rien n’est encore livré : cet accès reste dans le stock tant que vous ne confirmez pas. « Confirmer et livrer » ${o.status === 'pending' ? 'valide le paiement, ' : ''}attribue cet accès à la commande et l’active pour le client.</p>
  <form class="form" data-form="stock-deliver" data-id="${o.id}" data-access="${a.id}"><div class="form-actions">
    <button type="button" class="btn btn-ghost" data-close>Annuler</button>
    <button class="btn btn-primary" type="submit">${icon('check')}Confirmer et livrer</button></div></form></div>`;
}
/** Stock : l'équipe choisit l'application → codes disponibles par durée ; seuls ceux de la durée de la commande sont livrables */
function stockPicker(o) {
  const m = monthsFromDays(o.durationDays);
  const free = (app, mo) => S.accesses.filter((x) => x.status === 'available' && !x.orderId && x.accessType === app && (mo === undefined || x.durationMonths === mo))
    .sort((x, y) => x.createdAt.localeCompare(y.createdAt) || (x.ref || 0) - (y.ref || 0));
  const cur = APPS.some(([v]) => v === o.player) ? o.player : '';
  return h`<form class="form stock-picker" data-form="order-stock" data-id="${o.id}">
  <p class="small"><strong>Livrer un code du stock</strong> <span class="muted">— commande ${o.durationLabel || ''}${m ? '' : ' (durée non reconnue : 1, 6 ou 12 mois requis)'}</span></p>
  <label>Application<select id="os-app" name="stockApp"><option value="">Choisir…</option>${APPS.map(([v, l]) => h`<option value="${v}"${sel(cur, v)}>${l} — ${free(v).length} en stock</option>`)}</select></label>
  ${APPS.map(([v, l]) => { const ok = m ? free(v, m) : []; return h`<div class="os-group" data-app="${v}"${cur === v ? '' : raw(' hidden')}>
    <ul class="os-durs">${DURS.map((d) => h`<li class="${d === m ? 'on' : 'muted'}"><strong>${d} mois</strong> : ${free(v, d).length} ${plural(free(v, d).length, 'disponible', 'disponibles')}${d === m ? '' : ' (autre durée)'}</li>`)}</ul>
    ${ok.length ? h`<label>Code à livrer (${l} — ${m} mois)<select name="accessId"${cur === v ? '' : raw(' disabled')}>${ok.map((x) => h`<option value="${x.id}">${accLabel(x)} — ajouté le ${date(x.createdAt)}${x.note ? ` — ${x.note.slice(0, 40)}` : ''}</option>`)}</select></label>`
      : h`<p class="small stock-empty">${icon('alert')}<span>Aucun accès ${l} — ${m ? `${m} mois` : 'durée inconnue'} disponible. <a ${M('acces-nouveau')}>Ajouter des accès</a></span></p>`}</div>`; })}
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('bolt')}Attribuer et livrer ce code</button></div></form>
  <p class="small muted">Ou saisissez les identifiants du client ci-dessous.</p>`;
}
function paidForm(o) {
  const known = PLAYER_FIELDS[o.player] ? o.player : '';
  return h`<form class="form" data-form="order-paid" data-id="${o.id}">
  ${genUrl() ? h`<a class="btn btn-ghost btn-sm" href="${genUrl()}" target="_blank" rel="noopener noreferrer">${icon('key')}Générer le code sur le panel ${icon('arrowRight')}</a>` : ''}
  <p class="small muted">Le paiement de <strong>${money(o.amountCents)}</strong> est reçu ? Saisissez les identifiants du client : la commande sera validée et l’accès activé (${o.durationDays} jours).</p>
  <label>Application du client<select id="cp-player" name="player" required>
    ${known ? '' : h`<option value="">Choisir (le client a indiqué : ${o.player || 'aucune'})</option>`}
    ${Object.keys(PLAYER_FIELDS).map((p) => h`<option value="${p}"${sel(known, p)}>${p}</option>`)}</select></label>
  ${Object.entries(PLAYER_FIELDS).map(([p, fields]) => h`<div class="cp-fields" data-player="${p}"${known === p ? '' : raw(' hidden')}>
    ${fields.map(([k, l]) => h`<label>${l}<input id="cp-${p === 'iRON TV Max' ? 'i' : 's'}-${k}" name="${k}" required maxlength="500" autocomplete="off"${known === p ? '' : raw(' disabled')}></label>`)}</div>`)}
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Valider : client payé</button></div></form>`;
}
function vOrder(id) {
  const o = findBy(S.orders, id);
  if (!o) return mgrShell('Commande introuvable', emptyM('bag', 'Commande introuvable'), { crumb: ['commandes', 'Commandes'] });
  const c = orderWho(o); const a = o.accessId ? findBy(S.accesses, o.accessId) : null; const s = findBy(S.subscriptions, o.id);
  const canPay = ['pending', 'paid'].includes(o.status) && !a;
  const prof = orderStockProfile(o); const avail = compatibleStock(o); const pick = avail[0] || null;
  const trans = (TRANSITIONS[o.status] || []).filter((t) => !(t === 'pending' && a));
  const canDeliver = ['pending', 'paid', 'preparing'].includes(o.status);
  const steps = ['pending', 'paid', 'preparing', 'active']; const idx = steps.indexOf(o.status);
  return mgrShell(`Commande ${o.number}`, h`<div class="detail-grid">
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('bag')}Détails</h2><div class="row-gap">${o.problem ? h`<span class="badge tone-danger">Problème</span>` : ''}${mgrOrderBadge(o)}</div></div>
      <ol class="progress-steps">${steps.map((st, i) => h`<li class="${idx === -1 ? '' : i < idx ? 'done' : i === idx ? 'current' : ''}"><span></span>${ORDER_STATUS[st].label}</li>`)}</ol>
      <div class="kv-grid">${kv('Numéro', o.number)}${kv('Date', dateTime(o.createdAt))}${kv('Offre', o.offerName)}${kv('Durée', `${o.durationLabel} (${o.durationDays} j)`)}${kv('Montant', money(o.amountCents))}${kv('Paiement', o.paymentMethod)}${kv('Demande envoyée', o.requestSentAt ? dateTime(o.requestSentAt) : null)}${kv('Appareil', o.deviceName)}${kv('Application', o.player)}${kv('Conditions acceptées', o.termsAcceptedAt ? dateTime(o.termsAcceptedAt) : null)}${kv('Payée le', o.paidAt ? dateTime(o.paidAt) : null)}${kv('Mise à jour', dateTime(o.updatedAt))}</div>
      ${o.customerNote ? h`<div class="note-box"><strong>Message du client</strong><p>${o.customerNote}</p></div>` : ''}
      ${o.problem && o.problemNote ? h`<div class="note-box"><strong>Problème signalé</strong><p>${o.problemNote}</p></div>` : ''}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('key')}Accès associé</h2></div>
      ${a ? h`<div class="kv-grid">${kv('Accès', h`<a ${M(`acces-detail:${a.id}`)}>${accLabel(a)}</a>`)}${kv('Statut', badge(ACCESS_STATUS, a.status))}${kv('Type', a.accessType)}${kv('Identifiant', h`<code>${mask(a.username)}</code>`)}${kv('Début', date(a.startDate))}${kv('Expiration', date(a.expiresAt))}</div>
        ${s ? h`<p class="small muted">Abonnement : ${badge(SUB_STATUS, subStatus(s))} du ${date(s.startDate)} au ${date(s.endDate)}</p>` : ''}`
        : h`<p class="muted">Aucun accès attribué.${['pending', 'paid'].includes(o.status) ? ' Validez le paiement puis attribuez un accès disponible.' : ''}</p>`}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('history')}Historique de la commande</h2></div>
      <ul class="timeline">${[...(o.events || [])].reverse().map((e) => h`<li><span class="dot"></span><div><strong>${e.event}${e.to ? h` → ${ORDER_STATUS[e.to]?.label || e.to}` : ''}</strong>${e.note ? h`<span class="muted"> — ${e.note}</span>` : ''}<small>${dateTime(e.at)} · ${actorLabel(e.actor)}</small></div></li>`)}</ul>
    </section>
  </div>
  <aside class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('user')}Client</h2>${c.guest ? h`<span class="badge tone-muted">Sans compte</span>` : ''}</div><p class="strong">${c.guest ? c.name : h`<a ${M(`client:${o.customerId}`)}>${c.name}</a>`}</p><p class="muted small">${c.pseudo ? h`Pseudo : <strong>${c.pseudo}</strong><br>` : ''}${c.email || ''}${c.phone ? h`<br>${c.phone}` : ''}</p>
      ${waLink(c.phone) ? h`<a class="btn btn-ghost btn-block" href="${waLink(c.phone)}" target="_blank" rel="noopener">${icon('chat')}Contacter sur WhatsApp</a>` : ''}</section>
    <section class="panel panel-accent"><div class="panel-head"><h2>${icon('bolt')}Actions</h2></div>
      <div class="stack-sm">
        ${canPay ? genBtn() : ''}
        ${canPay ? openBtn('paid', 'Client payé', 'check', 'btn-primary btn-block') : ''}
        ${canDeliver && o.status !== 'preparing' ? (pick ? openBtn('stock-confirm', o.status === 'pending' ? 'Livrer avec un accès du stock' : 'Attribuer et activer automatiquement', 'bolt', 'btn-ghost btn-block')
          : h`<button type="button" class="btn btn-ghost btn-block" disabled aria-disabled="true">${icon('bolt')}${o.status === 'pending' ? 'Livrer avec un accès du stock' : 'Attribuer et activer automatiquement'}</button>`) : ''}
        ${o.status === 'paid' ? openBtn('assign', 'Choisir l’accès à attribuer', 'key', 'btn-ghost btn-block') : ''}
        ${canDeliver && o.status !== 'preparing' && !a ? openBtn('set-app', prof.app ? 'Changer l’application' : 'Définir l’application', 'edit', (prof.app ? 'btn-ghost' : 'btn-primary') + ' btn-block') : ''}
        ${o.status === 'preparing' ? openBtn('activate', 'Activer l’accès', 'check', 'btn-primary btn-block') : ''}
        ${trans.map((t) => actBtn('order-status', STATUS_BTN[t][0], { ic: STATUS_BTN[t][1], cls: `${STATUS_BTN[t][2]} btn-block`, data: { id: o.id, to: t }, confirm: t === 'cancelled' ? 'Confirmer l’annulation' : null }))}
      </div>
      ${!canDeliver && !trans.length ? h`<p class="small muted">Aucune action sur une commande ${ORDER_STATUS[o.status].label.toLowerCase()}.${o.customerId ? h` Pour un renouvellement, créez une nouvelle commande depuis la <a ${M(`client:${o.customerId}`)}>fiche client</a>.` : ''}</p>` : ''}
      <p class="small muted stock-line">Stock : <strong>${avail.length}</strong> accès ${plural(avail.length, 'disponible', 'disponibles')}${prof.app && prof.months ? h` · <strong>${appLabel(prof.app)} — ${prof.months} mois</strong>` : ''}.</p>
      ${canDeliver && o.status !== 'preparing' && !pick ? h`<p class="small stock-empty">${icon('alert')}<span>${!prof.app ? 'Application de la commande non précisée : cliquez sur « Définir l’application » pour pouvoir livrer un accès du stock (ou utilisez « Client payé »).' : !prof.months ? 'Durée de la commande non reconnue (1, 6 ou 12 mois) : utilisez « Client payé ».' : h`Aucun accès compatible disponible (${appLabel(prof.app)} — ${prof.months} mois). Ajoutez-en dans le module <a ${M('acces-nouveau')}>Accès</a> ou utilisez « Client payé ».`}</span></p>` : ''}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('alert')}Problème</h2></div>
      <form class="form" data-form="order-problem" data-id="${o.id}"><label>${o.problem ? 'Commentaire de résolution' : 'Décrire le problème'}<input id="op-note" name="note" maxlength="500"></label>
      <button class="btn ${o.problem ? 'btn-ghost' : 'btn-danger'} btn-block" type="submit">${o.problem ? 'Marquer comme résolu' : 'Signaler un problème'}</button></form></section>
    <section class="panel"><div class="panel-head"><h2>${icon('edit')}Note interne</h2></div>
      <form class="form" data-form="order-note" data-id="${o.id}"><textarea id="on-note" name="note" rows="3" maxlength="2000" placeholder="Visible uniquement par l’équipe">${o.internalNote || ''}</textarea><button class="btn btn-ghost btn-block" type="submit">Enregistrer la note</button></form></section>
  </aside>
</div>
${canPay ? modal('paid', 'Client payé — livraison', h`${stockPicker(o)}${paidForm(o)}`) : ''}
${canDeliver && o.status !== 'preparing' && pick ? modal('stock-confirm', 'Livrer avec un accès du stock — vérification', stockConfirm(o, pick, prof)) : ''}
${canDeliver && o.status !== 'preparing' && !a ? modal('set-app', 'Application de la commande', h`<form class="form" data-form="order-app" data-id="${o.id}">
  <p class="small muted">Application indiquée par le client : <strong>${o.player || 'aucune'}</strong>. Choisissez celle à livrer : l’accès du stock correspondant pourra ensuite être proposé (durée : ${o.durationLabel || '—'}).</p>
  <label>Application<select id="oa-app" name="player" required><option value="">Choisir…</option>${APPS.map(([v, l]) => h`<option value="${v}"${sel(prof.app, v)}>${l}</option>`)}</select></label>
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer l’application</button></div></form>`) : ''}
${o.status === 'paid' ? modal('assign', 'Attribuer un accès', avail.length ? h`<form class="form" data-form="order-assign" data-id="${o.id}">
  <label>Accès compatible (${appLabel(prof.app)} — ${prof.months} mois)<select id="as-acc" name="accessId" required>${avail.map((x) => h`<option value="${x.id}">${accLabel(x)} — ${appLabel(x.accessType)} — ${durLabel(x.durationMonths)} — ajouté le ${date(x.createdAt)}${x.note ? ` — ${x.note.slice(0, 40)}` : ''}</option>`)}</select><small>Un accès ne peut être attribué qu’à une seule commande.</small></label>
  <label class="check"><input id="as-activate" type="checkbox" name="activate" value="1" checked><span>Activer immédiatement (début aujourd’hui, fin dans ${o.durationDays} jours)</span></label>
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('key')}Attribuer</button></div></form>`
  : emptyM('key', 'Aucun accès compatible', prof.app && prof.months ? `Aucun accès ${appLabel(prof.app)} — ${prof.months} mois disponible dans le stock.` : 'Application ou durée de la commande non précisée.', h`<a class="btn btn-primary" ${M('acces-nouveau')}>${icon('plus')}Ajouter des accès</a>`)) : ''}
${o.status === 'preparing' ? modal('activate', 'Activer l’accès', h`<form class="form" data-form="order-activate" data-id="${o.id}"><label>Date de début<input id="ac-start" type="date" name="start" value="${dayKey(new Date())}" required><small>La date de fin est calculée automatiquement (${o.durationDays} jours).</small></label><div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Activer</button></div></form>`) : ''}`,
  { sub: `${o.offerName} · ${money(o.amountCents)}`, crumb: ['commandes', 'Commandes'] });
}

/* ---------- Clients ---------- */
function customerForm(c = {}, formName, withPw = false) {
  return h`<form class="form" data-form="${formName}" data-id="${c.id || ''}">
  <div class="form-row"><label>Prénom<input id="${formName}-fn" name="firstName" required maxlength="80" value="${c.firstName || ''}"></label><label>Nom<input id="${formName}-ln" name="lastName" required maxlength="80" value="${c.lastName || ''}"></label></div>
  <div class="form-row"><label>Email<input id="${formName}-em" type="email" value="${c.email || ''}" readonly></label><label>Téléphone<input id="${formName}-ph" name="phone" maxlength="25" value="${c.phone || ''}"></label></div>
  ${withPw ? h`<label>Mot de passe provisoire<input id="${formName}-pw" type="text" name="password" required minlength="8" autocomplete="off"><small>À transmettre au client, qui pourra le modifier depuis son compte.</small></label>` : ''}
  <label>Note interne<textarea id="${formName}-nt" name="internalNote" rows="2" maxlength="2000">${c.internalNote || ''}</textarea></label>
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
}
function vCustomers() {
  const q = F('cust.q').toLowerCase(); const st = F('cust.status'); const fl = F('cust.filter');
  const spent = (id) => S.orders.filter((o) => o.customerId === id && PAID.includes(o.status)).reduce((s, o) => s + o.amountCents, 0);
  const activeSubs = (id) => S.subscriptions.filter((s) => s.customerId === id && subStatus(s) === 'active').length;
  let list = [...S.customers].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (q) list = list.filter((c) => has(`${c.firstName} ${c.lastName}`, q) || has(`${c.lastName} ${c.firstName}`, q) || has(c.email, q) || has(c.phone, q) || has(c.pseudo, q));
  if (st) list = list.filter((c) => c.status === st);
  if (fl === 'actifs') list = list.filter((c) => activeSubs(c.id));
  if (fl === 'sans') list = list.filter((c) => !S.orders.some((o) => o.customerId === c.id));
  const { items, foot } = paginate(list, 'cust');
  return mgrShell('Clients', h`<section class="panel">
  <div class="toolbar">${searchBox('cust.q', 'Nom, email, téléphone…')}${tabs('cust.status', [['', 'Tous'], ['active', 'Actifs'], ['suspended', 'Suspendus']], st)}${tabs('cust.filter', [['', 'Tous'], ['actifs', 'Avec abonnement actif'], ['sans', 'Sans commande']], fl)}</div>
  ${items.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>Client</th><th>Contact</th><th>Inscription</th><th class="num">Commandes</th><th class="num">Total payé</th><th>Abonnement</th><th>Compte</th></tr></thead>
  <tbody>${items.map((c) => { const n = activeSubs(c.id); return h`<tr data-go-row="mgr:client:${c.id}"><td><a class="strong" ${M(`client:${c.id}`)}>${c.firstName} ${c.lastName}</a></td><td>${c.email}${c.pseudo ? h`<small class="muted block">@${c.pseudo}</small>` : ''}${c.phone ? h`<small class="muted block">${c.phone}</small>` : ''}</td><td>${date(c.createdAt)}</td>
    <td class="num">${S.orders.filter((o) => o.customerId === c.id).length}</td><td class="num">${money(spent(c.id))}</td><td>${n ? h`<span class="badge tone-ok">${n} actif${n > 1 ? 's' : ''}</span>` : h`<span class="muted">—</span>`}</td><td>${badge(CUSTOMER_STATUS, c.status)}</td></tr>`; })}</tbody></table></div>${foot}`
    : emptyM('users', q || st || fl ? 'Aucun client ne correspond' : 'Aucun client pour le moment', q || st || fl ? 'Modifiez la recherche ou les filtres.' : 'Les clients apparaissent ici dès leur inscription sur la boutique.')}
</section>`, { sub: `${S.customers.length} clients au total · les clients créent leur compte sur la boutique` });
}
function vCustomer(id) {
  const c = findBy(S.customers, id);
  if (!c) return mgrShell('Client introuvable', emptyM('users', 'Client introuvable'), { crumb: ['clients', 'Clients'] });
  const ords = S.orders.filter((o) => o.customerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const subs = S.subscriptions.filter((s) => s.customerId === id);
  const accs = S.accesses.filter((a) => a.customerId === id);
  const hist = S.audit.filter((a) => (a.entity === 'customer' && a.entityId === id) || ords.some((o) => a.entity === 'order' && a.entityId === o.id) || accs.some((x) => a.entity === 'access' && a.entityId === x.id)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 60);
  const spent = ords.filter((o) => PAID.includes(o.status)).reduce((s, o) => s + o.amountCents, 0);
  const offers = S.offers.filter((o) => o.status === 'active').sort(bySort);
  return mgrShell(`${c.firstName} ${c.lastName}`, h`<div class="detail-grid">
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('user')}Fiche client</h2>${badge(CUSTOMER_STATUS, c.status)}</div>
      <div class="kv-grid">${kv('Nom', c.lastName)}${kv('Prénom', c.firstName)}${kv('Pseudo', c.pseudo)}${kv('Email', c.email)}${kv('Téléphone', c.phone)}${kv('Inscription', dateTime(c.createdAt))}${kv('Dernière connexion', c.lastLoginAt ? dateTime(c.lastLoginAt) : null)}${kv('Commandes', ords.length)}${kv('Total payé', money(spent))}</div>
      ${c.internalNote ? h`<div class="note-box"><strong>Note interne</strong><p>${c.internalNote}</p></div>` : ''}
      ${c.resetRequestedAt ? h`<div class="notice">${icon('key')}<div><strong>Mot de passe oublié (${dateTime(c.resetRequestedAt)})</strong><p>Définissez un mot de passe provisoire ci-contre et transmettez-le au client.</p></div></div>` : ''}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('bag')}Commandes</h2>${offers.length ? openBtn('new-order', 'Créer une commande', 'plus', 'btn-ghost btn-sm') : ''}</div>
      ${ords.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>N°</th><th>Offre</th><th class="num">Montant</th><th>Date</th><th>Statut</th></tr></thead><tbody>${ords.map((o) => h`<tr data-go-row="mgr:commande:${o.id}"><td><a class="strong" ${M(`commande:${o.id}`)}>${o.number}</a></td><td>${o.offerName}</td><td class="num">${money(o.amountCents)}</td><td>${date(o.createdAt)}</td><td>${mgrOrderBadge(o)}</td></tr>`)}</tbody></table></div>` : emptyM('bag', 'Aucune commande')}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('calendar')}Abonnements</h2></div>
      ${subs.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>Offre</th><th>Commande</th><th>Début</th><th>Expiration</th><th>Statut</th></tr></thead><tbody>${subs.map((s) => h`<tr><td>${s.offerName}</td><td><a ${M(`abonnement:${s.id}`)}>${s.number}</a></td><td>${date(s.startDate)}</td><td>${date(s.endDate)}</td><td>${badge(SUB_STATUS, subStatus(s))}</td></tr>`)}</tbody></table></div>` : emptyM('calendar', 'Aucun abonnement')}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('key')}Accès associés</h2></div>
      ${accs.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>Accès</th><th>Type</th><th>Expiration</th><th>Statut</th></tr></thead><tbody>${accs.map((a) => h`<tr data-go-row="mgr:acces-detail:${a.id}"><td><a class="strong" ${M(`acces-detail:${a.id}`)}>${accLabel(a)}</a></td><td>${a.accessType}</td><td>${date(a.expiresAt)}</td><td>${badge(ACCESS_STATUS, a.status)}</td></tr>`)}</tbody></table></div>` : emptyM('key', 'Aucun accès')}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('history')}Historique</h2></div>
      ${hist.length ? h`<ul class="timeline">${hist.map((x) => h`<li><span class="dot"></span><div><strong>${x.action}</strong>${x.details ? h`<span class="muted"> — ${x.details}</span>` : ''}<small>${dateTime(x.at)} · ${actorLabel(x.actor)}</small></div></li>`)}</ul>` : emptyM('history', 'Aucun historique')}
    </section>
  </div>
  <aside class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('edit')}Modifier</h2></div>${customerForm(c, 'cust-edit')}</section>
    <section class="panel"><div class="panel-head"><h2>${icon('lock')}Compte</h2></div>
      <p class="small muted">Le client change son mot de passe lui-même. Vous pouvez lui envoyer un lien de réinitialisation par email.</p>${actBtn('cust-reset', 'Envoyer un lien de réinitialisation', { ic: 'mail', cls: 'btn-ghost btn-block', data: { email: c.email } })}
      <div class="sep"></div>
      ${c.status === 'active' ? actBtn('cust-status', 'Suspendre le compte', { ic: 'pause', cls: 'btn-danger btn-block', data: { id: c.id, to: 'suspended' }, confirm: 'Confirmer la suspension' }) : actBtn('cust-status', 'Réactiver le compte', { ic: 'refresh', cls: 'btn-primary btn-block', data: { id: c.id, to: 'active' } })}
    </section>
  </aside>
</div>
${offers.length ? modal('new-order', 'Créer une commande pour ce client', h`<form class="form" data-form="order-new" data-id="${c.id}">
  <label>Offre<select id="no-offer" name="offerId" required>${offers.map((o) => h`<option value="${o.id}">${o.name} — ${o.durationLabel} — ${money(o.priceCents)}</option>`)}</select></label>
  <label>Moyen de paiement <span class="opt">(facultatif)</span><input id="no-pm" name="paymentMethod" maxlength="80"></label>
  <p class="small muted">Une fois le paiement reçu, ouvrez la commande et cliquez sur « Client payé » pour saisir les identifiants.</p>
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Créer la commande</button></div></form>`) : ''}`,
  { sub: c.email, crumb: ['clients', 'Clients'] });
}

/* ---------- Abonnements ---------- */
const EXPIRE = { 30: 'Expire dans 30 j', 7: 'Expire dans 7 j', 1: 'Expire demain', expire: 'Expiré' };
function expiryMatch(iso, v) {
  if (!v || !iso) return !v;
  const t = Date.now(); const e = new Date(iso).getTime();
  if (v === 'expire') return e <= t;
  if (v === '1') { const tom = dayKey(new Date(t + DAY)); return dayKey(iso) === tom; }
  return e > t && e <= t + Number(v) * DAY;
}
function vSubs() {
  const st = F('subs.status'); const ex = F('subs.exp'); const q = F('subs.q').toLowerCase();
  let list = S.subscriptions.map((s) => ({ ...s, eff: subStatus(s) }));
  const counts = {}; list.forEach((s) => { counts[s.eff] = (counts[s.eff] || 0) + 1; });
  if (st) list = list.filter((s) => s.eff === st);
  if (ex) list = list.filter((s) => (ex === 'expire' || s.eff === 'active') && expiryMatch(s.endDate, ex));
  if (q) list = list.filter((s) => { const w = subWho(s); return has(w.name, q) || has(w.email, q) || has(w.phone, q) || has(w.pseudo, q) || has(s.number, q) || has(s.offerName, q); });
  list.sort((a, b) => (a.eff === 'active' ? -1 : 1) - (b.eff === 'active' ? -1 : 1) || String(a.endDate).localeCompare(String(b.endDate)));
  const { items, foot } = paginate(list, 'subs');
  return mgrShell('Abonnements', h`<section class="panel">
  <div class="toolbar">${searchBox('subs.q', 'Client, email, commande, offre…')}${tabs('subs.status', [['', 'Tous', S.subscriptions.length], ...Object.entries(SUB_STATUS).map(([k2, v]) => [k2, v.label, counts[k2] || 0])], st)}${tabs('subs.exp', [['', 'Toutes échéances'], ...Object.entries(EXPIRE)], ex)}</div>
  ${items.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>Client</th><th>Offre</th><th>Commande</th><th>Accès</th><th>Début</th><th>Expiration</th><th>Restant</th><th>Statut</th></tr></thead>
  <tbody>${items.map((s) => { const d = daysLeft(s.endDate); const a = findBy(S.accesses, s.accessId); const w = subWho(s); const o = findBy(S.orders, s.orderId); return h`<tr data-go-row="mgr:abonnement:${s.id}"><td>${s.customerId ? h`<a class="strong" ${M(`client:${s.customerId}`)}>${w.name}</a>` : h`<a class="strong" ${M(`abonnement:${s.id}`)}>${w.name}</a> <span class="badge tone-muted">Sans compte</span>`}</td><td>${s.offerName}</td><td>${o ? h`<a ${M(`commande:${o.id}`)}>${o.number}</a>` : h`<a ${M(`abonnement:${s.id}`)}>${s.number}</a> <span class="muted small">(ajouté à la main)</span>`}</td><td>${a ? h`<a ${M(`acces-detail:${a.id}`)}>${accLabel(a)}</a>` : '—'}</td><td>${date(s.startDate)}</td><td>${date(s.endDate)}</td>
    <td>${s.eff === 'active' ? h`<span class="badge ${d <= 1 ? 'tone-danger' : d <= 7 ? 'tone-warn' : 'tone-muted'}">${d <= 0 ? 'Aujourd’hui' : `${d} j`}</span>` : '—'}</td><td>${badge(SUB_STATUS, s.eff)}</td></tr>`; })}</tbody></table></div>${foot}`
    : emptyM('calendar', st || ex || q ? 'Aucun abonnement ne correspond' : 'Aucun abonnement', 'Un abonnement est créé à l’activation d’une commande, ou ajouté à la main pour un client existant.', h`<a class="btn btn-primary" ${M('abonnement-nouveau')}>${icon('plus')}Ajouter un abonnement</a>`)}
</section>`, { sub: 'Suivi des abonnements et des expirations', actions: h`<a class="btn btn-primary" ${M('abonnement-nouveau')}>${icon('plus')}Ajouter un abonnement</a>` });
}

/* ---------- Abonnement ajouté à la main (clients d'avant le site) ---------- */
const custOption = (c) => h`<option value="${c.email}">${c.firstName} ${c.lastName}${c.pseudo ? ` (${c.pseudo})` : ''}</option>`;
const custDatalist = () => h`<datalist id="cust-list">${[...S.customers].sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)).map(custOption)}</datalist>`;
const inputDate = (iso) => (iso ? dayKey(iso) : '');
function vSubNew() {
  const today = dayKey(new Date());
  return mgrShell('Ajouter un abonnement', h`${custDatalist()}<datalist id="offer-names">${S.offers.map((o) => h`<option value="${o.name}">`)}</datalist>
<form class="form" data-form="sub-new"><div class="two-col">
  <section class="panel"><div class="panel-head"><h2>${icon('user')}Client</h2></div>
    <label>Compte client <span class="opt">(facultatif)</span><input id="sn-customer" name="customer" list="cust-list" maxlength="160" autocomplete="off" placeholder="Nom ou e-mail du compte"><small>Laissez vide si le client n’a pas de compte : vous pourrez rattacher l’abonnement à son compte plus tard.</small></label>
    <p class="small muted">Sans compte client, renseignez au moins le nom ou le pseudo :</p>
    <label>Nom ou pseudo<input id="sn-name" name="holderName" maxlength="80"></label>
    <div class="form-row"><label>E-mail <span class="opt">(facultatif)</span><input id="sn-email" type="email" name="holderEmail" maxlength="160"></label>
    <label>Téléphone <span class="opt">(facultatif)</span><input id="sn-phone" type="tel" name="holderPhone" maxlength="25"></label></div>
    <label>Note interne <span class="opt">(facultatif)</span><input id="sn-note" name="note" maxlength="500" placeholder="Ex. client Snapchat depuis 2025"></label></section>
  <section class="panel"><div class="panel-head"><h2>${icon('calendar')}Abonnement</h2></div>
    <label>Offre<select id="sn-offer" name="offerId" data-offer-days><option value="">Choisir…</option>${S.offers.map((o) => h`<option value="${o.id}" data-days="${o.durationDays}">${o.name} (${o.durationLabel})</option>`)}<option value="autre">Autre durée</option></select></label>
    <label>Libellé de l’offre <span class="opt">(si « Autre durée »)</span><input id="sn-label" name="offerLabel" maxlength="80" list="offer-names"></label>
    <div class="form-row"><label>Début<input id="sn-start" type="date" name="start" required value="${today}"></label>
    <label>Fin<input id="sn-end" type="date" name="end" required><small>Remplie automatiquement selon l’offre, modifiable.</small></label></div>
    <h3 class="h-sub">${icon('key')}Identifiants <span class="opt">(facultatif)</span></h3>
    <label>Application<select id="ms-player" name="player"><option value="">Aucun pour le moment</option>${Object.keys(PLAYER_FIELDS).map((p) => h`<option value="${p}">${p}</option>`)}</select></label>
    ${Object.entries(PLAYER_FIELDS).map(([p, fields]) => h`<div class="cp-fields" data-player="${p}" hidden>
      ${fields.map(([k, l]) => h`<label>${l}<input id="ms-${p === 'iRON TV Max' ? 'i' : 's'}-${k}" name="${k}" required maxlength="500" autocomplete="off" disabled></label>`)}</div>`)}
    <p class="small muted">Avec un compte client rattaché, ces identifiants apparaissent dans son espace « Abonnements & accès ».</p>
  </section></div>
  <div class="form-actions"><a class="btn btn-ghost" ${M('abonnements')}>Annuler</a><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer l’abonnement</button></div>
</form>`, { crumb: ['abonnements', 'Abonnements'], sub: 'Pour un client qui avait déjà un abonnement avant le site' });
}
function vSub(id) {
  const s = findBy(S.subscriptions, id);
  if (!s) return mgrShell('Abonnement introuvable', emptyM('calendar', 'Abonnement introuvable'), { crumb: ['abonnements', 'Abonnements'] });
  const eff = subStatus(s); const w = subWho(s); const o = findBy(S.orders, s.orderId); const a = findBy(S.accesses, s.accessId); const d = daysLeft(s.endDate);
  return mgrShell(`Abonnement ${s.number}`, h`${custDatalist()}<div class="detail-grid">
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('calendar')}Abonnement</h2>${badge(SUB_STATUS, eff)}</div>
      <div class="kv-grid">${kv('Référence', s.number)}${kv('Offre', s.offerName)}${kv('Début', date(s.startDate))}${kv('Expiration', h`${date(s.endDate)}${eff === 'active' ? h` <span class="muted">(${d <= 0 ? 'aujourd’hui' : `dans ${d} j`})</span>` : ''}`)}
      ${kv('Origine', o ? h`<a ${M(`commande:${o.id}`)}>Commande ${o.number}</a>` : 'Ajouté à la main')}${kv('Identifiants', a ? h`<a ${M(`acces-detail:${a.id}`)}>Accès ${accLabel(a)} (${a.accessType})</a>` : null)}
      ${kv('Note interne', s.note)}${kv('Créé le', dateTime(s.createdAt))}</div>
      ${s.manual ? h`<div class="form-actions">${openBtn('sub-edit-dlg', 'Modifier', 'edit', 'btn-ghost')}</div>` : ''}</section>
  </div>
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('user')}Client</h2>${w.account ? h`<span class="badge tone-ok">Compte client</span>` : h`<span class="badge tone-muted">Sans compte</span>`}</div>
      <div class="kv-grid one">${kv('Nom', w.account ? h`<a ${M(`client:${s.customerId}`)}>${w.name}</a>` : w.name)}${kv('E-mail', w.email)}${kv('Téléphone', w.phone)}</div>
      ${w.account ? h`<p class="small muted">${icon('check')} Visible dans l’espace client de ce compte.</p>` : h`
      <form class="form" data-form="sub-attach" data-id="${s.id}"><h3 class="h-sub">${icon('link')}Associer à un compte client</h3>
        <label>Compte client<input id="sa-customer" name="customer" list="cust-list" required maxlength="160" autocomplete="off" placeholder="Rechercher par nom ou e-mail"></label>
        <p class="small muted">L’abonnement existant est rattaché au compte (aucun doublon) et apparaît dans l’espace du client.</p>
        <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Associer à ce compte</button></div></form>`}
    </section>
  </div>
</div>
${s.manual ? modal('sub-edit-dlg', 'Modifier l’abonnement', h`<form class="form" data-form="sub-edit" data-id="${s.id}">
  ${w.account ? '' : h`<label>Nom ou pseudo<input id="se-name" name="holderName" required maxlength="80" value="${s.holderName || ''}"></label>
  <div class="form-row"><label>E-mail<input id="se-email" type="email" name="holderEmail" maxlength="160" value="${s.holderEmail || ''}"></label><label>Téléphone<input id="se-phone" type="tel" name="holderPhone" maxlength="25" value="${s.holderPhone || ''}"></label></div>`}
  <label>Offre<input id="se-offer" name="offerName" required maxlength="80" value="${s.offerName}"></label>
  <div class="form-row"><label>Début<input id="se-start" type="date" name="start" required value="${inputDate(s.startDate)}"></label><label>Fin<input id="se-end" type="date" name="end" required value="${inputDate(s.endDate)}"></label></div>
  <label>Note interne<input id="se-note" name="note" maxlength="500" value="${s.note || ''}"></label>
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`) : ''}`, { crumb: ['abonnements', 'Abonnements'] });
}

/* ---------- Comptabilité ---------- */
const ACCT_CATEGORIES = { income: ['Vente d’abonnement', 'Autre recette'], expense: ['Achat de codes', 'Publicité', 'Frais divers'] };
const ACCT_PERIODS = [['today', 'Aujourd’hui'], ['week', 'Semaine'], ['month', 'Mois'], ['year', 'Année'], ['custom', 'Personnalisée'], ['all', 'Tout']];
const addDays = (key, n) => { const t = new Date(`${key}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
/** Bornes (AAAA-MM-JJ, heure de Paris) de la période choisie */
function acctRange(per) {
  const today = dayKey(new Date());
  if (per === 'today') return [today, today];
  if (per === 'week') { const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; const from = addDays(today, -dow); return [from, addDays(from, 6)]; }
  if (per === 'month') { const m = today.slice(0, 7); return [`${m}-01`, addDays(`${addDays(`${m}-28`, 4).slice(0, 7)}-01`, -1)]; }
  if (per === 'year') return [`${today.slice(0, 4)}-01-01`, `${today.slice(0, 4)}-12-31`];
  if (per === 'custom') { const f = F('acct.from') || `${today.slice(0, 7)}-01`; const t = F('acct.to') || today; return f <= t ? [f, t] : [t, f]; }
  return [null, null];
}
const fmtKey = (k) => (k ? `${k.slice(8, 10)}/${k.slice(5, 7)}/${k.slice(0, 4)}` : '');
let acctEdit = null;
function vAccounting() {
  const per = F('acct.period', 'month'); const kindF = F('acct.kind'); const [from, to] = acctRange(per);
  const inPeriod = S.accounting.filter((e) => (!from || e.date >= from) && (!to || e.date <= to));
  const inc = inPeriod.filter((e) => e.kind === 'income').reduce((t, e) => t + e.amountCents, 0);
  const exp = inPeriod.filter((e) => e.kind === 'expense').reduce((t, e) => t + e.amountCents, 0);
  const net = inc - exp;
  const fromOrders = inPeriod.filter((e) => e.orderId).reduce((t, e) => t + e.amountCents, 0);
  const cats = {}; inPeriod.forEach((e) => { const k = `${e.kind}|${e.category}`; cats[k] = (cats[k] || 0) + e.amountCents; });
  let list = inPeriod.filter((e) => !kindF || e.kind === kindF).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const { items, foot } = paginate(list, 'acct', 40);
  const ed = acctEdit ? findBy(S.accounting, acctEdit) : null; const cur = ed || { kind: 'expense', date: dayKey(new Date()), category: 'Achat de codes' };
  const allCats = [...new Set([...ACCT_CATEGORIES.income, ...ACCT_CATEGORIES.expense, ...S.accounting.filter((e) => !e.orderId).map((e) => e.category)])];
  return mgrShell('Comptabilité', h`
<section class="panel acct-period"><div class="toolbar">${tabs('acct.period', ACCT_PERIODS, per)}
  ${per === 'custom' ? h`<div class="acct-dates"><label>Du<input id="acct-from" type="date" data-filter="acct.from" value="${from}"></label><label>au<input id="acct-to" type="date" data-filter="acct.to" value="${to}"></label></div>` : ''}</div>
  <p class="small muted">${from ? (from === to ? `Période : ${fmtKey(from)}` : `Période : du ${fmtKey(from)} au ${fmtKey(to)}`) : 'Période : toutes les écritures'}</p></section>
<section class="stats-grid acct-stats">
  ${stat({ label: 'Recettes', value: money(inc), ic: 'arrowDown', tone: 'ok', hint: `dont ${money(fromOrders)} de commandes payées` })}
  ${stat({ label: 'Dépenses', value: money(exp), ic: 'arrowUp', tone: 'danger', hint: `${inPeriod.filter((e) => e.kind === 'expense').length} dépense(s)` })}
  ${stat({ label: 'Résultat net', value: money(net), ic: 'chart', tone: net < 0 ? 'danger' : 'hero', hint: 'Recettes − dépenses' })}
</section>
<div class="two-col acct-top">
    <section class="panel"><div class="panel-head"><h2>${icon(ed ? 'edit' : 'plus')}${ed ? 'Modifier l’écriture' : 'Ajouter une écriture'}</h2></div>
      <datalist id="acct-cats">${allCats.map((c) => h`<option value="${c}">`)}</datalist>
      <form class="form" data-form="acct-save" data-id="${ed ? ed.id : ''}">
        <label>Type<select id="ac-kind" name="kind"><option value="expense"${sel(cur.kind, 'expense')}>Dépense</option><option value="income"${sel(cur.kind, 'income')}>Recette / gain</option></select></label>
        <div class="form-row"><label>Montant (€)<input id="ac-amount" name="amount" required inputmode="decimal" maxlength="12" placeholder="0,00" value="${ed ? centsInput(ed.amountCents) : ''}"></label>
        <label>Date<input id="ac-date" type="date" name="date" required value="${cur.date}"></label></div>
        <label>Catégorie<input id="ac-cat" name="category" required maxlength="60" list="acct-cats" value="${cur.category}"><small>Choisissez dans la liste ou tapez une nouvelle catégorie.</small></label>
        <label>Description / note <span class="opt">(facultatif)</span><textarea id="ac-desc" name="description" rows="2" maxlength="500" placeholder="Ex. 20 codes iRON TV Max">${ed ? ed.description || '' : ''}</textarea></label>
        <div class="form-actions">${ed ? actBtn('acct-cancel', 'Annuler', { cls: 'btn-ghost' }) : ''}<button class="btn btn-primary" type="submit">${icon('check')}${ed ? 'Enregistrer' : 'Ajouter'}</button></div>
      </form></section>
  <div class="stack">
    ${Object.keys(cats).length ? h`<section class="panel"><div class="panel-head"><h2>${icon('layers')}Par catégorie</h2></div>
      <div class="kv-grid one">${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, c]) => { const [kind, cat] = k.split('|'); return kv(h`${kind === 'income' ? 'Recette' : 'Dépense'} · ${cat}`, h`<span class="${kind === 'income' ? 'acct-in' : 'acct-out'}">${kind === 'income' ? '+' : '−'} ${money(c)}</span>`); })}</div></section>` : ''}
    <div class="notice">${icon('shield')}<div><strong>Recettes automatiques</strong><p>Chaque commande passée à « Payée » crée une seule recette « Commande #… », même si son statut change ensuite. Elles ne se modifient pas ici.</p></div></div>
  </div>
</div>
    <section class="panel"><div class="panel-head"><h2>${icon('list')}Écritures</h2>${tabs('acct.kind', [['', 'Toutes'], ['income', 'Recettes'], ['expense', 'Dépenses']], kindF)}</div>
      ${items.length ? h`<div class="table-wrap"><table class="table acct-table"><thead><tr><th>Date</th><th>Type</th><th>Catégorie</th><th>Description</th><th class="num">Montant</th><th></th></tr></thead>
      <tbody>${items.map((e) => { const o = findBy(S.orders, e.orderId); return h`<tr><td>${fmtKey(e.date)}</td><td>${e.kind === 'income' ? h`<span class="badge tone-ok">Recette</span>` : h`<span class="badge tone-danger">Dépense</span>`}</td><td>${e.category}</td>
        <td>${o ? h`<a ${M(`commande:${o.id}`)}>${e.description || `Commande #${o.number}`}</a>` : e.description || h`<span class="muted">—</span>`}</td>
        <td class="num strong ${e.kind === 'income' ? 'acct-in' : 'acct-out'}">${e.kind === 'income' ? '+' : '−'} ${money(e.amountCents)}</td>
        <td class="num">${e.orderId ? h`<span class="muted small">Automatique</span>` : h`<div class="row-gap end">${actBtn('acct-edit', 'Modifier', { data: { id: e.id } })}${actBtn('acct-delete', 'Supprimer', { cls: 'btn-ghost btn-sm danger-text', data: { id: e.id }, confirm: 'Confirmer' })}</div>`}</td></tr>`; })}</tbody></table></div>${foot}`
    : emptyM('chart', 'Aucune écriture sur cette période', 'Les commandes payées s’ajoutent automatiquement en recettes. Ajoutez vos dépenses (achat de codes…) avec le formulaire.')}</section>`, { sub: 'Recettes, dépenses et résultat net' });
}

/* ---------- Accès ---------- */
function vAccesses() {
  const st = F('acc.status'); const ex = F('acc.exp'); const q = F('acc.q').toLowerCase();
  const stock = F('acc.stock');
  const avail = (app, m) => S.accesses.filter((a) => a.accessType === app && a.durationMonths === m && a.status === 'available' && !a.orderId).length;
  const total = (app, m) => S.accesses.filter((a) => a.accessType === app && a.durationMonths === m).length;
  const incomplete = S.accesses.filter((a) => !profileComplete(a));
  const counts = {}; S.accesses.forEach((a) => { counts[a.status] = (counts[a.status] || 0) + 1; });
  let list = [...S.accesses].sort((a, b) => (b.ref || 0) - (a.ref || 0));
  if (st) list = list.filter((a) => a.status === st);
  if (stock === 'incomplete') list = list.filter((a) => !profileComplete(a));
  else if (stock) { const [sa, sm] = stock.split('|'); list = list.filter((a) => a.accessType === sa && a.durationMonths === Number(sm)); }
  if (ex) list = list.filter((a) => (ex === 'expire' || a.status === 'active') && expiryMatch(a.expiresAt, ex));
  if (q) list = list.filter((a) => has(accLabel(a), q) || String(a.username).toLowerCase() === q || has(custName(a.customerId), q) || has(appLabel(a.accessType), q) || has((findBy(S.orders, a.orderId) || {}).number, q) || has(a.note, q));
  const { items, foot } = paginate(list, 'acc');
  return mgrShell('Accès', h`
<section class="stock-grid">${APPS.map(([app, l]) => h`<div class="stock-app"><p class="stock-app-name">${l}</p><div class="stock-row">${DURS.map((m) => { const k = `${app}|${m}`; return h`<button type="button" class="stock-card${avail(app, m) ? '' : ' is-empty'}" data-act="filter" data-k="acc.stock" data-v="${stock === k ? '' : k}"${stock === k ? raw(' aria-pressed="true"') : ''}><span>${m} mois</span><strong>${avail(app, m)}</strong><small>disponible(s) / ${total(app, m)}</small></button>`; })}</div></div>`)}
  ${incomplete.length ? h`<div class="stock-app"><p class="stock-app-name">À compléter</p><div class="stock-row"><button type="button" class="stock-card is-warn" data-act="filter" data-k="acc.stock" data-v="${stock === 'incomplete' ? '' : 'incomplete'}"><span>Application / durée</span><strong>${incomplete.length}</strong><small>anciens accès</small></button></div></div>` : ''}</section>
<section class="panel">
  <div class="toolbar">${searchBox('acc.q', 'N° d’accès, identifiant exact, client, commande, note…')}
    ${tabs('acc.status', [['', 'Tous', S.accesses.length], ...Object.entries(ACCESS_STATUS).map(([k2, v]) => [k2, v.label, counts[k2] || 0])], st)}
    ${tabs('acc.exp', [['', 'Toutes échéances'], ...Object.entries(EXPIRE)], ex)}
    ${stock ? h`<button type="button" class="btn btn-ghost btn-sm" data-act="filter" data-k="acc.stock" data-v="">${icon('x')}${stock === 'incomplete' ? 'À compléter' : `${appLabel(stock.split('|')[0])} — ${stock.split('|')[1]} mois`}</button>` : ''}</div>
  ${items.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>Accès</th><th>Application</th><th>Durée</th><th>Identifiant</th><th>Statut</th><th>Client</th><th>Commande</th><th>Expiration</th><th>Créé le</th></tr></thead>
  <tbody>${items.map((a) => { const d = daysLeft(a.expiresAt); const o = findBy(S.orders, a.orderId); return h`<tr data-go-row="mgr:acces-detail:${a.id}">
    <td><a class="strong" ${M(`acces-detail:${a.id}`)}>${accLabel(a)}</a></td><td>${appLabel(a.accessType)}</td><td>${a.durationMonths ? `${a.durationMonths} mois` : h`<span class="badge tone-warn">À compléter</span>`}</td><td><code>${mask(a.username)}</code></td><td>${badge(ACCESS_STATUS, a.status)}</td>
    <td>${a.customerId ? h`<a ${M(`client:${a.customerId}`)}>${custName(a.customerId)}</a>` : h`<span class="muted">—</span>`}</td><td>${o ? h`<a ${M(`commande:${o.id}`)}>${o.number}</a>` : h`<span class="muted">—</span>`}</td>
    <td>${a.expiresAt ? h`${date(a.expiresAt)}${a.status === 'active' && d <= 7 ? h` <span class="badge ${d <= 1 ? 'tone-danger' : 'tone-warn'}">${d <= 0 ? 'auj.' : `${d} j`}</span>` : ''}` : h`<span class="muted">—</span>`}</td><td>${date(a.createdAt)}</td></tr>`; })}</tbody></table></div>${foot}`
    : emptyM('key', st || q || ex || stock ? 'Aucun accès ne correspond' : 'Aucun accès en stock', 'Ajoutez manuellement les accès fournis par votre fournisseur autorisé.', h`<a class="btn btn-primary" ${M('acces-nouveau')}>${icon('plus')}Ajouter des accès</a>`)}
</section>`, { sub: 'Saisie manuelle, sans API tierce. Visibles uniquement par l’équipe.', actions: h`<a class="btn btn-primary" ${M('acces-nouveau')}>${icon('plus')}Ajouter des accès</a>` });
}
function vAccessNew() {
  /* Application + durée en listes ; les champs s'adaptent à l'application (contrôlés aussi par la base) */
  const appSelect = (id) => h`<label>Application<select id="${id}" name="accessType" required data-app-fields><option value="">Choisir…</option>${APPS.map(([v2, l]) => h`<option value="${v2}">${l}</option>`)}</select></label>`;
  const durSelect = (id) => h`<label>Durée<select id="${id}" name="duration" required><option value="">Choisir…</option>${DURS.map((m) => h`<option value="${m}">${m} mois</option>`)}</select></label>`;
  return mgrShell('Ajouter des accès', h`<div class="two-col">
  <section class="panel"><div class="panel-head"><h2>${icon('plus')}Ajouter un accès</h2></div>
    <form class="form" data-form="acc-new"><div class="form-row">${appSelect('an-app')}${durSelect('an-dur')}</div>
      <label>Identifiant<input id="an-user" name="username" required maxlength="200" autocomplete="off"></label>
      <div class="app-fields" data-app="Smarters Player Lite" hidden>
        <label>Mot de passe<input id="an-pw" name="password" required maxlength="200" autocomplete="off" disabled></label>
        <label>URL<input id="an-url" name="extra" required maxlength="1000" autocomplete="off" inputmode="url" placeholder="http://…" disabled></label></div>
      <label>Note interne <span class="opt">(facultatif)</span><input id="an-note" name="note" maxlength="500"></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Ajouter au stock</button></div></form></section>
  <section class="panel"><div class="panel-head"><h2>${icon('list')}Import en lot</h2></div>
    <form class="form" data-form="acc-import"><div class="form-row">${appSelect('ai-app')}${durSelect('ai-dur')}</div>
      <label>Accès (un par ligne)<textarea id="ai-lines" name="lines" rows="10" required class="mono"></textarea>
        <small class="app-fields" data-app="iRON TV Max" hidden>iRON TV MAX : un identifiant par ligne.</small>
        <small class="app-fields" data-app="Smarters Player Lite" hidden>Smarters Player Lite : identifiant ; mot de passe ; URL (séparateur « ; » ou tabulation, copier-coller depuis un tableur).</small></label>
      <label>Note interne commune <span class="opt">(facultatif)</span><input id="ai-note" name="note" maxlength="500"></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('download')}Importer</button></div></form></section>
</div>
<div class="notice">${icon('shield')}<div><strong>Stock par application et durée</strong><p>Chaque accès est rangé par application et par durée. Une commande ne peut recevoir qu’un accès de la même application et de la même durée. Les accès iRON TV MAX peuvent être ajoutés à l’avance : leur durée démarre à l’activation par le client.</p></div></div>`, { crumb: ['acces', 'Accès'] });
}
let revealed = null;
function vAccess(id) {
  const a = findBy(S.accesses, id);
  if (!a) return mgrShell('Accès introuvable', emptyM('key', 'Accès introuvable'), { crumb: ['acces', 'Accès'] });
  const o = findBy(S.orders, a.orderId); const show = revealed === a.id; const d = daysLeft(a.expiresAt);
  const paidOrders = a.status === 'available' && profileComplete(a) ? S.orders.filter((x) => { const p = orderStockProfile(x); return x.status === 'paid' && !x.accessId && p.app === a.accessType && p.months === a.durationMonths; }) : [];
  const smarters = a.accessType === 'Smarters Player Lite';
  const choices = { available: [], assigned: ['available', 'suspended'], active: ['suspended', 'expired'], expired: ['active', 'suspended', 'available'], suspended: ['active', 'expired', 'available'] }[a.status];
  return mgrShell(`Accès ${accLabel(a)}`, h`<div class="detail-grid">
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('key')}Identifiants</h2>${badge(ACCESS_STATUS, a.status)}</div>
      ${show ? h`<div class="cred-list">
        <div class="cred"><span>Identifiant</span><code>${a.username}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="${a.username}">${icon('copy')}Copier</button></div>
        <div class="cred"><span>Mot de passe</span><code>${a.password || '—'}</code>${a.password ? h`<button type="button" class="btn btn-ghost btn-sm" data-copy="${a.password}">${icon('copy')}Copier</button>` : ''}</div>
        ${a.extra ? h`<div class="cred"><span>${smarters ? 'URL' : 'Informations'}</span><code>${a.extra}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="${a.extra}">${icon('copy')}Copier</button></div>` : ''}</div>
        <p class="small muted">${icon('eye')} Consultation enregistrée dans le journal. <a href="#" data-act="hide-cred">Masquer</a></p>`
      : h`<div class="kv-grid">${kv('Identifiant', h`<code>${mask(a.username)}</code>`)}${kv('Mot de passe', a.password ? h`<code>••••••••</code>` : '—')}</div>${actBtn('reveal', 'Afficher les identifiants', { ic: 'eye', data: { id: a.id } })}`}
    </section>
    <section class="panel"><div class="panel-head"><h2>${icon('list')}Informations</h2></div>
      <div class="kv-grid">${kv('Application', appLabel(a.accessType))}${kv('Durée', a.durationMonths ? `${a.durationMonths} mois` : h`<span class="badge tone-warn">À compléter</span>`)}${kv('Créé le', dateTime(a.createdAt))}${kv('Client', a.customerId ? h`<a ${M(`client:${a.customerId}`)}>${custName(a.customerId)}</a>` : null)}${kv('Commande', o ? h`<a ${M(`commande:${o.id}`)}>${o.number}</a> ${mgrOrderBadge(o)}` : null)}${kv('Attribué le', a.assignedAt ? dateTime(a.assignedAt) : null)}${kv('Début', date(a.startDate))}${kv('Expiration', a.expiresAt ? h`${date(a.expiresAt)}${a.status === 'active' ? h` <span class="muted">(${d <= 0 ? 'aujourd’hui' : `dans ${d} j`})</span>` : ''}` : null)}${kv('Mis à jour', dateTime(a.updatedAt))}</div>
      ${a.note ? h`<div class="note-box"><strong>Note interne</strong><p>${a.note}</p></div>` : ''}
      ${profileComplete(a) ? '' : h`<div class="notice">${icon('alert')}<div><strong>Application / durée à compléter</strong><p>Cet accès n’est proposé à aucune commande tant que son application et sa durée ne sont pas renseignées (formulaire « Modifier »).</p></div></div>`}</section>
    <section class="panel"><div class="panel-head"><h2>${icon('history')}Historique de l’accès</h2></div>
      <ul class="timeline">${[...(a.events || [])].reverse().map((e) => h`<li><span class="dot"></span><div><strong>${e.event}</strong>${e.details ? h`<span class="muted"> — ${e.details}</span>` : ''}<small>${dateTime(e.at)} · ${actorLabel(e.actor)}</small></div></li>`)}</ul></section>
  </div>
  <aside class="stack">
    ${a.status === 'available' ? h`<section class="panel panel-accent"><div class="panel-head"><h2>${icon('bolt')}Attribuer</h2></div>
      ${paidOrders.length ? h`<form class="form" data-form="acc-assign" data-id="${a.id}"><label>Commande payée compatible (${appLabel(a.accessType)} — ${a.durationMonths} mois)<select id="aa-order" name="orderId" required>${paidOrders.map((x) => h`<option value="${x.id}">${x.number} — ${custName(x.customerId)} — ${x.offerName}</option>`)}</select></label>
        <label class="check"><input id="aa-act" type="checkbox" name="activate" value="1" checked><span>Activer immédiatement</span></label><button class="btn btn-primary btn-block" type="submit">${icon('key')}Attribuer</button></form>` : h`<p class="muted small">${profileComplete(a) ? `Aucune commande payée ${appLabel(a.accessType)} — ${a.durationMonths} mois en attente d’accès.` : 'Complétez l’application et la durée de cet accès pour pouvoir l’attribuer.'}</p>`}</section>` : ''}
    <section class="panel"><div class="panel-head"><h2>${icon('edit')}Modifier</h2></div>
      <form class="form" data-form="acc-edit" data-id="${a.id}">
        <div class="form-row"><label>Application<select id="ae-app" name="app" required>${profileComplete(a) ? '' : h`<option value="">À compléter${a.accessType && !APPS.some(([x]) => x === a.accessType) ? ` (actuel : ${a.accessType})` : ''}</option>`}${APPS.map(([v2, l]) => h`<option value="${v2}"${sel(a.accessType, v2)}>${l}</option>`)}</select></label>
        <label>Durée<select id="ae-dur" name="duration" required>${a.durationMonths ? '' : h`<option value="">À compléter</option>`}${DURS.map((m) => h`<option value="${m}"${sel(a.durationMonths, m)}>${m} mois</option>`)}</select></label></div>
        <label>Identifiant<input id="ae-user" name="username" maxlength="200" autocomplete="off" placeholder="Laisser vide pour ne pas modifier"></label>
        <label>Mot de passe<input id="ae-pw" name="password" maxlength="200" autocomplete="off" placeholder="Laisser vide pour ne pas modifier"></label>
        <label>${smarters ? 'URL' : 'Informations complémentaires'}<textarea id="ae-extra" name="extra" rows="2" maxlength="1000" placeholder="Laisser vide pour ne pas modifier"></textarea></label>
        ${a.orderId ? h`<div class="form-row"><label>Début<input id="ae-start" type="date" name="start" value="${a.startDate ? dayKey(a.startDate) : ''}"></label><label>Expiration<input id="ae-exp" type="date" name="expires" value="${a.expiresAt ? dayKey(a.expiresAt) : ''}"></label></div>` : ''}
        <label>Note interne<textarea id="ae-note" name="note" rows="2" maxlength="500">${a.note || ''}</textarea></label>
        <button class="btn btn-primary btn-block" type="submit">${icon('check')}Enregistrer</button></form></section>
    ${choices.length ? h`<section class="panel"><div class="panel-head"><h2>${icon('refresh')}Statut</h2></div>
      <form class="form" data-form="acc-status" data-id="${a.id}"><label>Nouveau statut<select id="as-st" name="status">${choices.map((s) => h`<option value="${s}">${ACCESS_STATUS[s].label}${s === 'available' ? ' (remettre en stock)' : ''}</option>`)}</select></label>
        <label>Motif <span class="opt">(facultatif)</span><input id="as-reason" name="reason" maxlength="200"></label><button class="btn btn-ghost btn-block" type="submit">Appliquer</button></form></section>` : ''}
    ${isAdmin() && a.status === 'available' && !a.orderId ? h`<section class="panel">${actBtn('acc-delete', 'Supprimer cet accès', { ic: 'trash', cls: 'btn-danger btn-block', data: { id: a.id }, confirm: 'Confirmer la suppression' })}</section>` : ''}
  </aside>
</div>`, { sub: `${appLabel(a.accessType)} · ${durLabel(a.durationMonths)}`, crumb: ['acces', 'Accès'] });
}

/* ---------- Offres ---------- */
function vOffers() {
  const list = [...S.offers].sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.priceCents - b.priceCents);
  return mgrShell('Offres', list.length ? h`<div class="offer-admin-grid">${list.map((o) => {
    const ords = S.orders.filter((x) => x.offerId === o.id); const rev = ords.filter((x) => PAID.includes(x.status)).reduce((s, x) => s + x.amountCents, 0);
    return h`<article class="offer-admin ${o.status === 'inactive' ? 'is-off' : ''} ${o.featured ? 'is-featured' : ''}">
      <header><div><h2>${o.name}</h2><p class="muted small">${o.durationLabel} · ${o.durationDays} jours${o.badge ? ` · ${o.badge}` : ''}</p></div><span class="badge ${o.status === 'active' ? 'tone-ok' : 'tone-muted'}">${o.status === 'active' ? 'Active' : 'Désactivée'}</span></header>
      <p class="offer-admin-price">${money(o.priceCents)}</p>
      ${o.description ? h`<p class="small muted clamp">${o.description}</p>` : ''}
      <div class="chips">${offerDevices(o).map((d) => h`<span class="chip">${icon(d.icon)}${d.name}</span>`)}</div>
      <div class="mini-kv"><span>Commandes</span><strong>${ords.length}</strong><span>CA</span><strong>${money(rev)}</strong>${o.accessType ? h`<span>Type d’accès</span><strong>${o.accessType}</strong>` : ''}</div>
      <footer><a class="btn btn-ghost btn-sm" ${M(`offre:${o.id}`)}>${icon('edit')}Modifier</a>
        ${actBtn('offer-toggle', o.status === 'active' ? 'Désactiver' : 'Activer', { ic: o.status === 'active' ? 'pause' : 'check', data: { id: o.id } })}
        ${isAdmin() ? actBtn('offer-delete', 'Supprimer', { ic: 'trash', cls: 'btn-ghost btn-sm danger-text', data: { id: o.id }, confirm: 'Confirmer' }) : ''}
        <a class="btn btn-ghost btn-sm" href="${CFG.boutiqueUrl}/offre/${o.slug}" target="_blank" rel="noopener" title="Voir sur la boutique">${icon('eye')}</a></footer>
    </article>`;
  })}</div>` : emptyM('crown', 'Aucune offre', 'Créez votre première offre : elle apparaîtra immédiatement sur la boutique.', h`<a class="btn btn-primary" ${M('offre:new')}>${icon('plus')}Créer une offre</a>`),
  { sub: 'Toute modification est visible immédiatement sur la boutique.', actions: h`<a class="btn btn-primary" ${M('offre:new')}>${icon('plus')}Nouvelle offre</a>` });
}
function vOffer(id) {
  const isNew = id === 'new'; const o = isNew ? { status: 'active', deviceIds: [], advantages: [] } : findBy(S.offers, id);
  if (!o) return mgrShell('Offre introuvable', emptyM('crown', 'Offre introuvable'), { crumb: ['offres', 'Offres'] });
  const types = [...new Set([...S.accesses.map((a) => a.accessType), ...S.offers.map((x) => x.accessType).filter(Boolean)])];
  const sel2 = new Set(o.deviceIds || []);
  return mgrShell(isNew ? 'Nouvelle offre' : o.name, h`<form class="form form-grid" data-form="offer-save" data-id="${isNew ? '' : o.id}">
  <section class="panel"><div class="panel-head"><h2>${icon('crown')}Offre</h2></div>
    <label>Nom de l’offre<input id="of-name" name="name" required maxlength="80" value="${o.name || ''}"></label>
    <div class="form-row"><label>Prix (€)<input id="of-price" name="price" required inputmode="decimal" value="${o.priceCents !== undefined ? centsInput(o.priceCents) : ''}" placeholder="19,99"></label>
      <label>Durée (jours)<input id="of-days" type="number" name="durationDays" required min="1" max="3660" value="${o.durationDays || ''}" placeholder="30"><small>Sert à calculer la date d’expiration.</small></label></div>
    <label>Libellé de durée affiché<input id="of-dl" name="durationLabel" required maxlength="40" value="${o.durationLabel || ''}" placeholder="1 mois"></label>
    <label>Description<textarea id="of-desc" name="description" rows="4" maxlength="2000">${o.description || ''}</textarea></label>
    <label>Avantages <span class="opt">(un par ligne)</span><textarea id="of-adv" name="advantages" rows="5" maxlength="3000">${(o.advantages || []).join('\n')}</textarea></label>
  </section>
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('layers')}Appareils compatibles</h2></div>
      <div class="check-grid">${[...S.devices].sort(bySort).map((d) => h`<label class="check-card"><input type="checkbox" name="deviceIds" data-multi="1" value="${d.id}"${chk(sel2.has(d.id))}>${icon(d.icon)}<span>${d.name}</span></label>`)}</div>
      <p class="small muted">Gérer la liste : <a href="#" data-go="mgr:contenu" data-tab="appareils">Contenu → Appareils</a></p></section>
    <section class="panel"><div class="panel-head"><h2>${icon('settings')}Affichage & livraison</h2></div>
      <label>Statut<select id="of-status" name="status"><option value="active"${sel(o.status, 'active')}>Active (visible sur la boutique)</option><option value="inactive"${sel(o.status, 'inactive')}>Désactivée (masquée)</option></select></label>
      <div class="form-row"><label>Badge <span class="opt">(facultatif)</span><input id="of-badge" name="badge" maxlength="30" value="${o.badge || ''}" placeholder="Populaire"></label><label>Ordre d’affichage<input id="of-sort" type="number" name="sort" value="${o.sort || 0}"></label></div>
      <label class="check"><input id="of-feat" type="checkbox" name="featured" value="1"${chk(o.featured)}><span>Mettre en avant (carte néon)</span></label>
      <label>Type d’accès à attribuer <span class="opt">(facultatif)</span><input id="of-type" name="accessType" maxlength="60" list="of-types" value="${o.accessType || ''}"><small>Si renseigné, l’attribution automatique ne prendra que des accès de ce type.</small></label>
      <datalist id="of-types">${types.map((t) => h`<option value="${t}">`)}</datalist></section>
    <div class="form-actions"><a class="btn btn-ghost" ${M('offres')}>Annuler</a><button class="btn btn-primary" type="submit">${icon('check')}${isNew ? 'Créer l’offre' : 'Enregistrer'}</button></div>
  </div></form>`, { sub: isNew ? '' : 'Modifier l’offre', crumb: ['offres', 'Offres'] });
}

/* ---------- Guides ---------- */
const imgField = (id, name, current, removeName) => (true ? h`<label>${name === 'cover' || name === 'image' ? 'Image' : name}<input id="${id}" type="file" name="${name}" accept="image/png,image/jpeg,image/webp,image/gif"></label>${current ? h`<div class="img-preview"><img src="${blob(current)}" alt=""><label class="check"><input type="checkbox" name="${removeName}" value="1"><span>Retirer l’image</span></label></div>` : ''}` : h`<p class="small muted">${icon('image')} L’envoi d’images est disponible pour les éditeurs de l’artefact.</p>`);
function guideMeta(g = {}) {
  return h`<form class="form" data-form="guide-save" data-id="${g.id || ''}">
  <label>Titre<input id="gm-title-${g.id || 'n'}" name="title" required maxlength="120" value="${g.title || ''}" placeholder="Installation sur Fire Stick TV"></label>
  <div class="form-row"><label>Appareil<select id="gm-dev-${g.id || 'n'}" name="deviceId"><option value=""${sel(g.deviceId || '', '')}>Tous les appareils</option>${[...S.devices].sort(bySort).map((d) => h`<option value="${d.id}"${sel(g.deviceId, d.id)}>${d.name}</option>`)}</select></label>
    <label>Application (player)<select id="gm-pl-${g.id || 'n'}" name="player"><option value=""${sel(g.player || '', '')}>Aucune en particulier (étape préalable de l’appareil)</option>${setting('checkout.players').split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !/^peu importe/i.test(x)).map((x) => h`<option${sel(g.player, x)}>${x}</option>`)}</select></label></div>
  <label class="check"><input id="gm-alt-${g.id || 'n'}" type="checkbox" name="alternative" value="1"${chk(!!g.alternative)}><span>Méthode alternative (affichée repliée, « Ça ne fonctionne pas ? »)</span></label>
  <label class="check"><input id="gm-dep-${g.id || 'n'}" type="checkbox" name="depannage" value="1"${chk(!!g.depannage)}><span>Dépannage de l’appareil (affiché replié sous « Le téléchargement est bloqué ? »)</span></label>
  <div class="form-row"><label>Statut<select id="gm-st-${g.id || 'n'}" name="status"><option value="draft"${sel(g.status || 'draft', 'draft')}>Brouillon</option><option value="published"${sel(g.status, 'published')}>Publié</option></select></label></div>
  <label>Introduction<textarea id="gm-intro-${g.id || 'n'}" name="intro" rows="3" maxlength="2000">${g.intro || ''}</textarea></label>
  <div class="form-row">${imgField(`gm-cover-${g.id || 'n'}`, 'cover', g.cover, 'removeCover')}<label>Ordre<input id="gm-sort-${g.id || 'n'}" type="number" name="sort" value="${g.sort || 0}"></label></div>
  <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}${g.id ? 'Enregistrer' : 'Créer le guide'}</button></div></form>`;
}
function stepForm(g, st = {}) {
  return h`<form class="form" data-form="step-save" data-guide="${g.id}" data-step="${st.id || ''}">
  <label>Titre de l’étape<input id="sf-t-${st.id || 'n'}" name="title" required maxlength="160" value="${st.title || ''}"></label>
  <label>Texte<textarea id="sf-b-${st.id || 'n'}" name="body" rows="4" maxlength="5000">${st.body || ''}</textarea></label>
  ${imgField(`sf-i-${st.id || 'n'}`, 'image', st.image, 'removeImage')}
  <div class="form-actions"><button class="btn ${st.id ? 'btn-ghost' : 'btn-primary'}" type="submit">${icon(st.id ? 'check' : 'plus')}${st.id ? 'Enregistrer l’étape' : 'Ajouter l’étape'}</button></div></form>`;
}
function vGuides() {
  const list = [...S.guides].sort((a, b) => { const da = findBy(S.devices, a.deviceId) || {}; const db2 = findBy(S.devices, b.deviceId) || {}; return (da.sort || 0) - (db2.sort || 0) || bySort(a, b); });
  return mgrShell('Guides d’installation', h`${list.length ? h`<section class="panel"><div class="table-wrap"><table class="table"><thead><tr><th>Guide</th><th>Appareil</th><th class="num">Étapes</th><th>Statut</th><th>Mis à jour</th></tr></thead>
  <tbody>${list.map((g) => { const d = findBy(S.devices, g.deviceId); return h`<tr data-go-row="mgr:guide:${g.id}"><td><a class="strong" ${M(`guide:${g.id}`)}>${g.title}</a></td><td><span class="chip">${icon(d ? d.icon : 'layers')}${d ? d.name : 'Tous les appareils'}</span>${g.player || g.alternative || g.depannage ? h`<small class="muted block">${g.player || 'Toutes applications'}${g.alternative ? ' · alternative' : ''}${g.depannage ? ' · dépannage' : ''}</small>` : ''}</td><td class="num">${(g.steps || []).length}</td><td><span class="badge ${g.status === 'published' ? 'tone-ok' : 'tone-muted'}">${g.status === 'published' ? 'Publié' : 'Brouillon'}</span></td><td>${date(g.updatedAt)}</td></tr>`; })}</tbody></table></div></section>`
  : emptyM('book', 'Aucun guide', 'Créez un guide par appareil : il apparaîtra dans la section Installation de la boutique une fois publié.')}
${modal('new-guide', 'Nouveau guide', guideMeta())}`, { sub: 'Synchronisés avec la section Installation de la boutique', actions: openBtn('new-guide', 'Nouveau guide') });
}
function vGuide(id) {
  const g = findBy(S.guides, id);
  if (!g) return mgrShell('Guide introuvable', emptyM('book', 'Guide introuvable'), { crumb: ['guides', 'Guides'] });
  const steps = g.steps || [];
  return mgrShell(g.title, h`<div class="detail-grid">
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('list')}Étapes (${steps.length})</h2></div>
      ${steps.length ? h`<ol class="step-admin-list">${steps.map((st, i) => h`<li class="step-admin"><div class="step-admin-head"><span class="step-num">${i + 1}</span><strong>${st.title}</strong><div class="row-gap">
        ${i > 0 ? actBtn('step-move', '', { ic: 'chevronUp', cls: 'btn-ghost btn-sm icon-only', data: { guide: g.id, i, dir: -1 } }) : ''}
        ${i < steps.length - 1 ? actBtn('step-move', '', { ic: 'chevronDown', cls: 'btn-ghost btn-sm icon-only', data: { guide: g.id, i, dir: 1 } }) : ''}
        ${actBtn('step-delete', '', { ic: 'trash', cls: 'btn-ghost btn-sm icon-only danger-text', data: { guide: g.id, step: st.id }, confirm: 'Supprimer ?' })}</div></div>
        <details class="step-edit"><summary>${icon('edit')}Modifier</summary>${stepForm(g, st)}</details></li>`)}</ol>` : emptyM('list', 'Aucune étape', 'Ajoutez la première étape ci-dessous.')}
    </section>
    <section class="panel panel-accent"><div class="panel-head"><h2>${icon('plus')}Nouvelle étape</h2></div>${stepForm(g)}</section>
  </div>
  <aside class="stack">
    <section class="panel"><div class="panel-head"><h2>${icon('book')}Guide</h2><span class="badge ${g.status === 'published' ? 'tone-ok' : 'tone-muted'}">${g.status === 'published' ? 'Publié' : 'Brouillon'}</span></div>${guideMeta(g)}</section>
    <section class="panel">${g.status === 'published' ? h`<a class="btn btn-ghost btn-block" href="${CFG.boutiqueUrl}/guide/${g.slug}" target="_blank" rel="noopener">${icon('eye')}Voir sur la boutique</a>` : h`<p class="small muted">Publiez le guide pour le rendre visible sur la boutique.</p>`}
      <div class="sep"></div>${actBtn('guide-delete', 'Supprimer le guide', { ic: 'trash', cls: 'btn-danger btn-block', data: { id: g.id }, confirm: 'Confirmer la suppression' })}</section>
  </aside>
</div>`, { sub: 'Guide d’installation', crumb: ['guides', 'Guides'] });
}

/* ---------- Contenu ---------- */
const CONTENT_TABS = [['accueil', 'Image d’accueil', 'image'], ['contenu', 'Page Contenu', 'playCircle'], ['listes', 'Listes (Contenu)', 'list'], ['textes', 'Textes', 'file'], ['contact', 'Contact', 'chat'], ['paiement', 'Paiement', 'bag'], ['bannieres', 'Bannières', 'image'], ['faq', 'FAQ', 'help'], ['appareils', 'Appareils', 'tv'], ['legal', 'Pages légales', 'shield'], ['outils', 'Outils', 'key']];
const FIELDS = {
  textes: [['hero.eyebrow', 'Accroche au-dessus du titre (accueil)'], ['hero.title', 'Titre principal (accueil)'], ['hero.subtitle', 'Sous-titre (accueil)', 3], ['offers.title', 'Titre de la section Offres'], ['offers.subtitle', 'Sous-titre de la section Offres', 2], ['devices.title', 'Titre de la section Compatibilité'], ['devices.subtitle', 'Sous-titre de la section Compatibilité', 2], ['install.title', 'Titre de la section Installation'], ['install.subtitle', 'Sous-titre de la section Installation', 2], ['footer.tagline', 'Phrase du pied de page'], ['install.devices', 'Page Installation : appareils qui ont un guide (identifiants, un par ligne — ex. iphone-ipad, android, fire-stick). Les autres affichent le bouton WhatsApp.', 3]],
  contact: [['contact.intro', 'Texte d’introduction (page Contact)', 3], ['contact.email', 'Email de contact'], ['contact.phone', 'Téléphone'], ['contact.snapchat', 'Compte Snapchat officiel (nom d’utilisateur, sans @)'], ['contact.whatsapp', 'Numéro WhatsApp officiel (format international, ex. 33612345678)'], ['contact.hours', 'Horaires'], ['social.instagram', 'Instagram (lien complet, facultatif)'], ['social.tiktok', 'TikTok (lien complet, facultatif)'], ['social.facebook', 'Facebook (lien complet, facultatif)']],
  paiement: [['payment.instructions', 'Instructions de paiement (affichées à la commande et tant que la commande est en attente)', 8], ['payment.methods', 'Moyens de paiement proposés (un par ligne, facultatif)', 3], ['checkout.players', 'Applications (players) proposées à la commande (une par ligne, le prix ne change pas)', 4]],
  contenu: [['universe.title', 'Titre « Nos univers »'], ['universe.subtitle', 'Sous-titre « Nos univers »', 2],
    ...UNIVERS.flatMap(([k, t], i) => [[`${k}.title`, `Univers ${i + 1} · titre`], [`${k}.text`, `Univers ${i + 1} · liste (texte)`, 3]]),
    ['plus.title', 'Titre « Plus de contenus »'], ['plus.subtitle', 'Sous-titre « Plus de contenus »', 2],
    ...PLUS.flatMap(([k], i) => [[`${k}.title`, `Plus de contenus ${i + 1} · titre`], [`${k}.text`, `Plus de contenus ${i + 1} · liste (texte)`, 3]]),
    ['genres.title', 'Titre « Genres de films et séries »'], ['genres.subtitle', 'Sous-titre « Genres »'],
    ['content.note', 'Encadré d’information en bas de page (vide = masqué ; la 1re phrase s’affiche en rose)', 4]],
  listes: Object.keys(CT_LISTS).map((k) => [`ctlist.${k}`, `${CT_LISTS[k][0]}${CT_LISTS[k][1] === 'Télévision internationale' ? ' (télévision internationale)' : ''} · un nom par ligne`, 7]),
  legal: [['legal.terms', 'Conditions (« ## » = titre, « - » = liste, [ … ] = à compléter)', 20], ['legal.privacy', 'Politique de confidentialité et cookies', 20], ['legal.mentions', 'Mentions légales', 14]],
};
const SHOP_PAGES = [['offres', 'Page Offres'], ['installation', 'Page Installation'], ['aide', 'Page Aide'], ['contact', 'Page Contact'], ['inscription', 'Créer un compte']];
function contentPagesForm() {
  const names = ['Nos univers', 'Plus de contenus', 'Genres de films et séries'];
  const item = (i) => { const key = `page.img${i}`; const c = setting(key); return h`<div class="panel-sub"><h3>Image n° ${i}${names[i - 1] ? ` · ${names[i - 1]}` : ''}</h3>${c ? h`<div class="img-preview"><img src="${blob(c)}" alt=""><label class="check"><input id="cp-rm-${i}" type="checkbox" name="rm${i}" value="1"><span>Retirer l’image</span></label></div>` : h`<p class="small muted">${names[i - 1] ? 'Aucune image : la version construite par le site est affichée à la place.' : 'Aucune image : rien n’est affiché à cet emplacement.'}</p>`}<label>${c ? 'Remplacer l’image' : 'Choisir une image'}<input id="cp-img-${i}" type="file" name="img${i}" accept="image/png,image/jpeg,image/webp,image/gif"></label></div>`; };
  return h`<form class="form panel" data-form="content-pages-save"><div class="panel-head"><h2>${icon('image')}Images pleine largeur de la page Contenu</h2></div>
    <p class="small muted">Chaque image prend toute la largeur de la page, les unes sous les autres, dans l’ordre des numéros. Une image remplace la version construite par le site pour cet emplacement (n° 1 à 3). Les 3 premières images sont déjà en place (les logos de plateformes en ont été retirés). Format conseillé : portrait, environ 941 px de large, PNG, JPG ou WEBP, 6 Mo maximum. Les emplacements 4 à 8 servent aux images suivantes.</p>
    ${Array.from({ length: CONTENT_SLOTS }, (_, i) => item(i + 1))}
    <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
}
function contentImagesForm() {
  const item = (key, label, i) => { const c = setting(key); return h`<div class="panel-sub"><h3>${label}</h3>${c ? h`<div class="img-preview"><img src="${blob(c)}" alt=""><label class="check"><input id="ci-rm-${i}" type="checkbox" name="rm${i}" value="1"><span>Retirer l’image</span></label></div>` : h`<p class="small muted">Aucune image : un visuel par défaut est affiché.</p>`}<label>${c ? 'Remplacer l’image' : 'Choisir une image'}<input id="ci-img-${i}" type="file" name="img${i}" accept="image/png,image/jpeg,image/webp,image/gif"></label></div>`; };
  const labels = [...UNIVERS.map(([, t], n) => `Univers ${n + 1} · ${t} (carré, environ 400 × 400 px)`), ...PLUS.map(([, t], n) => `Plus de contenus ${n + 1} · ${t} (carré, environ 400 × 400 px)`), 'Bandeau au-dessus des genres (paysage, environ 900 × 300 px)', ...GENRES.map(([, t]) => `Genre · ${t} (carré, environ 300 × 300 px)`)];
  return h`<form class="form panel" data-form="content-images-save"><div class="panel-head"><h2>${icon('image')}Images de la page Contenu</h2></div>
    <p class="small muted">Une image par vignette : 5 univers, 3 « plus de contenus », le bandeau, puis les 18 genres. Les images d’origine sont déjà en place ; vous pouvez les remplacer ou les retirer. PNG, JPG ou WEBP, 6 Mo maximum. Vous pouvez en envoyer plusieurs d’un coup, puis cliquer sur Enregistrer.</p>
    ${CONTENT_IMG_KEYS.map((key, i) => item(key, labels[i], i))}
    <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
}
function vContent() {
  const tab = F('content.tab', 'textes'); let body;
  if (FIELDS[tab]) {
    body = h`<form class="form panel" data-form="settings-save" data-tab="${tab}">${FIELDS[tab].map(([k2, l, rows]) => h`<label>${l}${rows ? h`<textarea id="st-${k2.replace('.', '-')}" name="${k2}" rows="${rows}" maxlength="20000">${setting(k2)}</textarea>` : h`<input id="st-${k2.replace('.', '-')}" name="${k2}" maxlength="300" value="${setting(k2)}">`}</label>`)}<div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
    if (tab === 'contenu') body = h`${contentPagesForm()}${body}${contentImagesForm()}`;
  } else if (tab === 'accueil') {
    const cur = setting('hero.image');
    const heroForm = h`<form class="form panel" data-form="hero-image-save"><div class="panel-head"><h2>${icon('image')}Image du haut de la page d’accueil</h2></div>
      <p class="small muted">Cette image remplit le haut de l’accueil de la boutique. Le titre et le bouton « Voir nos offres » s’affichent par-dessus, en bas de l’image. Format conseillé : portrait, environ 941 × 1060 px (rapport 0,89), en PNG, JPG ou WEBP, 6 Mo maximum. Sans image, la boutique affiche la scène par défaut.</p>
      ${cur ? h`<div class="img-preview"><img src="${blob(cur)}" alt="Image actuelle de l’accueil"></div>` : h`<p class="small muted">Aucune image envoyée pour le moment.</p>`}
      <label>${cur ? 'Remplacer l’image' : 'Choisir une image'}<input id="hi-image" type="file" name="image" accept="image/png,image/jpeg,image/webp,image/gif"></label>
      ${cur ? h`<label class="check"><input id="hi-remove" type="checkbox" name="removeImage" value="1"><span>Retirer l’image (revenir à la scène par défaut)</span></label>` : ''}
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
    const howCard = (n, label) => { const c = setting(`how.image${n}`); return h`<div class="panel-sub"><h3>${label}</h3>${c ? h`<div class="img-preview"><img src="${blob(c)}" alt="Image actuelle de l’étape ${n}"><label class="check"><input id="hw-rm-${n}" type="checkbox" name="remove${n}" value="1"><span>Retirer l’image</span></label></div>` : h`<p class="small muted">Aucune image : la maquette par défaut est affichée.</p>`}<label>${c ? 'Remplacer l’image' : 'Choisir une image'}<input id="hw-img-${n}" type="file" name="image${n}" accept="image/png,image/jpeg,image/webp,image/gif"></label></div>`; };
    const howForm = h`<form class="form panel" data-form="how-images-save"><div class="panel-head"><h2>${icon('image')}Images de « Comment ça marche »</h2></div>
      <p class="small muted">Une image par carte, affichée en bas de la carte sur l’accueil. Format conseillé : paysage ou carré, environ 600 × 400 px, PNG, JPG ou WEBP, 6 Mo maximum.</p>
      ${howCard(1, 'Étape 1 · Choisissez votre offre')}${howCard(2, 'Étape 2 · Commandez et payez sur WhatsApp')}${howCard(3, 'Étape 3 · Recevez vos accès et installez')}
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
    body = h`${heroForm}${howForm}`;
  } else if (tab === 'outils') {
    body = h`<form class="form panel" data-form="tools-save"><div class="panel-head"><h2>${icon('key')}Générateur de codes</h2></div>
      <label>Lien du panel où vous générez les codes Smarters et iRON<input id="tl-gen" type="url" name="url" maxlength="500" placeholder="https://…" value="${genUrl()}"${isAdmin() ? '' : raw(' disabled')}><small>Le bouton « Générer le code » des commandes ouvre ce lien dans un nouvel onglet. Il n’est visible que par l’équipe, jamais sur la boutique. N’y mettez aucun identifiant ni mot de passe.</small></label>
      ${isAdmin() ? h`<div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div>` : h`<p class="small muted">Seul un administrateur peut modifier ce lien.</p>`}</form>`;
  } else if (tab === 'bannieres') {
    const form = (b = {}) => h`<form class="form" data-form="banner-save" data-id="${b.id || ''}">
      <label>Titre<input id="bn-t-${b.id || 'n'}" name="title" required maxlength="120" value="${b.title || ''}"></label>
      <label>Sous-titre<input id="bn-s-${b.id || 'n'}" name="subtitle" maxlength="200" value="${b.subtitle || ''}"></label>
      <div class="form-row"><label>Texte du bouton<input id="bn-c-${b.id || 'n'}" name="ctaLabel" maxlength="40" value="${b.ctaLabel || ''}"></label>
        <label>Destination<select id="bn-l-${b.id || 'n'}" name="ctaLink">${SHOP_PAGES.map(([v, l]) => h`<option value="${v}"${sel(b.ctaLink || 'offres', v)}>${l}</option>`)}</select></label></div>
      <div class="form-row">${imgField(`bn-i-${b.id || 'n'}`, 'image', b.image, 'removeImage')}<label>Ordre<input id="bn-o-${b.id || 'n'}" type="number" name="sort" value="${b.sort || 0}"></label></div>
      <label class="check"><input id="bn-a-${b.id || 'n'}" type="checkbox" name="active" value="1"${chk(b.id ? b.active !== false : true)}><span>Afficher sur l’accueil</span></label>
      <div class="form-actions">${b.id ? actBtn('banner-delete', 'Supprimer', { ic: 'trash', cls: 'btn-ghost btn-sm danger-text', data: { id: b.id }, confirm: 'Confirmer' }) : ''}<button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
    const list = [...S.banners].sort(bySort);
    body = h`<div class="panel"><div class="panel-head"><h2>Bannières de l’accueil</h2>${openBtn('new-banner', 'Nouvelle bannière', 'plus', 'btn-ghost btn-sm')}</div>
      ${list.length ? h`<ul class="list">${list.map((b) => h`<li class="list-edit"><details><summary><span class="list-main"><strong>${b.title}</strong><small>${b.subtitle || ''}</small></span><span class="badge ${b.active !== false ? 'tone-ok' : 'tone-muted'}">${b.active !== false ? 'Visible' : 'Masquée'}</span>${icon('edit')}</summary>${form(b)}</details></li>`)}</ul>` : emptyM('image', 'Aucune bannière', 'Les bannières apparaissent sous le hero de la page d’accueil.')}
    </div>${modal('new-banner', 'Nouvelle bannière', form())}`;
  } else if (tab === 'faq') {
    const form = (f = {}) => h`<form class="form" data-form="faq-save" data-id="${f.id || ''}">
      <label>Question<input id="fq-q-${f.id || 'n'}" name="question" required maxlength="300" value="${f.question || ''}"></label>
      <label>Réponse<textarea id="fq-a-${f.id || 'n'}" name="answer" required rows="4" maxlength="5000">${f.answer || ''}</textarea></label>
      <div class="form-row"><label>Ordre<input id="fq-o-${f.id || 'n'}" type="number" name="sort" value="${f.sort || 0}"></label><label class="check"><input id="fq-p-${f.id || 'n'}" type="checkbox" name="published" value="1"${chk(f.id ? f.published !== false : true)}><span>Publiée</span></label></div>
      <div class="form-actions">${f.id ? actBtn('faq-delete', 'Supprimer', { ic: 'trash', cls: 'btn-ghost btn-sm danger-text', data: { id: f.id }, confirm: 'Confirmer' }) : ''}<button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
    const list = [...S.faq].sort(bySort);
    body = h`<div class="panel"><div class="panel-head"><h2>Questions fréquentes</h2>${openBtn('new-faq', 'Nouvelle question', 'plus', 'btn-ghost btn-sm')}</div>
      ${list.length ? h`<ul class="list">${list.map((f) => h`<li class="list-edit"><details><summary><span class="list-main"><strong>${f.question}</strong></span><span class="badge ${f.published !== false ? 'tone-ok' : 'tone-muted'}">${f.published !== false ? 'Publiée' : 'Masquée'}</span>${icon('edit')}</summary>${form(f)}</details></li>`)}</ul>` : emptyM('help', 'Aucune question', 'Les questions publiées apparaissent sur l’accueil et la page Aide.')}
    </div>${modal('new-faq', 'Nouvelle question', form())}`;
  } else {
    const form = (d = {}) => h`<form class="form" data-form="device-save" data-id="${d.id || ''}">
      <div class="form-row"><label>Nom<input id="dv-n-${d.id || 'n'}" name="name" required maxlength="60" value="${d.name || ''}"></label><label>Icône<select id="dv-i-${d.id || 'n'}" name="icon">${DEVICE_ICONS.map((i) => h`<option value="${i}"${sel(d.icon, i)}>${i}</option>`)}</select></label></div>
      <label>Groupe affiché sur la boutique<select id="dv-c-${d.id || 'n'}" name="category"><option value="mobile"${sel(d.category, 'mobile')}>Sur votre mobile</option><option value="tv"${sel(d.category || 'tv', 'tv')}>Sur votre télévision</option><option value="box"${sel(d.category, 'box')}>Avec un boîtier ou un lecteur</option><option value="pc"${sel(d.category, 'pc')}>Sur ordinateur</option></select></label>
      <label>Description<input id="dv-d-${d.id || 'n'}" name="description" maxlength="200" value="${d.description || ''}"></label>
      <div class="form-row"><label>Ordre<input id="dv-o-${d.id || 'n'}" type="number" name="sort" value="${d.sort || 0}"></label><label class="check"><input id="dv-a-${d.id || 'n'}" type="checkbox" name="active" value="1"${chk(d.id ? d.active !== false : true)}><span>Visible sur la boutique</span></label></div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Enregistrer</button></div></form>`;
    body = h`<div class="panel"><div class="panel-head"><h2>Appareils compatibles</h2>${openBtn('new-device', 'Nouvel appareil', 'plus', 'btn-ghost btn-sm')}</div>
      <ul class="list">${[...S.devices].sort(bySort).map((d) => h`<li class="list-edit"><details><summary><span class="chip">${icon(d.icon)}</span><span class="list-main"><strong>${d.name}</strong><small>${d.description || ''}</small></span><span class="badge ${d.active !== false ? 'tone-ok' : 'tone-muted'}">${d.active !== false ? 'Visible' : 'Masqué'}</span>${icon('edit')}</summary>${form(d)}</details></li>`)}</ul>
    </div>${modal('new-device', 'Nouvel appareil', form())}`;
  }
  return mgrShell('Contenu de la boutique', h`<nav class="filter-tabs content-tabs">${CONTENT_TABS.map(([k2, l, ic]) => h`<button type="button" class="tab" data-act="filter" data-k="content.tab" data-v="${k2}"${k2 === tab ? raw(' aria-current="true"') : ''}>${icon(ic)}${l}</button>`)}</nav>${body}`, { sub: 'Toute modification est visible immédiatement sur la boutique.' });
}

/* ---------- Notifications, messages, journal, recherche, équipe ---------- */
function vNotifications() {
  const nonlues = F('notif.unread'); const type = F('notif.type');
  let list = derivedNotifications();
  const types = {}; list.forEach((n) => { types[n.type] = (types[n.type] || 0) + 1; });
  if (nonlues) list = list.filter((n) => !n.read);
  if (type) list = list.filter((n) => n.type === type);
  const { items, foot } = paginate(list, 'notif', 40);
  const unread = derivedNotifications().filter((n) => !n.read).length;
  return mgrShell('Notifications', h`<section class="panel">
  <div class="toolbar">${tabs('notif.unread', [['', 'Toutes'], ['1', 'Non lues', unread]], nonlues)}${Object.keys(types).length ? tabs('notif.type', [['', 'Tous types'], ...Object.entries(types).map(([t, n]) => [t, (NOTIF[t] || [t])[0], n])], type) : ''}</div>
  ${items.length ? h`<ul class="notif-list">${items.map((n) => h`<li class="${n.read ? '' : 'unread'}"><span class="notif-icon t-${n.type}">${icon((NOTIF[n.type] || [0, 'bell'])[1])}</span>
    <div class="notif-body"><p class="notif-type">${(NOTIF[n.type] || [n.type])[0]} · ${dateTime(n.at)}</p><strong>${n.title}</strong>${n.body ? h`<div class="notif-text">${nl2br(n.body)}</div>` : ''}</div>
    <div class="notif-actions">${n.link ? actBtn('notif-open', 'Ouvrir', { ic: 'arrowRight', data: { id: n.id, link: n.link } }) : ''}${!n.read ? actBtn('notif-read', '', { ic: 'check', cls: 'btn-ghost btn-sm icon-only', data: { id: n.id } }) : ''}</div></li>`)}</ul>${foot}` : emptyM('bell', 'Aucune notification')}
</section>`, { actions: unread ? actBtn('notif-all', 'Tout marquer comme lu', { ic: 'check', cls: 'btn-ghost' }) : '' });
}

function vMessages() {
  const fl = F('msg.f'); let list = [...S.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (fl === 'traites') list = list.filter((m) => m.handledAt); else if (fl !== 'tous') list = list.filter((m) => !m.handledAt);
  return mgrShell('Messages', h`<section class="panel"><div class="toolbar">${tabs('msg.f', [['', 'À traiter', S.messages.filter((m) => !m.handledAt).length], ['traites', 'Traités'], ['tous', 'Tous']], fl)}</div>
  ${list.length ? h`<ul class="list">${list.map((m) => h`<li><a ${M(`message:${m.id}`)}><span class="list-main"><strong>${m.subject || '(sans sujet)'}</strong><small>${m.name} · ${m.email}</small></span><small class="muted nowrap">${dateTime(m.createdAt)}</small></a></li>`)}</ul>` : emptyM('inbox', 'Aucun message', 'Les messages envoyés depuis la page Contact de la boutique arrivent ici.')}</section>`, { sub: 'Formulaire de contact de la boutique' });
}
function vMessage(id) {
  const m = findBy(S.messages, id);
  if (!m) return mgrShell('Message introuvable', emptyM('inbox', 'Message introuvable'), { crumb: ['messages', 'Messages'] });
  return mgrShell('Message', h`<section class="panel"><div class="panel-head"><div><h2>${m.subject || '(sans sujet)'}</h2><p class="muted small">${m.name} · <span class="selectable">${m.email}</span> · ${dateTime(m.createdAt)}${m.customerId ? h` · <a ${M(`client:${m.customerId}`)}>fiche client</a>` : ''}</p></div>${m.handledAt ? h`<span class="badge tone-ok">Traité</span>` : h`<span class="badge tone-warn">À traiter</span>`}</div>
    <div class="message-body selectable">${nl2br(m.body)}</div>
    <div class="row-gap"><button type="button" class="btn btn-ghost" data-copy="${m.email}">${icon('copy')}Copier l’email</button>${!m.handledAt ? actBtn('msg-done', 'Marquer comme traité', { ic: 'check', cls: 'btn-primary', data: { id: m.id } }) : ''}</div></section>`, { crumb: ['messages', 'Messages'] });
}

function vAudit() {
  if (!isAdmin()) return mgrShell('Journal', emptyM('lock', 'Réservé aux administrateurs'));
  const ent = F('audit.e'); const q = F('audit.q').toLowerCase();
  let list = [...S.audit].sort((a, b) => b.at.localeCompare(a.at));
  if (ent) list = list.filter((a) => a.entity === ent);
  if (q) list = list.filter((a) => has(a.action, q) || has(a.details, q) || has(actorLabel(a.actor), q));
  const { items, foot } = paginate(list, 'audit', 50);
  const LINK = { customer: 'client', order: 'commande', access: 'acces-detail', offer: 'offre', guide: 'guide' };
  return mgrShell('Journal administratif', h`<section class="panel"><div class="toolbar">${searchBox('audit.q', 'Action, détail, auteur…')}${tabs('audit.e', [['', 'Tout'], ['customer', 'Clients'], ['order', 'Commandes'], ['access', 'Accès'], ['offer', 'Offres'], ['guide', 'Guides'], ['settings', 'Contenu']], ent)}</div>
  ${items.length ? h`<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Heure</th><th>Auteur</th><th>Action</th><th>Détail</th></tr></thead><tbody>${items.map((r) => h`<tr><td class="nowrap">${date(r.at)}</td><td class="nowrap">${dateTime(r.at).split(' ').pop()}</td><td>${actorLabel(r.actor)}</td>
    <td>${LINK[r.entity] && r.entityId && (r.entity !== 'access' || findBy(S.accesses, r.entityId)) ? h`<a ${M(`${LINK[r.entity]}:${r.entityId}`)}>${r.action}</a>` : r.action}</td><td class="muted">${r.details || ''}</td></tr>`)}</tbody></table></div>${foot}` : emptyM('history', 'Journal vide')}</section>`, { sub: 'Historique horodaté des actions de l’équipe (500 dernières environ)' });
}
function vSearch() {
  const q = F('global').toLowerCase(); const R = { c: [], o: [], a: [], f: [] };
  if (q.length >= 2) {
    R.c = S.customers.filter((c) => has(`${c.firstName} ${c.lastName}`, q) || has(c.email, q) || has(c.phone, q) || has(c.pseudo, q)).slice(0, 10);
    R.o = S.orders.filter((o) => has(o.number, q) || has(o.offerName, q) || has(orderWho(o).name, q) || has(o.guestEmail, q)).slice(0, 10);
    R.a = S.accesses.filter((a) => has(accLabel(a), q) || String(a.username).toLowerCase() === q || has(a.accessType, q) || has(a.note, q)).slice(0, 10);
    R.f = S.offers.filter((o) => has(o.name, q) || has(o.description, q)).slice(0, 10);
  }
  const n = R.c.length + R.o.length + R.a.length + R.f.length;
  const group = (t, ic, rows, fn) => (rows.length ? h`<section class="panel"><div class="panel-head"><h2>${icon(ic)}${t} <em class="count">${rows.length}</em></h2></div><ul class="list">${rows.map(fn)}</ul></section>` : '');
  return mgrShell('Recherche', q.length < 2 ? emptyM('search', 'Saisissez au moins 2 caractères') : !n ? emptyM('search', 'Aucun résultat', `Rien ne correspond à « ${F('global')} ».`) : h`
${group('Clients', 'users', R.c, (c) => h`<li><a ${M(`client:${c.id}`)}><span class="list-main"><strong>${c.firstName} ${c.lastName}</strong><small>${c.email}</small></span>${badge(CUSTOMER_STATUS, c.status)}</a></li>`)}
${group('Commandes', 'bag', R.o, (o) => h`<li><a ${M(`commande:${o.id}`)}><span class="list-main"><strong>${o.number}</strong><small>${orderWho(o).name} · ${o.offerName} · ${money(o.amountCents)}</small></span>${mgrOrderBadge(o)}</a></li>`)}
${group('Accès', 'key', R.a, (a) => h`<li><a ${M(`acces-detail:${a.id}`)}><span class="list-main"><strong>Accès ${accLabel(a)} · ${a.accessType}</strong><small>${a.customerId ? custName(a.customerId) : 'Non attribué'}</small></span>${badge(ACCESS_STATUS, a.status)}</a></li>`)}
${group('Offres', 'crown', R.f, (o) => h`<li><a ${M(`offre:${o.id}`)}><span class="list-main"><strong>${o.name}</strong><small>${o.durationLabel} · ${money(o.priceCents)}</small></span></a></li>`)}`, { sub: q.length >= 2 ? `${n} résultat${n > 1 ? 's' : ''} pour « ${F('global')} »` : '' });
}
function vTeam() {
  const admin = isAdmin();
  return mgrShell('Équipe', h`<section class="panel"><div class="table-wrap"><table class="table"><thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th></th></tr></thead>
  <tbody>${S.team.map((m) => h`<tr><td class="strong">${m.name}${m.userId === S.user.id ? h` <span class="muted small">(vous)</span>` : ''}</td><td>${m.email}</td>
    <td><span class="badge ${m.role === 'admin' ? 'tone-violet' : 'tone-info'}">${m.role === 'admin' ? 'Administrateur' : 'Manager'}</span></td>
    <td><span class="badge ${m.active ? 'tone-ok' : 'tone-muted'}">${m.active ? 'Actif' : 'Désactivé'}</span></td>
    <td class="num">${admin && m.userId !== S.user.id ? h`<div class="row-gap end">
      ${actBtn('staff-set', m.role === 'admin' ? 'Passer Manager' : 'Passer Admin', { data: { user: m.userId, role: m.role === 'admin' ? 'manager' : 'admin' } })}
      ${actBtn('staff-set', m.active ? 'Désactiver' : 'Réactiver', { cls: `btn-ghost btn-sm${m.active ? ' danger-text' : ''}`, data: { user: m.userId, active: m.active ? '0' : '1' }, confirm: m.active ? 'Confirmer' : null })}</div>` : ''}</td></tr>`)}</tbody></table></div></section>
  ${admin ? h`<section class="panel"><div class="panel-head"><h2>${icon('plus')}Ajouter un membre</h2></div>
    <p class="small muted">1. Créez d’abord son compte dans Supabase → Authentication → Add user (email + mot de passe). 2. Ajoutez-le ici avec son rôle.</p>
    <form class="form" data-form="staff-add"><div class="form-row"><label>Email<input id="sa-email" type="email" name="email" required></label><label>Nom affiché<input id="sa-name" name="name" required maxlength="80"></label></div>
      <label>Rôle<select id="sa-role" name="role"><option value="manager">Manager</option><option value="admin">Administrateur</option></select></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}Ajouter</button></div></form></section>` : ''}
  <div class="notice">${icon('shield')}<div><strong>Rôles</strong><p><b>Administrateur</b> : accès complet (équipe, journal, suppressions). <b>Manager</b> : gestion quotidienne sans suppression définitive ni gestion de l’équipe. Un compte client ne peut jamais ouvrir le Manager.</p></div></div>`, { sub: 'Comptes ayant accès au Manager' });
}

/* ---------- Routeur du Manager ---------- */
function renderMgr() {
  if (!S.user || !role()) return mgrGate();
  const [r, arg] = S.route;
  switch (r) {
    case 'dash': return vDash();
    case 'stats': return vStats();
    case 'commandes': return vOrders();
    case 'commande': return vOrder(arg);
    case 'clients': return vCustomers();
    case 'client': return vCustomer(arg);
    case 'abonnements': return vSubs();
    case 'abonnement': return vSub(arg);
    case 'abonnement-nouveau': return vSubNew();
    case 'comptabilite': return isAdmin() ? vAccounting() : mgrShell('Comptabilité', emptyM('lock', 'Réservé aux administrateurs'));
    case 'acces': return vAccesses();
    case 'acces-nouveau': return vAccessNew();
    case 'acces-detail': return vAccess(arg);
    case 'offres': return vOffers();
    case 'offre': return vOffer(arg);
    case 'guides': return vGuides();
    case 'guide': return vGuide(arg);
    case 'contenu': return vContent();
    case 'notifications': return vNotifications();
    case 'messages': return vMessages();
    case 'message': return vMessage(arg);
    case 'journal': return vAudit();
    case 'recherche': return vSearch();
    case 'equipe': return vTeam();
    default: return vDash();
  }
}

/* =====================================================================
   MANAGER — données Supabase, connexion équipe, actions
   ===================================================================== */


const CFG = window.FIRETV_CONFIG || {};
CFG.boutiqueUrl = String(CFG.boutiqueUrl || 'https://www.firetvmax.store').replace(/\/$/, '');
const LOGO_LG = '/img/logo-firetv.webp';
const LOGO_SM = '/img/logo-flame.webp';
/* Le logo FireTV est imposé partout : un ancien logo enregistré dans les réglages (brand.logo) est volontairement ignoré. */
const customLogo = () => '';
const logoSrc = () => (customLogo() ? blob(customLogo()) : LOGO_SM);
const logoCls = () => (customLogo() ? raw(' class="logo-custom"') : '');
const sb = window.supabase && window.supabase.createClient(CFG.supabaseUrl || 'https://invalide.supabase.co', CFG.supabaseAnonKey || 'x', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'firetv-boutique' },
});

const S = {
  ready: false, route: pathToRoute(location.pathname), flash: null, user: null, staff: null, recovery: false,
  settings: {}, offers: [], devices: [], guides: [], faq: [], banners: [], customers: [], orders: [], subscriptions: [],
  messages: [], accesses: [], audit: [], notes: [], team: [],
};
/** Affiche un message clair au lieu d'un écran bloqué sur le logo. */
function bootProblem(title, detail) {
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = `<div style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#06030b;font-family:Inter,system-ui,sans-serif;color:#f7f2ff"><div style="max-width:520px;text-align:center"><img src="/img/logo-firetv.webp" alt="FireTV" width="200" height="64" style="margin:0 auto 16px;display:block"><h1 style="font-size:1.2rem;margin:0 0 10px">${esc(title)}</h1><p style="color:#b3a6c9;margin:0">${esc(detail)}</p></div></div>`;
}
const CONFIG_OK = !!(CFG.supabaseUrl && CFG.supabaseAnonKey && !/VOTRE-PROJET|VOTRE_CLE/.test(CFG.supabaseUrl + CFG.supabaseAnonKey));
window.addEventListener('error', (e) => { if (!S.ready) bootProblem('Le site n’a pas pu démarrer', String(e.message || e.error || 'Erreur inconnue')); });
window.addEventListener('unhandledrejection', (e) => { if (!S.ready) bootProblem('Le site n’a pas pu démarrer', String((e.reason && e.reason.message) || e.reason || 'Erreur inconnue')); });
const blob = (u) => u || '';
const actorLabel = (a) => (a && a.name) || 'Système';
const subStatus = (s) => (s.status === 'active' && s.endDate && s.endDate <= nowIso() ? 'expired' : s.status);
const accEv = () => null;
const offerDevices = (o) => (o.deviceIds || []).map((id) => findBy(S.devices, id)).filter(Boolean).sort(bySort);
const TRANSITIONS = { pending: ['cancelled'], paid: ['pending', 'cancelled'], preparing: ['cancelled'], active: ['expired', 'cancelled'], expired: [], cancelled: ['pending'] };

/* ---------- Lecture complète d'une table (au-delà de 1000 lignes) ---------- */
async function fetchAll(table, columns = '*', order = 'created_at', limit = 20000) {
  const rows = []; const page = 1000;
  for (let from = 0; from < limit; from += page) {
    let q = sb.from(table).select(columns).range(from, from + page - 1);
    if (order) q = q.order(order, { ascending: false });
    const data = ok(await q);
    rows.push(...data);
    if (data.length < page) break;
  }
  return rows;
}
const group = (rows, key) => { const m = {}; rows.forEach((r) => { (m[r[key]] = m[r[key]] || []).push(r); }); return m; };

async function loadAll() {
  const [offers, devices, guides, faq, banners, settings, customers, orders, orderEvents, subs, messages, accesses, accEvents, notes, team, audit, accounting, staffSettings] = await Promise.all([
    fetchAll('offers'), fetchAll('devices', '*', null), fetchAll('guides', '*, guide_steps(*)'), fetchAll('faqs', '*', null), fetchAll('banners', '*', null),
    fetchAll('settings', 'key, value', null), fetchAll('customers'), fetchAll('orders'), fetchAll('order_events'), fetchAll('subscriptions'), fetchAll('messages'),
    fetchAll('accesses'), fetchAll('access_events'), fetchAll('notifications', '*', 'created_at', 1000), fetchAll('staff', '*', null),
    isAdminRole() ? fetchAll('audit_log', '*', 'created_at', 1000) : Promise.resolve([]),
    isAdminRole() ? fetchAll('accounting_entries', '*', 'entry_date') : Promise.resolve([]),
    fetchAll('staff_settings', 'key, value', null).catch(() => []),
  ]);
  S.offers = offers.map((r) => ({ id: r.id, slug: r.slug, name: r.name, durationDays: r.duration_days, durationLabel: r.duration_label, priceCents: r.price_cents, description: r.description, advantages: r.advantages || [], badge: r.badge, featured: r.featured, accessType: r.access_type, deviceIds: r.device_ids || [], status: r.status, sort: r.sort, createdAt: r.created_at }));
  S.devices = devices.map((r) => ({ id: r.id, slug: r.slug, name: r.name, icon: r.icon, description: r.description, sort: r.sort, active: r.active, category: r.category || 'tv' }));
  S.guides = guides.map((r) => ({ id: r.id, deviceId: r.device_id, title: r.title, slug: r.slug, cover: r.cover_url, intro: r.intro, status: r.status, sort: r.sort, player: r.player || null, alternative: !!r.alternative, depannage: !!r.depannage, updatedAt: r.updated_at, steps: (r.guide_steps || []).sort((a, b) => a.position - b.position).map((st) => ({ id: st.id, title: st.title, body: st.body, image: st.image_url, position: st.position })) }));
  S.faq = faq.map((f) => ({ id: f.id, question: f.question, answer: f.answer, sort: f.sort, published: f.published }));
  S.banners = banners.map((b) => ({ id: b.id, title: b.title, subtitle: b.subtitle, image: b.image_url, ctaLabel: b.cta_label, ctaLink: b.cta_link, active: b.active, sort: b.sort }));
  S.settings = Object.fromEntries(settings.map((r) => [r.key, r.value ?? '']));
  S.customers = customers.map((c) => ({ id: c.id, firstName: c.first_name, lastName: c.last_name, email: c.email, phone: c.phone, pseudo: c.pseudo || '', status: c.status, internalNote: c.internal_note, createdAt: c.created_at }));
  const accByOrder = {};
  const aev = group(accEvents, 'access_id');
  S.accesses = accesses.map((a) => {
    const x = { id: String(a.id), ref: a.id, accessType: a.access_type, durationMonths: a.duration_months || null, username: a.username, password: a.password, extra: a.extra, note: a.note, status: a.status, customerId: a.customer_id, orderId: a.order_id, createdAt: a.created_at, updatedAt: a.updated_at, assignedAt: a.assigned_at, startDate: a.start_date, expiresAt: a.expires_at,
      events: (aev[a.id] || []).sort((p, q) => p.created_at.localeCompare(q.created_at)).map((e) => ({ at: e.created_at, actor: { name: e.actor_name }, event: e.event, details: e.details })) };
    if (a.order_id) accByOrder[a.order_id] = x.id;
    return x;
  });
  const oev = group(orderEvents, 'order_id');
  S.orders = orders.map((o) => ({ id: o.id, number: o.number, customerId: o.customer_id, guestPseudo: o.guest_pseudo, guestEmail: o.guest_email, guestPhone: o.guest_phone, termsAcceptedAt: o.terms_accepted_at, requestSentAt: o.request_sent_at || null, offerId: o.offer_id, offerName: o.offer_name, durationDays: o.duration_days, durationLabel: o.duration_label, amountCents: o.amount_cents, status: o.status, paymentMethod: o.payment_method, customerNote: o.customer_note, deviceId: o.device_id, deviceName: o.device_name, player: o.player, internalNote: o.internal_note, problem: o.problem, problemNote: o.problem_note, problemAt: o.problem_at, createdAt: o.created_at, updatedAt: o.updated_at, paidAt: o.paid_at, accessId: accByOrder[o.id] || null,
    events: (oev[o.id] || []).sort((p, q) => p.created_at.localeCompare(q.created_at)).map((e) => ({ at: e.created_at, actor: { name: e.actor_name }, event: e.event, from: e.from_status, to: e.to_status, note: e.note })) }));
  S.subscriptions = subs.map((s) => ({ id: s.id, customerId: s.customer_id, orderId: s.order_id, number: s.number, offerName: s.offer_name, accessId: s.access_id ? String(s.access_id) : null, status: s.status, startDate: s.start_date, endDate: s.end_date, manual: !!s.manual, holderName: s.holder_name, holderEmail: s.holder_email, holderPhone: s.holder_phone, note: s.note, createdAt: s.created_at }));
  S.accounting = accounting.map((e) => ({ id: e.id, kind: e.kind, amountCents: e.amount_cents, date: e.entry_date, category: e.category, description: e.description, orderId: e.order_id, createdAt: e.created_at }));
  S.staffSettings = Object.fromEntries((staffSettings || []).map((r) => [r.key, r.value || '']));
  S.messages = messages.map((m) => ({ id: m.id, customerId: m.customer_id, name: m.name, email: m.email, subject: m.subject, body: m.body, createdAt: m.created_at, handledAt: m.handled_at }));
  S.notes = notes.map((n) => ({ id: String(n.id), at: n.created_at, type: n.type, title: n.title, body: n.body, link: n.link, readAt: n.read_at }));
  S.team = team.map((m) => ({ userId: m.user_id, name: m.name, email: m.email, role: m.role, active: m.active }));
  S.audit = audit.map((r) => ({ id: String(r.id), at: r.created_at, actor: { name: r.actor_name, type: r.actor_type }, action: r.action, entity: r.entity_type, entityId: r.entity_id, details: r.details }));
}
const isAdminRole = () => S.staff && S.staff.role === 'admin';

let refreshing = null;
async function refresh() {
  if (refreshing) return refreshing;
  refreshing = loadAll().then(scheduleRender).catch(fail).finally(() => { refreshing = null; });
  return refreshing;
}
const rpc = async (fn, args) => ok(await sb.rpc(fn, args));

/* ---------- Rendu ---------- */
function render() {
  const app = document.getElementById('app');
  if (!S.ready) return;
  app.innerHTML = String(renderMgr());
  enhancePasswords(app);
  document.body.dataset.space = 'mgr';
  const want = S.user && S.staff ? routeToPath(S.route) : location.pathname;
  if (location.pathname !== want) { try { history.replaceState(null, '', want); } catch { /* ignore */ } }
}
function resetViewState() {
  sidebarOpen = false;
  if (!(S.route[0] === 'acces-detail' && S.route[1] === revealed)) revealed = null;
}

/* ---------- Connexion de l'équipe ---------- */
async function checkStaff() {
  S.staff = null;
  if (!S.user) return;
  const who = await rpc('whoami');
  S.staff = who && who.staff ? who.staff : null;
}
FORMS['staff-login'] = async (d) => {
  loginError = null; loginInfo = null;
  const { data, error } = await sb.auth.signInWithPassword({ email: d.email.toLowerCase(), password: d.password });
  if (error) { loginError = 'Identifiants incorrects.'; return; }
  S.user = data.user; await checkStaff();
  if (!S.staff) { await sb.auth.signOut(); S.user = null; loginError = 'Ce compte n’a pas accès au Manager.'; return; }
  await startSession();
};
ACTIONS['staff-forgot'] = async () => {
  const email = (document.getElementById('sl-email') || {}).value || '';
  if (!isEmail(email)) { loginError = 'Saisissez d’abord votre email, puis cliquez sur « Mot de passe oublié ».'; loginInfo = null; return; }
  const { error: rErr } = await sb.auth.resetPasswordForEmail(email.toLowerCase(), { redirectTo: `${location.origin}/manager/` });
  if (rErr && /rate limit|seconds|sending|smtp/i.test(String(rErr.message || ''))) { loginError = 'L’e-mail n’a pas pu être envoyé pour le moment. Patientez quelques minutes puis réessayez.'; loginInfo = null; return; }
  loginError = null; loginInfo = 'Si ce compte existe, un email de réinitialisation vient d’être envoyé.';
};
FORMS['staff-newpw'] = async (d) => {
  if (d.password.length < 10 || !/[A-Za-z]/.test(d.password) || !/[0-9]/.test(d.password)) { loginError = '10 caractères minimum, avec lettres et chiffres.'; return; }
  const { error } = await sb.auth.updateUser({ password: d.password });
  if (error) { loginError = errMessage(error); return; }
  S.recovery = false; loginError = null; loginInfo = 'Mot de passe enregistré.';
  await checkStaff(); if (S.staff) await startSession();
};
ACTIONS.logout = async () => { await sb.auth.signOut(); S.user = null; S.staff = null; navigate('dash'); };

/* ---------- Filtres & navigation interne ---------- */
ACTIONS.filter = (d) => { FILTERS[d.k] = d.v; if (!d.k.endsWith('.page')) FILTERS[`${d.k.split('.')[0]}.page`] = 1; };
ACTIONS['toggle-side'] = () => { sidebarOpen = !sidebarOpen; };
FORMS['global-search'] = (d) => { FILTERS.global = d.q || ''; navigate('recherche'); };

/* ---------- Commandes ---------- */
ACTIONS['order-process'] = async (d) => { await rpc('process_order', { p_order: d.id, p_access: null }); await refresh(); flash('success', 'Commande validée : accès attribué et activé. Le client le voit dans son espace.'); };
ACTIONS['order-status'] = async (d) => { await rpc('set_order_status', { p_order: d.id, p_to: d.to, p_note: null }); await refresh(); flash('success', `Statut mis à jour : ${ORDER_STATUS[d.to].label}.`); };
FORMS['order-paid'] = async (d, f) => {
  const o = await rpc('deliver_order', { p_order: f.dataset.id, p_player: d.player || null, p_line1: d.line1 || null, p_line2: d.line2 || null, p_line3: d.line3 || null });
  await refresh(); flash('success', `Commande ${o.number} : client payé, identifiants enregistrés, accès activé.`);
};
/* Affiche uniquement les champs de l'application choisie (les autres sont désactivés, donc ni exigés ni envoyés) */
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'cp-player' && ev.target.id !== 'ms-player') return;
  const form = ev.target.closest('form');
  form.querySelectorAll('.cp-fields').forEach((g) => {
    const on = g.dataset.player === ev.target.value;
    g.hidden = !on; g.querySelectorAll('input').forEach((i) => { i.disabled = !on; });
  });
});
/* « Confirmer et livrer » : la base revérifie commande, application, durée et disponibilité avant d'attribuer */
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'os-app') return;
  ev.target.closest('form').querySelectorAll('.os-group').forEach((g) => {
    const on = g.dataset.app === ev.target.value; g.hidden = !on; g.querySelectorAll('select').forEach((i) => { i.disabled = !on; });
  });
});
FORMS['order-stock'] = async (d, f) => {
  if (!d.stockApp) throw new UserError('Choisissez l’application.');
  if (!d.accessId) throw new UserError('Aucun code disponible pour cette application et cette durée.');
  const o = findBy(S.orders, f.dataset.id);
  try {
    if (!o || o.player !== d.stockApp) await rpc('staff_set_order_player', { p_order: f.dataset.id, p_player: d.stockApp });
    const r = await rpc('process_order', { p_order: f.dataset.id, p_access: Number(d.accessId) });
    await refresh(); flash('success', `Commande ${r.number} livrée : code attribué et activé. Le client le voit dans son espace.`);
  } catch (e) { await refresh().catch(() => {}); throw e; }
};
FORMS['order-app'] = async (d, f) => {
  if (!d.player) throw new UserError('Choisissez l’application.');
  await rpc('staff_set_order_player', { p_order: f.dataset.id, p_player: d.player });
  await refresh(); flash('success', `Application de la commande : ${appLabel(d.player)}. Vous pouvez maintenant livrer un accès du stock.`);
};
FORMS['stock-deliver'] = async (d, f) => {
  try {
    const o = await rpc('process_order', { p_order: f.dataset.id, p_access: Number(f.dataset.access) });
    await refresh(); flash('success', `Commande ${o.number} livrée : accès attribué et activé. Le client le voit dans son espace.`);
  } catch (e) { await refresh().catch(() => {}); throw e; }
};
/* Formulaire d'ajout d'accès : champs selon l'application (les champs masqués sont désactivés, donc ni exigés ni envoyés) */
document.addEventListener('change', (ev) => {
  if (!ev.target.matches || !ev.target.matches('select[data-app-fields]')) return;
  ev.target.closest('form').querySelectorAll('.app-fields').forEach((g) => {
    const on = g.dataset.app === ev.target.value;
    g.hidden = !on; g.querySelectorAll('input, textarea').forEach((i) => { i.disabled = !on; });
  });
});
FORMS['order-assign'] = async (d, f) => {
  if (d.activate) await rpc('process_order', { p_order: f.dataset.id, p_access: Number(d.accessId) });
  else await rpc('assign_access', { p_order: f.dataset.id, p_access: Number(d.accessId) });
  await refresh(); flash('success', d.activate ? 'Accès attribué et activé.' : 'Accès attribué. Pensez à l’activer.');
};
FORMS['order-activate'] = async (d, f) => {
  const iso = d.start && d.start !== dayKey(new Date()) ? inputDateToIso(d.start) : null;
  await rpc('activate_order', { p_order: f.dataset.id, p_start: iso }); await refresh(); flash('success', 'Accès activé. Le client le voit dans son espace.');
};
FORMS['order-problem'] = async (d, f) => {
  const o = findBy(S.orders, f.dataset.id);
  await rpc('set_order_problem', { p_order: o.id, p_flag: !o.problem, p_note: d.note || null }); await refresh();
  flash('success', o.problem ? 'Problème marqué comme résolu.' : 'Problème signalé.');
};
FORMS['order-note'] = async (d, f) => { await rpc('set_order_note', { p_order: f.dataset.id, p_note: d.note || '' }); await refresh(); flash('success', 'Note enregistrée.'); };
FORMS['order-new'] = async (d, f) => {
  const o = await rpc('staff_create_order', { p_customer: f.dataset.id, p_offer_id: d.offerId, p_payment_method: d.paymentMethod || null, p_paid: !!d.paid });
  await refresh(); flash('success', `Commande ${o.number} créée.`); navigate(`commande:${o.id}`);
};

/* ---------- Clients ---------- */
FORMS['cust-edit'] = async (d, f) => {
  const c = findBy(S.customers, f.dataset.id);
  await rpc('staff_update_customer', { p_customer: c.id, p_first: d.firstName, p_last: d.lastName, p_phone: d.phone || '', p_note: d.internalNote || '', p_status: c.status });
  await refresh(); flash('success', 'Fiche client mise à jour.');
};
ACTIONS['cust-status'] = async (d) => {
  const c = findBy(S.customers, d.id);
  await rpc('staff_update_customer', { p_customer: c.id, p_first: c.firstName, p_last: c.lastName, p_phone: c.phone || '', p_note: c.internalNote || '', p_status: d.to });
  await refresh(); flash('success', d.to === 'suspended' ? 'Compte suspendu.' : 'Compte réactivé.');
};
ACTIONS['cust-reset'] = async (d) => {
  const { error } = await sb.auth.resetPasswordForEmail(d.email, { redirectTo: `${CFG.boutiqueUrl}/nouveau-mot-de-passe` });
  if (error) throw error;
  flash('success', `Lien de réinitialisation envoyé à ${d.email}.`);
};

/* ---------- Accès ---------- */
FORMS['acc-new'] = async (d) => {
  if (!d.accessType) throw new UserError('Choisissez l’application.');
  if (!d.duration) throw new UserError('Choisissez la durée.');
  if (!d.username) throw new UserError('L’identifiant est obligatoire.');
  const sm = d.accessType === 'Smarters Player Lite';
  await rpc('add_accesses', { p_type: d.accessType, p_duration: Number(d.duration), p_rows: [{ username: d.username, password: sm ? d.password || '' : '', extra: sm ? d.extra || '' : '' }], p_note: d.note || null });
  await refresh(); flash('success', 'Accès ajouté au stock.'); navigate('acces');
};
FORMS['acc-import'] = async (d) => {
  const lines = String(d.lines || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) throw new UserError('Aucune ligne à importer.');
  if (!d.accessType) throw new UserError('Choisissez l’application.');
  if (!d.duration) throw new UserError('Choisissez la durée.');
  const sm = d.accessType === 'Smarters Player Lite';
  const rows = lines.map((l) => { const p = l.split(/\s*[;\t]\s*/); return sm ? { username: p[0] || '', password: p[1] || '', extra: p.slice(2).join(';') } : { username: p[0] || '', password: '', extra: '' }; });
  const n = await rpc('add_accesses', { p_type: d.accessType, p_duration: Number(d.duration), p_rows: rows, p_note: d.note || null });
  await refresh(); flash('success', `${n} accès importé(s).`); navigate('acces');
};
ACTIONS.reveal = async (d) => { await rpc('reveal_access', { p_access: Number(d.id) }); revealed = d.id; await refresh(); };
ACTIONS['hide-cred'] = () => { revealed = null; };
FORMS['acc-assign'] = async (d, f) => {
  if (d.activate) await rpc('process_order', { p_order: d.orderId, p_access: Number(f.dataset.id) });
  else await rpc('assign_access', { p_order: d.orderId, p_access: Number(f.dataset.id) });
  await refresh(); flash('success', 'Accès attribué.');
};
FORMS['acc-edit'] = async (d, f) => {
  const a = findBy(S.accesses, f.dataset.id);
  const start = d.start && d.start !== (a.startDate ? dayKey(a.startDate) : '') ? inputDateToIso(d.start) : null;
  const exp = d.expires && d.expires !== (a.expiresAt ? dayKey(a.expiresAt) : '') ? inputDateToIso(d.expires, true) : null;
  const fieldsChanged = !!(d.username || d.password || d.extra || start || exp || (d.note || '') !== (a.note || ''));
  const profileChanged = (d.app || '') !== (a.accessType || '') || Number(d.duration || 0) !== (a.durationMonths || 0);
  if (!fieldsChanged && !profileChanged) throw new UserError('Aucune modification.');
  if (profileChanged && (!d.app || !d.duration)) throw new UserError('Choisissez l’application et la durée.');
  if (fieldsChanged) await rpc('update_access', { p_access: Number(a.id), p_type: '', p_username: d.username || '', p_password: d.password || '', p_extra: d.extra || '', p_clear_extra: false, p_note: d.note || '', p_start: start, p_expires: exp });
  if (profileChanged) await rpc('set_access_profile', { p_access: Number(a.id), p_type: d.app, p_duration: Number(d.duration) });
  await refresh(); flash('success', 'Accès mis à jour.');
};
FORMS['acc-status'] = async (d, f) => { await rpc('set_access_status', { p_access: Number(f.dataset.id), p_to: d.status, p_reason: d.reason || null }); await refresh(); flash('success', 'Statut de l’accès mis à jour.'); };
ACTIONS['acc-delete'] = async (d) => { await rpc('delete_access', { p_access: Number(d.id) }); await refresh(); flash('success', 'Accès supprimé.'); navigate('acces'); };

/* ---------- Offres ---------- */
FORMS['offer-save'] = async (d, f) => {
  const id = f.dataset.id || null; const prev = id ? findBy(S.offers, id) : null;
  const price = toCents(d.price); const days = parseInt(d.durationDays, 10);
  if (!d.name) throw new UserError('Le nom est obligatoire.');
  if (price === null) throw new UserError('Prix invalide.');
  if (!days || days < 1) throw new UserError('Durée en jours invalide.');
  if (!d.durationLabel) throw new UserError('Le libellé de durée est obligatoire.');
  let slug = prev && prev.name === d.name ? prev.slug : slugify(d.name); let i = 2; const base = slug;
  while (S.offers.some((o) => o.slug === slug && o.id !== id)) slug = `${base}-${i++}`;
  const row = { name: d.name, slug, price_cents: price, duration_days: days, duration_label: d.durationLabel, description: d.description || null,
    advantages: String(d.advantages || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 20), badge: d.badge || null, featured: !!d.featured,
    access_type: d.accessType || null, status: d.status === 'inactive' ? 'inactive' : 'active', sort: parseInt(d.sort, 10) || 0, device_ids: d.deviceIds || [] };
  if (prev) ok(await sb.from('offers').update(row).eq('id', id)); else ok(await sb.from('offers').insert(row));
  await refresh(); flash('success', prev ? 'Offre enregistrée. La boutique est à jour.' : 'Offre créée.'); navigate('offres');
};
ACTIONS['offer-toggle'] = async (d) => { const o = findBy(S.offers, d.id); ok(await sb.from('offers').update({ status: o.status === 'active' ? 'inactive' : 'active' }).eq('id', o.id)); await refresh(); flash('success', o.status === 'active' ? 'Offre désactivée : masquée de la boutique.' : 'Offre activée : visible sur la boutique.'); };
ACTIONS['offer-delete'] = async (d) => {
  if (S.orders.some((x) => x.offerId === d.id)) throw new UserError('Des commandes sont liées à cette offre : désactivez-la plutôt que de la supprimer.');
  ok(await sb.from('offers').delete().eq('id', d.id)); await refresh(); flash('success', 'Offre supprimée.');
};

/* ---------- Images (Supabase Storage, bucket « medias ») ---------- */
async function uploadImage(file) {
  if (!file) return null;
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) throw new UserError('Format d’image non accepté (PNG, JPG, WEBP ou GIF).');
  if (file.size > 6 * 1024 * 1024) throw new UserError('Image trop lourde (6 Mo maximum).');
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `${new Date().getFullYear()}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  ok(await sb.storage.from('medias').upload(path, file, { contentType: file.type, upsert: false }));
  return sb.storage.from('medias').getPublicUrl(path).data.publicUrl;
}

/* ---------- Guides ---------- */
FORMS['guide-save'] = async (d, f) => {
  const id = f.dataset.id || null; const prev = id ? findBy(S.guides, id) : null;
  if (!d.title) throw new UserError('Le titre est obligatoire.');
  let cover = prev ? prev.cover || null : null;
  const up = await uploadImage(d.cover); if (up) cover = up; else if (d.removeCover) cover = null;
  let slug = prev && prev.title === d.title ? prev.slug : slugify(d.title); let i = 2; const base = slug;
  while (S.guides.some((g) => g.slug === slug && g.id !== id)) slug = `${base}-${i++}`;
  const row = { title: d.title, slug, device_id: d.deviceId || null, player: d.player || null, alternative: !!d.alternative, depannage: !!d.depannage, status: d.status === 'published' ? 'published' : 'draft', intro: d.intro || null, sort: parseInt(d.sort, 10) || 0, cover_url: cover };
  let newId = id;
  if (prev) ok(await sb.from('guides').update(row).eq('id', id)); else newId = ok(await sb.from('guides').insert(row).select('id').single()).id;
  await refresh(); flash('success', prev ? 'Guide enregistré.' : 'Guide créé. Ajoutez maintenant ses étapes.'); navigate(`guide:${newId}`);
};
FORMS['step-save'] = async (d, f) => {
  const g = findBy(S.guides, f.dataset.guide);
  if (!d.title) throw new UserError('Le titre de l’étape est obligatoire.');
  const st = g.steps.find((x) => x.id === f.dataset.step);
  let image = st ? st.image || null : null;
  const up = await uploadImage(d.image); if (up) image = up; else if (d.removeImage) image = null;
  if (st) ok(await sb.from('guide_steps').update({ title: d.title, body: d.body || null, image_url: image }).eq('id', st.id));
  else ok(await sb.from('guide_steps').insert({ guide_id: g.id, position: (g.steps.reduce((m, x) => Math.max(m, x.position || 0), 0) + 1), title: d.title, body: d.body || null, image_url: image }));
  ok(await sb.from('guides').update({ updated_at: nowIso() }).eq('id', g.id));
  await refresh(); flash('success', st ? 'Étape enregistrée.' : 'Étape ajoutée.');
};
ACTIONS['step-move'] = async (d) => {
  const g = findBy(S.guides, d.guide); const s = [...g.steps]; const i = Number(d.i); const j = i + Number(d.dir);
  [s[i], s[j]] = [s[j], s[i]];
  for (let k = 0; k < s.length; k++) if (s[k].position !== k + 1) ok(await sb.from('guide_steps').update({ position: k + 1 }).eq('id', s[k].id));
  await refresh();
};
ACTIONS['step-delete'] = async (d) => { ok(await sb.from('guide_steps').delete().eq('id', d.step)); await refresh(); flash('success', 'Étape supprimée.'); };
ACTIONS['guide-delete'] = async (d) => { ok(await sb.from('guides').delete().eq('id', d.id)); await refresh(); flash('success', 'Guide supprimé.'); navigate('guides'); };

/* ---------- Contenu ---------- */
FORMS['settings-save'] = async (d, f) => {
  const rows = FIELDS[f.dataset.tab].map(([k]) => k).filter((k) => (d[k] || '') !== setting(k)).map((k) => ({ key: k, value: d[k] || '' }));
  if (!rows.length) throw new UserError('Aucune modification.');
  ok(await sb.from('settings').upsert(rows));
  await refresh(); flash('success', 'Contenu enregistré : la boutique est à jour.');
};
FORMS['content-pages-save'] = async (d) => {
  const rows = [];
  for (let i = 1; i <= CONTENT_SLOTS; i++) {
    const key = `page.img${i}`;
    const up = await uploadImage(d[`img${i}`]);
    if (up) rows.push({ key, value: up });
    else if (d[`rm${i}`] && setting(key)) rows.push({ key, value: '' });
  }
  if (!rows.length) throw new UserError('Aucune modification : choisissez une image, ou cochez « Retirer l’image ».');
  ok(await sb.from('settings').upsert(rows));
  await refresh(); flash('success', 'Images enregistrées : la page Contenu est à jour.');
};
FORMS['content-images-save'] = async (d) => {
  const rows = [];
  for (let i = 0; i < CONTENT_IMG_KEYS.length; i++) {
    const key = CONTENT_IMG_KEYS[i];
    const up = await uploadImage(d[`img${i}`]);
    if (up) rows.push({ key, value: up });
    else if (d[`rm${i}`] && setting(key)) rows.push({ key, value: '' });
  }
  if (!rows.length) throw new UserError('Aucune modification : choisissez une image, ou cochez « Retirer l’image ».');
  ok(await sb.from('settings').upsert(rows));
  await refresh(); flash('success', 'Images enregistrées : la page Contenu est à jour.');
};
FORMS['hero-image-save'] = async (d) => {
  let url = setting('hero.image') || '';
  const up = await uploadImage(d.image);
  if (up) url = up;
  else if (d.removeImage) url = '';
  else throw new UserError('Choisissez une image à envoyer, ou cochez « Retirer l’image ».');
  ok(await sb.from('settings').upsert([{ key: 'hero.image', value: url }]));
  await refresh(); flash('success', url ? 'Image d’accueil enregistrée : la boutique est à jour.' : 'Image retirée : la boutique affiche la scène par défaut.');
};
FORMS['how-images-save'] = async (d) => {
  const rows = [];
  for (const n of [1, 2, 3]) {
    const key = `how.image${n}`;
    const up = await uploadImage(d[`image${n}`]);
    if (up) rows.push({ key, value: up });
    else if (d[`remove${n}`] && setting(key)) rows.push({ key, value: '' });
  }
  if (!rows.length) throw new UserError('Aucune modification : choisissez une image, ou cochez « Retirer l’image ».');
  ok(await sb.from('settings').upsert(rows));
  await refresh(); flash('success', 'Images enregistrées : la boutique est à jour.');
};
FORMS['tools-save'] = async (d) => {
  await rpc('set_code_generator_url', { p_url: (d.url || '').trim() });
  await refresh(); flash('success', (d.url || '').trim() ? 'Lien enregistré : le bouton « Générer le code » est actif sur les commandes.' : 'Lien retiré.');
};
FORMS['banner-save'] = async (d, f) => {
  const id = f.dataset.id || null; const prev = id ? findBy(S.banners, id) : null;
  let image = prev ? prev.image || null : null; const up = await uploadImage(d.image); if (up) image = up; else if (d.removeImage) image = null;
  const row = { title: d.title, subtitle: d.subtitle || null, cta_label: d.ctaLabel || null, cta_link: d.ctaLink || 'offres', image_url: image, active: !!d.active, sort: parseInt(d.sort, 10) || 0 };
  if (prev) ok(await sb.from('banners').update(row).eq('id', id)); else ok(await sb.from('banners').insert(row));
  await refresh(); flash('success', 'Bannière enregistrée.');
};
ACTIONS['banner-delete'] = async (d) => { ok(await sb.from('banners').delete().eq('id', d.id)); await refresh(); flash('success', 'Bannière supprimée.'); };
FORMS['faq-save'] = async (d, f) => {
  if (!d.question || !d.answer) throw new UserError('Question et réponse sont obligatoires.');
  const row = { question: d.question, answer: d.answer, sort: parseInt(d.sort, 10) || 0, published: !!d.published };
  if (f.dataset.id) ok(await sb.from('faqs').update(row).eq('id', f.dataset.id)); else ok(await sb.from('faqs').insert(row));
  await refresh(); flash('success', 'Question enregistrée.');
};
ACTIONS['faq-delete'] = async (d) => { ok(await sb.from('faqs').delete().eq('id', d.id)); await refresh(); flash('success', 'Question supprimée.'); };
FORMS['device-save'] = async (d, f) => {
  if (!d.name) throw new UserError('Le nom est obligatoire.');
  const row = { name: d.name, icon: DEVICE_ICONS.includes(d.icon) ? d.icon : 'tv', category: ['mobile', 'tv', 'box', 'pc'].includes(d.category) ? d.category : 'tv', description: d.description || null, sort: parseInt(d.sort, 10) || 0, active: !!d.active };
  if (f.dataset.id) ok(await sb.from('devices').update(row).eq('id', f.dataset.id));
  else {
    let slug = slugify(d.name); let i = 2; const base = slug; while (S.devices.some((x) => x.slug === slug)) slug = `${base}-${i++}`;
    ok(await sb.from('devices').insert({ ...row, slug }));
  }
  await refresh(); flash('success', 'Appareil enregistré.');
};

/* ---------- Notifications, messages, équipe ---------- */
ACTIONS['notif-read'] = async (d) => { ok(await sb.from('notifications').update({ read_at: nowIso() }).eq('id', Number(d.id))); await refresh(); };
ACTIONS['notif-open'] = async (d) => { await sb.from('notifications').update({ read_at: nowIso() }).eq('id', Number(d.id)); refresh(); navigate(d.link); };
ACTIONS['notif-all'] = async () => { ok(await sb.from('notifications').update({ read_at: nowIso() }).is('read_at', null)); await refresh(); flash('success', 'Toutes les notifications sont lues.'); };
ACTIONS['msg-done'] = async (d) => { ok(await sb.from('messages').update({ handled_at: nowIso(), handled_by: S.staff.name }).eq('id', d.id)); await refresh(); flash('success', 'Message marqué comme traité.'); navigate('messages'); };
/* ---------- Abonnements ajoutés à la main ---------- */
const custByInput = (v) => { const q = String(v || '').trim().toLowerCase(); if (!q) return null; return S.customers.find((c) => c.email.toLowerCase() === q) || S.customers.find((c) => `${c.firstName} ${c.lastName}`.toLowerCase() === q) || null; };
/* date du formulaire = minuit, heure de Paris (quel que soit le fuseau de l'appareil) */
const dateStart = (k) => (k ? `${k} 00:00:00 Europe/Paris` : null);
FORMS['sub-new'] = async (d) => {
  const cust = custByInput(d.customer);
  if (d.customer && !cust) throw new UserError('Compte client introuvable : choisissez un compte dans la liste (nom ou e-mail).');
  if (!cust && !(d.holderName || '').trim()) throw new UserError('Sans compte client, indiquez au moins le nom ou le pseudo du client.');
  const offer = findBy(S.offers, d.offerId);
  const label = offer ? offer.name : (d.offerLabel || '').trim();
  if (!label) throw new UserError('Choisissez l’offre (ou « Autre durée » avec son libellé).');
  if (!d.start || !d.end) throw new UserError('Indiquez les dates de début et de fin.');
  const r = await rpc('create_manual_subscription', {
    p_customer: cust ? cust.id : null, p_holder_name: cust ? null : d.holderName, p_holder_email: cust ? null : d.holderEmail || null, p_holder_phone: cust ? null : d.holderPhone || null,
    p_offer_name: label, p_start: dateStart(d.start), p_end: dateStart(d.end), p_player: d.player || null, p_line1: d.line1 || null, p_line2: d.line2 || null, p_line3: d.line3 || null, p_note: d.note || null,
  });
  await refresh(); flash('success', `Abonnement ${r.number} enregistré${cust ? ` pour ${cust.firstName} ${cust.lastName}` : ' (sans compte client)'}.`); navigate(`abonnement:${r.id}`);
};
/* Fin remplie selon la durée de l'offre choisie */
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'sn-offer' && ev.target.id !== 'sn-start') return;
  const form = ev.target.closest('form'); const offer = findBy(S.offers, form.querySelector('#sn-offer').value); const start = form.querySelector('#sn-start').value;
  if (offer && start) { const t = new Date(`${start}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + offer.durationDays); form.querySelector('#sn-end').value = t.toISOString().slice(0, 10); }
});
FORMS['sub-edit'] = async (d, f) => {
  await rpc('update_manual_subscription', { p_sub: f.dataset.id, p_holder_name: d.holderName || null, p_holder_email: d.holderEmail || null, p_holder_phone: d.holderPhone || null, p_offer_name: d.offerName, p_start: dateStart(d.start), p_end: dateStart(d.end), p_note: d.note || null });
  await refresh(); flash('success', 'Abonnement mis à jour.');
};
FORMS['sub-attach'] = async (d, f) => {
  const cust = custByInput(d.customer);
  if (!cust) throw new UserError('Compte client introuvable : choisissez un compte dans la liste (nom ou e-mail).');
  await rpc('attach_subscription', { p_sub: f.dataset.id, p_customer: cust.id });
  await refresh(); flash('success', `Abonnement associé au compte de ${cust.firstName} ${cust.lastName}. Il apparaît dans son espace client.`);
};

/* ---------- Comptabilité ---------- */
FORMS['acct-save'] = async (d, f) => {
  const cents = toCents(d.amount);
  if (!cents) throw new UserError('Montant invalide (ex. 25 ou 25,50).');
  await rpc('save_accounting_entry', { p_id: f.dataset.id || null, p_kind: d.kind, p_amount_cents: cents, p_date: d.date, p_category: (d.category || '').trim(), p_description: d.description || null });
  const edited = !!f.dataset.id; acctEdit = null;
  await refresh(); flash('success', edited ? 'Écriture modifiée.' : `${d.kind === 'income' ? 'Recette' : 'Dépense'} de ${money(cents)} ajoutée.`);
};
ACTIONS['acct-edit'] = (d) => { acctEdit = d.id; window.scrollTo(0, 0); };
ACTIONS['acct-cancel'] = () => { acctEdit = null; };
ACTIONS['acct-delete'] = async (d) => { await rpc('delete_accounting_entry', { p_id: d.id }); if (acctEdit === d.id) acctEdit = null; await refresh(); flash('success', 'Écriture supprimée.'); };

FORMS['staff-add'] = async (d) => { await rpc('add_staff', { p_email: d.email, p_name: d.name, p_role: d.role }); await refresh(); flash('success', 'Membre ajouté.'); };
ACTIONS['staff-set'] = async (d) => {
  await rpc('set_staff', { p_user: d.user, p_role: d.role || null, p_active: d.active === undefined ? null : d.active === '1' });
  await refresh(); flash('success', 'Membre mis à jour.');
};

/* ---------- Temps réel : nouvelles commandes, clients, messages ---------- */
let rtTimer = null;
function watchChanges() {
  const bump = () => { clearTimeout(rtTimer); rtTimer = setTimeout(refresh, 800); };
  try {
    sb.channel('manager').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, bump)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customers' }, bump)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, bump)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, bump)
      .subscribe();
  } catch { /* temps réel indisponible : rafraîchissement périodique */ }
  setInterval(refresh, 120000);
}

/* ---------- Démarrage ---------- */
let sessionStarted = false;
async function startSession() {
  S.route = pathToRoute(location.pathname);
  try { await rpc('expire_sweep'); } catch { /* sans incidence */ }
  await loadAll();
  if (!sessionStarted) { sessionStarted = true; watchChanges(); }
  render();
}
async function boot() {
  if (!sb) { bootProblem('Connexion impossible', 'La bibliothèque Supabase n’a pas pu être chargée. Vérifiez votre connexion puis rechargez la page.'); return; }
  if (!CONFIG_OK) { bootProblem('Manager pas encore configuré', 'Le fichier config.js contient encore les valeurs d’exemple : renseignez l’URL et la clé publique de votre projet Supabase, puis redéployez.'); return; }
  setTimeout(() => { if (!S.ready) { S.ready = true; render(); } }, 8000);
  sb.auth.onAuthStateChange((event, session) => {
    S.user = session ? session.user : null;
    if (event === 'PASSWORD_RECOVERY') { S.recovery = true; if (S.ready) render(); }
    if (event === 'SIGNED_OUT') { S.staff = null; if (S.ready) render(); }
  });
  try {
    const { data } = await sb.auth.getSession();
    S.user = data.session ? data.session.user : null;
    if (S.user && !S.recovery) { await checkStaff(); if (S.staff) { S.ready = true; await startSession(); return; } }
  } catch (e) { console.error(e); }
  S.ready = true;
  render();
}
boot();
