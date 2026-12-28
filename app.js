'use strict';
window.SITE = 'boutique';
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
  chart: '<path d="M3.5 20.5h17"/><path d="M6.5 16.5v-5M11 16.5v-9M15.5 16.5v-6.5M20 16.5V5"/>',
  list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><circle cx="4.5" cy="6.5" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17.5" r="1"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.7v.3"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  devices: '<rect x="2.5" y="5" width="14" height="10" rx="1.5"/><path d="M6 19h6M9 15v4"/><rect x="16.5" y="9" width="5" height="10" rx="1.2"/>',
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
  compare: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>',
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
  'hero.image': '',
  'how.image1': '', 'how.image2': '', 'how.image3': '',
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

/* Page « Contenu » : univers + genres (textes et images réglables dans le Manager > Contenu > Page Contenu) */
const UNIVERS = [
  ['univ1', 'Films & séries', 'Netflix, Amazon Prime Video, Disney+, Apple TV+, HBO Max, Paramount+, Canal+, Ciné+ OCS, Universal+', 'playCircle', 265],
  ['univ2', 'Sport', 'beIN Sports, Canal+ Sport, Eurosport, RMC Sport, DAZN, Ligue 1+, Sky Sports, TNT Sports, ESPN', 'bolt', 240],
  ['univ3', 'Disciplines sportives', 'Football, MMA/UFC, boxe, Formule 1, MotoGP, tennis, basketball, rugby, cyclisme, golf', 'shield', 330],
  ['univ4', 'Télévision française', 'TF1, France 2, France 3, France 4, France 5, M6, Arte, W9, TMC, TFX, chaînes Canal+', 'tv', 285],
  ['univ5', 'Enfants & animation', 'Gulli, Canal J, TiJi, Nickelodeon, Nickelodeon Junior, Cartoon Network, Boomerang, contenus Disney et Pixar', 'users', 300],
];
const CONTENT_SLOTS = 8;
const PLUS = [
  ['plus1', 'Mangas & animes', 'Contenus Crunchyroll, ADN, films d’animation et séries japonaises', 'globe', 330],
  ['plus2', 'Documentaires', 'National Geographic, Discovery, Planète+, Histoire TV, animaux, nature, sciences, voyages', 'globe', 150],
  ['plus3', 'Actualités', 'BFM TV, CNews, LCI, franceinfo, France 24, CNN, BBC News, Al Jazeera', 'chart', 220],
];
const GENRES = [['action', 'Action', 15], ['aventure', 'Aventure', 255], ['comedie', 'Comédie', 35], ['drame', 'Drame', 225], ['thriller', 'Thriller', 270],
  ['policier', 'Policier', 235], ['horreur', 'Horreur', 250], ['science-fiction', 'Science-fiction', 265], ['fantastique', 'Fantastique', 300], ['romance', 'Romance', 330],
  ['animation', 'Animation', 28], ['anime', 'Anime', 280], ['documentaire', 'Documentaire', 210], ['historique', 'Historique', 20], ['guerre', 'Guerre', 25],
  ['western', 'Western', 22], ['famille', 'Famille', 310], ['jeunesse', 'Jeunesse', 285]];
Object.assign(DEFAULT_SETTINGS, {
  'universe.title': 'NOS UNIVERS', 'universe.subtitle': 'Découvrez toutes nos catégories et explorez un monde de contenus incroyables.',
  'genres.title': 'GENRES DE FILMS ET SÉRIES', 'genres.subtitle': 'Un catalogue varié pour tous les goûts.',
  'content.note': 'Cette base présente 28 pays, mais ce n’est pas le nombre confirmé dans ton abonnement. Pour une annonce commerciale exacte, il faudra vérifier les bouquets disponibles et éviter de promettre les catalogues complets des plateformes.',
});
for (let i = 1; i <= CONTENT_SLOTS; i++) DEFAULT_SETTINGS[`page.img${i}`] = i <= 2 ? `/img/contenu/page-${i}.webp` : '';
Object.assign(DEFAULT_SETTINGS, { 'plus.title': 'PLUS DE CONTENUS', 'plus.subtitle': 'Encore plus d’univers à découvrir dans votre abonnement.', 'genres.banner': '/img/contenu/genres-banner.webp' });
[...UNIVERS, ...PLUS].forEach(([k, t, x]) => { DEFAULT_SETTINGS[`${k}.title`] = t; DEFAULT_SETTINGS[`${k}.text`] = x; DEFAULT_SETTINGS[`${k}.image`] = `/img/contenu/${k}.webp`; });
GENRES.forEach(([k]) => { DEFAULT_SETTINGS[`genre.${k}.image`] = `/img/contenu/genre-${k}.webp`; });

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
  if (t.closest('[data-ctclose]') || (t.id === 'ct-modal')) { closeCtList(); return; }
  const ctl = t.closest('[data-ctl]');
  if (ctl) { ev.preventDefault(); ctOpenList(ctl.dataset.ctl); return; }
  const tvf = t.closest('[data-tvf]');
  if (tvf) { // filtre par continent : modification sur place, sans nouveau rendu de la page (le défilement ne bouge pas)
    ev.preventDefault();
    tvFilter = TV_CONTINENTS.some(([k]) => k === tvf.dataset.tvf) ? tvf.dataset.tvf : 'tous';
    document.querySelectorAll('.ct-chip').forEach((c) => { const on = c.dataset.tvf === tvFilter; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    document.querySelectorAll('.ct-tvcard').forEach((c) => { c.hidden = !(tvFilter === 'tous' || c.dataset.c === tvFilter); });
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
  closeCtList();
  render();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0)); setTimeout(() => window.scrollTo(0, 0), 150);
}
window.addEventListener('popstate', () => { S.route = pathToRoute(location.pathname); if (typeof resetViewState === 'function') resetViewState(); render(); });
const FILTERS = {};
function setFilter(key, value) { FILTERS[key] = value; render(); }

/* =====================================================================
   ESPACE BOUTIQUE (expérience client)
   ===================================================================== */


const L = (route) => raw(`href="${esc(routeToPath(route))}" data-go="${esc(route)}"`);
const blob = (u) => u || '';
const activeOffers = () => S.offers.filter((o) => o.status === 'active').sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.priceCents - b.priceCents);
const activeDevices = () => S.devices.filter((d) => d.active !== false).sort(bySort);
const publishedGuides = () => S.guides.filter((g) => g.status === 'published').sort(bySort);
const players = () => setting('checkout.players').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
const playerSlug = (name) => slugify(name);
/** Appareils qui ont un guide dans la page Installation (Manager → Contenu → Textes). */
const installSlugs = () => setting('install.devices').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
const installDevices = () => { const sl = installSlugs(); return sl.length ? sl.map((k) => activeDevices().find((d) => d.slug === k)).filter(Boolean) : activeDevices(); };
const hasInstallGuide = (d) => installDevices().some((x) => x.id === d.id);
function whatsappBox() {
  const wa = waNumber();
  return h`<div class="wa-box">${icon('chat')}<div><strong>Votre appareil n’apparaît pas dans nos guides ?</strong><p>Contactez-nous directement sur WhatsApp et nous vous aiderons pour l’installation.</p></div>
    ${wa ? h`<a class="btn btn-wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${icon('chat')}Écrire sur WhatsApp</a>` : h`<span class="btn btn-ghost is-disabled" aria-disabled="true">${icon('chat')}WhatsApp : numéro à venir</span>`}</div>`;
}
const offerDevices = (o) => (o.deviceIds || []).map((id) => findBy(S.devices, id)).filter(Boolean).sort(bySort);

function sectionHead(title, sub) {
  return h`<header class="section-head"><h2 class="display">${title}</h2>${sub ? h`<p>${sub}</p>` : ''}</header>`;
}
function pageSectionHead(title, sub) {
  return h`<header class="section-head"><h1 class="display">${title}</h1>${sub ? h`<p>${sub}</p>` : ''}</header>`;
}
function deviceIcons(list) {
  if (!list.length) return '';
  return h`<ul class="offer-devices" aria-label="Appareils compatibles">${list.map((d) => h`<li>${icon(d.icon)}<span>${d.name}</span></li>`)}</ul>`;
}
function offerCard(o) {
  return h`<article class="offer-card${o.featured ? ' is-featured' : ''}">
  ${o.badge || o.featured ? h`<div class="offer-badge">${o.featured ? icon('crown') : ''}${o.badge || 'Recommandée'}</div>` : ''}
  <div class="offer-top"><h3 class="offer-name">${o.name}</h3><p class="offer-duration">${icon('clock')}${o.durationLabel}</p></div>
  <div class="offer-price"><span class="amount">${money(o.priceCents)}</span></div>
  ${o.description ? h`<p class="offer-desc">${o.description}</p>` : ''}
  ${(o.advantages || []).length ? h`<ul class="offer-adv">${o.advantages.map((a) => h`<li>${icon('check')}<span>${a}</span></li>`)}</ul>` : ''}
  ${deviceIcons(offerDevices(o))}
  <a class="btn btn-primary btn-block" ${L(`commander:${o.slug}`)}>CHOISIR CETTE OFFRE ${icon('arrowRight')}</a>
  <details class="offer-more-box"><summary class="offer-more">Voir le détail${icon('chevronDown')}</summary>
    <ul class="offer-more-list"><li>${icon('shield')}<span>Accès affiché uniquement dans votre espace client</span></li><li>${icon('book')}<span>Guide d’installation inclus</span></li></ul>
  </details>
</article>`;
}
function offersGrid(list) {
  if (!list.length) return h`<div class="empty-card">${icon('crown')}<h3>Nos offres arrivent très bientôt</h3><p>Revenez dans quelques instants ou contactez-nous pour être informé.</p><a class="btn btn-ghost" ${L('contact')}>Nous contacter</a></div>`;
  return h`<div class="offers-grid">${list.map(offerCard)}</div>`;
}
/* Accueil : offres en cartes horizontales (même données que offerCard) */
const OROW_ADV = ['Compatible tous appareils', 'Assistance à l’installation', 'Activation après validation du paiement'];
function offerRow(o, i, all) {
  const devs = offerDevices(o).slice(0, 3);
  const auto = !all.some((x) => x.badge || x.featured) && all.length === 3 ? ['', 'Populaire', 'Meilleur prix'][i] : '';
  const badge = o.badge || (o.featured ? 'Recommandée' : '') || auto;
  const featured = o.featured || (!o.badge && i === 1 && !!auto);
  const advs = (o.advantages || []).length ? o.advantages : OROW_ADV;
  const title = /^\s*\d/.test(String(o.name || '')) ? `Abonnement ${o.name}` : o.name;
  return h`<article class="orow${featured ? ' is-featured' : ''}">
  ${badge ? h`<div class="orow-badge${featured ? '' : ' alt'}">${icon(featured ? 'bolt' : 'check')}${badge}</div>` : ''}
  <div class="orow-main">
    <h3 class="orow-name">${title}</h3>
    <p class="orow-dur">${icon('clock')}${o.durationLabel}</p>
    <ul class="orow-adv">${advs.map((a) => h`<li>${icon('check')}<span>${a}</span></li>`)}</ul>
  </div>
  <div class="orow-buy">
    <span class="orow-price">${money(o.priceCents)}</span>
    <a class="orow-cta" ${L(`commander:${o.slug}`)}>CHOISIR CETTE OFFRE ${icon('arrowRight')}</a>
  </div>
  <ul class="orow-devs">${devs.map((d) => h`<li>${icon(d.icon)}${String(d.name).replace(/^Téléphones\s+/i, '')}</li>`)}</ul>
  <details class="orow-more"><summary>Voir le détail${icon('chevronDown')}</summary>
    <ul class="orow-more-list"><li>${icon('shield')}<span>Accès affiché uniquement dans votre espace client</span></li><li>${icon('book')}<span>Guide d’installation inclus</span></li></ul>
  </details>
</article>`;
}
function offersRows(list) {
  if (!list.length) return offersGrid(list);
  return h`<div class="orows">${list.map((o, i) => offerRow(o, i, list))}</div>`;
}
function devicesGrid(list, rich) {
  const counts = {}; publishedGuides().forEach((g) => { if (g.deviceId) counts[g.deviceId] = (counts[g.deviceId] || 0) + 1; });
  return h`<div class="devices-grid${rich ? ' is-rich' : ''}">${list.map((d) => h`
    <a class="device-card" ${L(`appareil:${d.slug}`)}>
      <span class="device-icon">${icon(d.icon)}</span>
      <span class="device-body"><span class="device-name">${d.name}</span>
      ${d.description ? h`<span class="device-desc">${d.description}</span>` : ''}
      <span class="device-link">${counts[d.id] ? `${counts[d.id]} procédure${counts[d.id] > 1 ? 's' : ''}` : 'Guide d’installation'} ${icon('arrowRight')}</span></span>
      ${rich ? h`<span class="device-go" aria-hidden="true">${icon('chevronRight')}</span>` : ''}
    </a>`)}</div>`;
}
const COMPAT_GROUPS = [
  ['mobile', 'Sur votre mobile', 'phone'],
  ['tv', 'Sur votre télévision', 'tv'],
  ['box', 'Avec un boîtier ou un lecteur', 'box'],
  ['pc', 'Sur ordinateur', 'laptop'],
];
/** Appareils compatibles regroupés par usage (liste gérée dans Manager → Contenu → Appareils). */
function compatSection(list) {
  if (!list.length) return '';
  const groups = COMPAT_GROUPS.map(([k, label, ic]) => [label, ic, list.filter((d) => (d.category || 'tv') === k)]).filter((g) => g[2].length);
  return h`<div class="compat">
  <div class="compat-groups">${groups.map(([label, ic, items]) => h`
    <div class="compat-group">
      <h3 class="compat-title">${icon(ic)}${label}</h3>
      <ul class="compat-list">${items.map((d) => h`<li class="compat-item"><span class="compat-icon">${icon(d.icon)}</span><span class="compat-text"><strong>${d.name}</strong>${d.description ? h`<small>${d.description}</small>` : ''}</span>${icon('check', 'compat-ok')}</li>`)}</ul>
    </div>`)}</div>
  <div class="compat-foot">${icon('help')}<p>Votre appareil n’est pas dans la liste ? <a ${L('contact')}>Contactez-nous</a> avant de commander, nous vous dirons s’il est compatible.</p></div>
</div>`;
}
function faqLinks(text) {
  const t = String(text || ''); const out = [];
  if (/Compatible avec vos écrans/i.test(t)) out.push(h`<a href="/#appareils" data-go="home" data-anchor="appareils">Voir les appareils compatibles</a>`);
  if (/rubrique Installation/i.test(t)) out.push(h`<a href="/installation" data-go="installation">Ouvrir la rubrique Installation</a>`);
  if (/Snapchat/i.test(t) && snapUser()) out.push(h`<a href="${'https://www.snapchat.com/add/' + encodeURIComponent(snapUser())}" target="_blank" rel="noopener">Nous écrire sur Snapchat</a>`);
  return out.length ? h`<p class="faq-links">${out}</p>` : '';
}
function faqIcon(q) {
  const t = String(q || '').toLowerCase();
  if (/paiement|payer|moyen|carte|prix|tarif/.test(t)) return 'card';
  if (/appareil|compatible|utiliser/.test(t)) return 'devices';
  if (/pas à installer|n’arrive pas|ne fonctionne pas|probl|erreur|marche pas/.test(t)) return 'alert';
  if (/contenu|chaîne|film|série|catalogue/.test(t)) return 'playCircle';
  if (/install|aide/.test(t)) return 'settings';
  if (/temps|délai|activation|recev|combien/.test(t)) return 'clock';
  return 'help';
}
function faqList(list, rich) {
  return h`<div class="faq-list${rich ? ' is-rich' : ''}">${list.map((f) => h`<details class="faq-item"><summary>${rich ? h`<span class="faq-ico">${icon(faqIcon(f.question))}</span>` : ''}<span class="faq-q">${f.question}</span><span class="faq-chev">${icon('chevronDown')}</span></summary><div class="faq-answer">${nl2br(f.answer)}${faqLinks(f.answer)}</div></details>`)}</div>`;
}
function tvScene() {
  const tiles = (n, c) => raw(Array.from({ length: n }, (_, i) => `<span class="tile ${c} t${i % 6}"></span>`).join(''));
  return h`<div class="hero-scene" aria-hidden="true">
  <div class="scene-glow"></div>
  <div class="tv"><div class="tv-frame"><div class="tv-screen">
    <div class="ui-top"><span class="ui-logo">${icon('play')}</span><span class="ui-nav"><i></i><i></i><i></i><i></i></span><span class="ui-avatar"></span></div>
    <div class="ui-feature"><div class="ui-feature-text"><i class="l1"></i><i class="l2"></i><span class="ui-play">${icon('play')}</span></div><div class="ui-progress"><i></i></div></div>
    <div class="ui-row">${tiles(6, 'wide')}</div><div class="ui-row">${tiles(7, 'poster')}</div>
  </div></div><div class="tv-stand"><i></i></div></div>
  <img class="hero-mascots" src="${LOGO_LG}" alt="" width="560" height="560">
  <div class="float-chip chip-a">${icon('tv')}Smart TV</div>
  <div class="float-chip chip-b">${icon('stick')}Fire Stick</div>
  <div class="float-chip chip-c">${icon('phone')}iPhone · Android</div>
</div>`;
}

/* « Comment ça marche » : trois cartes sous le haut de l'accueil */
/* illustration d'une carte : image envoyée dans le Manager, sinon maquette par défaut */
function hiwArt(n, fallback) {
  const src = String(setting(`how.image${n}`) || '').trim();
  return src ? h`<div class="hiw-art has-img"><img class="hiw-img" src="${blob(src)}" alt="" loading="lazy"></div>` : h`<div class="hiw-art" aria-hidden="true">${fallback}</div>`;
}
function howItWorks() {
  const offers = activeOffers().slice(0, 3);
  const rows = offers.length ? offers.map((o) => String(o.durationLabel || o.name).toUpperCase()) : ['1 MOIS', '6 MOIS', '12 MOIS'];
  const tiles = raw(Array.from({ length: 12 }, (_, i) => `<span class="sw sw${(i * 5 + 1) % 6}"></span>`).join(''));
  return h`<section class="hiw"><div class="wrap">
  <header class="section-head"><h2 class="display">COMMENT ÇA MARCHE</h2><p>Trois étapes simples, de la commande à votre écran.</p></header>
  <ol class="hiw-grid">
    <li class="hiw-card"><div class="hiw-top"><span class="hiw-num">1</span><h3>CHOISISSEZ <em>VOTRE OFFRE</em></h3></div>
      <p>Créez votre compte et sélectionnez la durée qui vous convient.</p>
      ${hiwArt(1, h`<div class="hiw-phone"><b>Fire<i>TV</i></b>${rows.map((r) => h`<span class="hiw-row"><em>${r}</em>${icon('bag')}</span>`)}</div>`)}</li>
    <li class="hiw-card"><div class="hiw-top"><span class="hiw-num">2</span><h3>COMMANDEZ ET PAYEZ SUR <em class="green">WHATSAPP</em></h3></div>
      <p>Envoyez votre commande sur notre WhatsApp, effectuez le paiement, et c’est tout !</p>
      ${hiwArt(2, h`<span class="hiw-chat">${icon('chat')}</span><div class="hiw-phone hiw-phone-chat"><b>Fire<i>TV</i></b><span class="hiw-bubble">Bonjour, je souhaite commander ${(rows[0] || '1 MOIS').toLowerCase()} svp.</span><span class="hiw-send">${icon('arrowRight')}</span></div>`)}</li>
    <li class="hiw-card"><div class="hiw-top"><span class="hiw-num">3</span><h3>RECEVEZ VOS ACCÈS ET <em>INSTALLEZ</em></h3></div>
      <p>Après paiement, vous recevez vos accès et profitez immédiatement de tous vos contenus.</p>
      ${hiwArt(3, h`<div class="hiw-wall">${tiles}</div>`)}</li>
  </ol></div></section>`;
}

/* Haut de page d'accueil : scène (écrans, mascottes) + plaque « appareils » */
function heroStage() {
  const wall = raw(Array.from({ length: 36 }, (_, i) => `<span class="sw sw${i % 6}"></span>`).join(''));
  const poster = (n) => raw(Array.from({ length: n }, (_, i) => `<span class="sw sw${(i * 5 + 1) % 6}"></span>`).join(''));
  const plate = [['tv', 'Smart TV'], ['stick', 'Fire Stick'], ['android', 'Android'], ['phone', 'iPhone'], ['tablet', 'iPad'], ['laptop', 'Ordinateur']];
  return h`<div class="hero-stage" aria-hidden="true">
    <div class="stage-wall">${wall}</div>
    <div class="stage-glow"></div>
    <div class="stage-tablet tl"><div class="stage-tablet-screen">${poster(8)}</div><span class="stage-pill">${icon('playCircle')}SÉRIES</span></div>
    <div class="stage-tablet tr"><div class="stage-tablet-screen">${poster(6)}</div><span class="stage-pill">${icon('playCircle')}FILMS</span></div>
    <img class="stage-mascots" src="${LOGO_LG}" alt="" width="560" height="560">
  </div>
  <div class="wrap hv2-plate-wrap"><div class="hv2-plate">
    <ul class="hv2-devices" aria-label="Appareils compatibles">${plate.map(([ic, l]) => h`<li title="${l}">${icon(ic)}</li>`)}</ul>
    <p class="hv2-plate-label">${setting('hero.eyebrow')}</p>
  </div></div>`;
}

/* ---------- Structure ---------- */
function shopHeader() {
  const c = customer(); const r = S.route[0];
  const nav = [['offres', 'Offres'], ['installation', 'Installation'], ['comparatif', 'Comparatif'], ['aide', 'Aide'], ['contact', 'Contact']];
  const navMore = PG_ON ? [['programme-tv', 'Programme TV'], ['actualites', 'Actualités']] : [];
  return h`<header class="site-header${r === 'home' ? ' is-home' : ''}"><div class="wrap header-inner">
    <a class="brand" ${L('home')} aria-label="FireTV — accueil">${brandImg('brand-logo', 124, 40)}</a>
    <nav class="main-nav" aria-label="Navigation principale">${nav.map(([k, l]) => h`<a ${L(k)}${r === k ? raw(' aria-current="page"') : ''}>${l}</a>`)}${navMore.map(([k, l]) => h`<a class="nav-more" ${L(k)}${r === k ? raw(' aria-current="page"') : ''}>${l}</a>`)}</nav>
    <div class="header-actions">
      ${c ? h`<a class="btn btn-ghost btn-sm hdr-user" ${L('compte')}>${icon('user')}<span>${c.firstName}</span></a>`
        : h`<a class="btn btn-ghost btn-sm hide-sm" ${L('connexion')}>Se connecter</a><a class="btn btn-primary btn-sm" ${L('offres')}>Voir les offres</a>`}
      <details class="mobile-menu"><summary aria-label="Menu">${icon('menu')}</summary><div class="mobile-menu-panel">
        ${[...nav, ...navMore].map(([k, l]) => h`<a ${L(k)}>${l}${icon('chevronRight')}</a>`)}
        ${c ? h`<a ${L('compte')}>Mon compte${icon('chevronRight')}</a><button type="button" data-act="logout">Déconnexion${icon('logout')}</button>`
          : h`<a ${L('connexion')}>Se connecter${icon('chevronRight')}</a><a ${L('inscription')}>Créer un compte${icon('chevronRight')}</a>`}
      </div></details>
    </div>
  </div></header>`;
}
function shopFooter() {
  const tg = String(setting('footer.tagline') || '').trim(); const tgm = tg.match(/^(.*?)(\S+)$/);
  const row = (inner, attrs) => h`<a ${attrs}>${inner}${icon('chevronRight')}</a>`;
  return h`<footer class="site-footer"><div class="footer-glow" aria-hidden="true"></div>
  <div class="wrap footer-grid">
    <div class="footer-brand">${brandImg('footer-logo', 150, 48)}<p class="footer-tagline">${tgm ? h`${tgm[1]}<span class="accent">${tgm[2]}</span>` : tg}</p><i class="footer-rule" aria-hidden="true"></i></div>
    <nav class="fcard fc-shop"><h3><span class="fc-ico">${icon('bag')}</span>Boutique<i></i></h3>
      <a ${L('offres')}>Nos offres${icon('chevronRight')}</a><a href="/#appareils" data-go="home" data-anchor="appareils">Appareils compatibles${icon('chevronRight')}</a><a ${L('installation')}>Installation${icon('chevronRight')}</a></nav>
    <nav class="fcard fc-help"><h3><span class="fc-ico">${icon('help')}</span>Aide<i></i></h3>
      <a ${L('aide')}>Questions fréquentes${icon('chevronRight')}</a><a ${L('compte')}>Mon compte${icon('chevronRight')}</a></nav>
    <nav class="fcard fc-contact"><h3><span class="fc-ico">${icon('mail')}</span>Contact<i></i></h3>
      ${snapUser() ? h`<a href="https://www.snapchat.com/add/${encodeURIComponent(snapUser())}" target="_blank" rel="noopener">${icon('camera')}<span>Snapchat</span>${icon('chevronRight')}</a>` : ''}
      ${setting('contact.whatsapp') ? h`<a href="https://wa.me/${setting('contact.whatsapp').replace(/[^0-9]/g, '')}" target="_blank" rel="noopener">${icon('chat')}<span>WhatsApp</span>${icon('chevronRight')}</a>` : ''}
    </nav>
  </div>
  <div class="wrap footer-bottom"><span>© ${new Date().getFullYear()} FireTV. Tous droits réservés.</span><nav><a ${L('conditions')}>Conditions</a><a ${L('confidentialite')}>Politique de confidentialité</a><a ${L('mentions-legales')}>Mentions légales</a></nav></div>
</footer>`;
}
function socialLinks() {
  const snap = snapUser(); const wa = waNumber();
  const url = (k) => { const v = setting(k).trim(); return /^https:\/\//i.test(v) ? v : ''; };
  const items = [
    ['snapchat', 'Snapchat', 'camera', snap ? `https://www.snapchat.com/add/${encodeURIComponent(snap)}` : '', true],
    ['whatsapp', 'WhatsApp', 'chat', wa ? `https://wa.me/${wa}` : '', true],
    ['instagram', 'Instagram', 'instagram', url('social.instagram'), false],
    ['tiktok', 'TikTok', 'tiktok', url('social.tiktok'), false],
    ['facebook', 'Facebook', 'facebook', url('social.facebook'), false],
  ].filter((x) => x[3] || x[4]);
  return h`<div class="socials">${items.map(([k, l, ic, href]) => (href
    ? h`<a class="social" href="${href}" target="_blank" rel="noopener" aria-label="${l}">${icon(ic)}<span>${l}</span></a>`
    : h`<span class="social is-missing" title="Coordonnée à venir">${icon(ic)}<span>${l}</span><small>à venir</small></span>`))}</div>`;
}
function footerContact() {
  const c = customer(); const onContact = S.route[0] === 'contact';
  return h`<div class="wrap footer-contact" id="footer-contact">
    <div class="footer-contact-intro"><h2 class="footer-contact-title">CONTACTEZ-NOUS</h2><p>${setting('contact.intro')}</p>${socialLinks()}</div>
    ${onContact ? '' : h`<div class="footer-form">${footerSent
      ? h`<div class="success-state">${icon('check')}<h3>Message envoyé</h3><p>Merci ! Notre équipe vous répondra dans les meilleurs délais.</p><button class="btn btn-ghost btn-sm" type="button" data-act="contact-again">Écrire un autre message</button></div>`
      : h`<form class="form" data-form="contact" data-where="footer">
        <div class="form-row"><label>Nom<input id="ft-name" name="name" required maxlength="120" autocomplete="name" value="${c ? `${c.firstName} ${c.lastName}` : ''}"></label>
        <label>Email<input id="ft-email" type="email" name="email" required maxlength="160" autocomplete="email" value="${c ? c.email : ''}"></label></div>
        <label>Message<textarea id="ft-body" name="body" required rows="3" maxlength="4000"></textarea></label>
        <button class="btn btn-primary btn-block" type="submit">ENVOYER ${icon('arrowRight')}</button>
      </form>`}</div>`}
  </div>`;
}
function tabbar() {
  const c = customer(); const r = S.route[0];
  const items = [['home', 'Accueil', 'home'], ['offres', 'Offres', 'crown'], ['contenu', 'Contenu', 'playCircle'], ['installation', 'Installer', 'book'], ['comparatif', 'Comparer', 'compare'], [c ? 'compte' : 'connexion', 'Compte', 'user']];
  const acc = ['compte', 'abonnements', 'commandes', 'commande', 'profil', 'connexion', 'inscription'];
  return h`<nav class="tabbar" aria-label="Navigation mobile">${items.map(([k, l, ic]) => h`<a ${L(k)}${r === k || (k !== 'home' && acc.includes(r) && acc.includes(k)) ? raw(' aria-current="page"') : ''}>${icon(ic)}<span>${l}</span></a>`)}</nav>`;
}

/* ---------- Pages publiques ---------- */
function pHome() {
  const title = setting('hero.title').trim(); const words = title.split(/\s+/); const last = words.length > 1 ? words.pop() : ''; const allWords = title ? title.split(/\s+/) : [];
  const heroImage = String(setting('hero.image') || '').trim();
  const heroTitle = h`<h1 class="hv2-title">${allWords.length <= 3 ? raw(allWords.map((w, i) => `<span class="ht-line${i === allWords.length - 1 && allWords.length > 1 ? ' accent' : ''}">${esc(w)}</span>`).join('')) : h`${words.join(' ')} ${last ? h`<span class="ht-line accent">${last}</span>` : ''}`}</h1>`;
  const heroCta = h`<a class="btn btn-primary btn-lg hv2-cta" ${L('offres')}>VOIR NOS OFFRES ${icon('arrowRight')}</a>`;
  const devices = activeDevices(); const faqs = S.faq.filter((f) => f.published !== false).sort(bySort);
  const banners = S.banners.filter((b) => b.active !== false).sort(bySort);
  const c = customer();
  return h`
${heroImage ? h`<section class="hero-v2 has-img"><div class="hv2-frame">
  <img class="hv2-img" src="${blob(heroImage)}" alt="" fetchpriority="high">
  <div class="hv2-over">${heroTitle}${heroCta}</div>
</div></section>` : h`<section class="hero-v2"><div class="hero-bg" aria-hidden="true"><div class="grid-floor"></div></div>
  ${heroStage()}
  <div class="wrap hv2-copy">${heroTitle}${heroCta}</div>
</section>`}
${howItWorks()}
${banners.length ? h`<section class="banners wrap">${banners.map((b) => h`<a class="banner" ${b.ctaLink && b.ctaLink.startsWith('https://') ? raw(`href="${esc(b.ctaLink)}" target="_blank" rel="noopener"`) : L(b.ctaLink || 'offres')}>
  ${b.image ? h`<img src="${blob(b.image)}" alt="">` : ''}<div class="banner-text"><strong>${b.title}</strong>${b.subtitle ? h`<span>${b.subtitle}</span>` : ''}</div>${b.ctaLabel ? h`<span class="btn btn-primary btn-sm">${b.ctaLabel}</span>` : ''}</a>`)}</section>` : ''}
<section class="section" id="offres"><div class="wrap">${sectionHead(setting('offers.title'), setting('offers.subtitle'))}${offersRows(activeOffers())}</div></section>
<section class="section section-alt" id="appareils"><div class="wrap">${sectionHead(setting('devices.title'), setting('devices.subtitle'))}${compatSection(devices)}</div></section>
<section class="section section-alt"><div class="wrap install-teaser">
  <div><h2 class="display">${setting('install.title')}</h2><p>${setting('install.subtitle')}</p><a class="btn btn-primary" ${L('installation')}>OUVRIR LES GUIDES ${icon('arrowRight')}</a></div>
  <div class="install-chips">${installDevices().slice(0, 3).map((d) => h`<a ${L(`appareil:${d.slug}`)}>${icon(d.icon)}<span>${d.name}</span></a>`)}</div>
</div></section>
${faqs.length ? h`<section class="section"><div class="wrap narrow">${sectionHead('QUESTIONS FRÉQUENTES')}${faqList(faqs.slice(0, 6), true)}</div></section>` : ''}`;
}
const pageHero = (inner) => h`<section class="page-hero"><div class="wrap">${inner}</div></section>`;
const back = (route, label) => h`<a class="back" ${L(route)}>${icon('arrowLeft')}${label}</a>`;


/* Page « Comparatif » : Smarters Player Lite / iRON TV MAX (textes volontairement prudents : aucune fonction iRON non confirmée) */
const CMP = {
  smarters: {
    tag: 'Je configure mon accès directement dans l’application.',
    intro: 'Une solution plus classique et plus complète pour celles et ceux qui veulent gérer eux-mêmes leur accès.',
    pros: ['Connexion directe avec les identifiants fournis', 'Interface organisée : Live TV, films et séries', 'Gestion de playlists compatibles', 'Favoris et recherche', 'Guide TV / EPG lorsqu’il est fourni par la source', 'Contrôle parental', 'Plusieurs playlists sur certaines versions', 'Options de lecture selon la plateforme', 'Compatible avec plusieurs types d’appareils'],
    know: ['La première configuration demande généralement un peu plus de saisie', 'Identifiant, mot de passe et/ou URL doivent être saisis correctement', 'Une erreur dans une seule information peut empêcher la connexion'],
  },
  iron: {
    tag: 'J’active mon application avec le code qui m’a été fourni.',
    intro: 'Une approche différente : le client installe l’application puis l’active avec le code ou l’identifiant communiqué.',
    pros: ['Configuration généralement plus simple', 'Moins de champs techniques à renseigner', 'Logique d’activation facile à suivre', 'Rapide et simple à mettre en place', 'Pratique sur une télévision ou un appareil dédié au visionnage', 'Expérience plus guidée lors de l’activation'],
    know: ['Le fonctionnement repose sur le système d’activation prévu par l’application', 'Vous manipulez moins les paramètres de connexion vous-même', 'Certaines fonctions peuvent différer de Smarters selon la version et l’appareil'],
  },
};
const CMP_ROWS = [
  ['Configuration', 'Identifiants et paramètres saisis dans l’application', 'Activation par code / identifiant selon la procédure'],
  ['Premier lancement', 'Demande un peu plus de saisie', 'Généralement plus simple'],
  ['Gestion de la connexion', 'Directe, dans l’application', 'Plus guidée, par l’activation'],
  ['Live / Films / Séries', 'Oui, selon la source', 'Oui, selon la source'],
  ['Guide TV / EPG', 'Selon la source et la configuration', 'Selon la source et l’application'],
  ['Contrôle parental', 'Disponible', 'Selon la version et l’appareil'],
  ['Favoris / recherche', 'Disponibles', 'Selon la version et l’appareil'],
  ['Public conseillé', 'Qui veut davantage de contrôle', 'Qui privilégie la simplicité'],
];
function cmpCard(k, name, ic) {
  const d = CMP[k];
  return h`<article class="step-card cmp-card cmp-${k}"><header class="cmp-head"><span class="sh-ico">${icon(ic)}</span><h2>${name}</h2></header>
    <p class="cmp-tag">« ${d.tag} »</p><p class="cmp-intro">${d.intro}</p>
    <h3 class="cmp-sub ok">${icon('check')}Points forts</h3><ul class="cmp-list">${d.pros.map((x) => h`<li>${x}</li>`)}</ul>
    <h3 class="cmp-sub know">${icon('help')}À savoir</h3><ul class="cmp-list know">${d.know.map((x) => h`<li>${x}</li>`)}</ul></article>`;
}
function pCompare() {
  return h`${pageHero(h`<p class="eyebrow">${icon('compare')}Comparatif</p><h1 class="display">SMARTERS PLAYER LITE <span class="cmp-vs">ou</span> iRON TV MAX ?</h1><p class="lead">Deux applications, deux façons de se connecter. Voici l’essentiel pour choisir simplement.</p>`)}
<section class="section pt0"><div class="wrap narrow step-flow">
  <div class="cmp-note">${icon('help')}<p><strong>Ce sont des lecteurs.</strong> Smarters Player Lite et iRON TV MAX affichent le contenu d’une source compatible, fournie séparément. Le contenu disponible ne dépend pas de l’application, mais de la source.</p></div>
  <section class="step-card"><h2 class="step-head"><span class="sh-ico">${icon('link')}</span><span>La différence de connexion</span></h2>
    <div class="cmp-duo"><div class="cmp-box"><b>SMARTERS</b><p>« ${CMP.smarters.tag} »</p><small>Nom de playlist ou de profil, identifiant, mot de passe, URL.</small></div>
    <div class="cmp-box is-iron"><b>iRON</b><p>« ${CMP.iron.tag} »</p><small>Code ou identifiant communiqué, selon notre procédure.</small></div></div></section>
  ${cmpCard('smarters', 'Smarters Player Lite', 'playCircle')}
  ${cmpCard('iron', 'iRON TV MAX', 'crown')}
  <section class="step-card"><h2 class="step-head"><span class="sh-ico">${icon('filter')}</span><span>Simplicité</span></h2>
    <div class="cmp-duo"><div class="cmp-box"><b>SMARTERS</b><p>Plus de réglages et de saisie au départ, mais davantage de contrôle direct sur la configuration.</p></div>
    <div class="cmp-box is-iron"><b>iRON</b><p>Activation généralement plus rapide et plus simple pour le client.</p></div></div></section>
  <section class="step-card"><h2 class="step-head"><span class="sh-ico">${icon('compare')}</span><span>Tableau comparatif</span></h2>
    <div class="cmp-table" role="table" aria-label="Comparatif Smarters Player Lite et iRON TV MAX">
      <div class="cmp-row cmp-th" role="row"><span role="columnheader">Critère</span><span role="columnheader">Smarters Player Lite</span><span role="columnheader">iRON TV MAX</span></div>
      ${CMP_ROWS.map(([c, a, b]) => h`<div class="cmp-row" role="row"><b class="cmp-crit" role="rowheader">${c}</b><span class="cmp-cell" role="cell"><small>Smarters</small>${a}</span><span class="cmp-cell is-iron" role="cell"><small>iRON</small>${b}</span></div>`)}
    </div></section>
  <section class="step-card"><h2 class="step-head"><span class="sh-ico">${icon('user')}</span><span>Quelle application choisir ?</span></h2>
    <div class="cmp-pick"><div class="cmp-box"><b>Choisissez Smarters Player Lite si…</b><ul class="cmp-list"><li>vous connaissez déjà les lecteurs IPTV / OTT</li><li>vous êtes à l’aise avec la saisie d’identifiants</li><li>vous souhaitez gérer directement votre configuration</li><li>vous appréciez une application proposant plusieurs fonctions de gestion et de navigation</li></ul></div>
    <div class="cmp-box is-iron"><b>Choisissez iRON TV MAX si…</b><ul class="cmp-list"><li>vous recherchez avant tout la simplicité</li><li>vous voulez éviter de renseigner plusieurs paramètres</li><li>vous préférez une activation rapide avec le code fourni</li><li>vous voulez une installation et une configuration faciles à suivre</li></ul></div></div></section>
  <p class="cmp-foot">Le choix de l’application concerne l’interface, la configuration, les fonctionnalités du lecteur, la simplicité d’utilisation et la compatibilité avec votre appareil.</p>
  <div class="guide-end">${icon('book')}<div><strong>Votre choix est fait ?</strong><p>Suivez la procédure d’installation de votre appareil.</p></div><a class="btn btn-primary" ${L('installation')}>Installer</a></div>
</div></section>`;
}

/* Page « Contenu » : volontairement vide, à remplir plus tard */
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
/* Télévision internationale : cartes pays (images) filtrables par continent */
const TV_CONTINENTS = [['tous', 'Tous'], ['europe', 'Europe'], ['afrique', 'Afrique'], ['asie', 'Asie'], ['ameriques', 'Amériques']];
const TV_COUNTRIES = [
  ['algerie', 'Algérie', 'afrique'], ['tunisie', 'Tunisie', 'afrique'], ['maroc', 'Maroc', 'afrique'], ['belgique', 'Belgique', 'europe'], ['suisse', 'Suisse', 'europe'],
  ['royaume-uni', 'Royaume-Uni', 'europe'], ['espagne', 'Espagne', 'europe'], ['portugal', 'Portugal', 'europe'], ['italie', 'Italie', 'europe'], ['allemagne', 'Allemagne', 'europe'],
  ['turquie', 'Turquie', 'asie'], ['egypte', 'Égypte', 'afrique'], ['arabie-saoudite', 'Arabie saoudite', 'asie'], ['emirats', 'Émirats arabes unis', 'asie'], ['qatar', 'Qatar', 'asie'], ['liban', 'Liban', 'asie'],
  ['etats-unis', 'États-Unis', 'ameriques'], ['canada', 'Canada', 'ameriques'], ['bresil', 'Brésil', 'ameriques'], ['inde', 'Inde', 'asie'], ['pakistan', 'Pakistan', 'asie'], ['chine', 'Chine', 'asie'],
  ['japon', 'Japon', 'asie'], ['coree-du-sud', 'Corée du Sud', 'asie'], ['senegal', 'Sénégal', 'afrique'], ['cote-d-ivoire', 'Côte d’Ivoire', 'afrique'], ['cameroun', 'Cameroun', 'afrique'], ['nigeria', 'Nigeria', 'afrique'],
];
let tvFilter = 'tous';
function tvSection() {
  const count = (k) => (k === 'tous' ? TV_COUNTRIES.length : TV_COUNTRIES.filter(([, , c]) => c === k).length);
  return h`<div class="wrap ct-wrap ct-tv" id="television-internationale">
  <header class="ct-head ct-head2"><i class="ct-bar" aria-hidden="true"></i><h2 class="ct-title">TÉLÉVISION <span>INTERNATIONALE</span></h2><p>Exemples de chaînes par pays</p></header>
  <div class="ct-filter" role="group" aria-label="Filtrer par continent">${TV_CONTINENTS.map(([k, l]) => h`<button type="button" class="ct-chip${tvFilter === k ? ' on' : ''}" data-tvf="${k}" aria-pressed="${tvFilter === k ? 'true' : 'false'}">${l}<small>${count(k)}</small></button>`)}</div>
  <div class="ct-tvlist">${TV_COUNTRIES.map(([k, label, cont]) => h`<button type="button" class="ct-tvcard" data-c="${cont}" data-ctl="tv-${k}"${tvFilter === 'tous' || cont === tvFilter ? '' : raw(' hidden')} aria-label="${label} : voir les chaînes"><img src="${'/img/contenu/tv/' + k + '.webp'}" alt="${label}" loading="lazy"></button>`)}</div>
</div>`;
}
const CT_HOT = {
  1: [941, 1672, [['univ1', 312, 558], ['univ2', 580, 826], ['univ3', 850, 1096], ['univ4', 1116, 1364], ['univ5', 1386, 1632]]],
  2: [941, 1400, [['plus1', 471, 751], ['plus2', 781, 1059], ['plus3', 1090, 1369]]],
};
function ctHotspots(i) {
  const c = CT_HOT[i]; if (!c) return '';
  return raw(c[2].map(([k, y0, y1]) => `<button type="button" class="ct-hot" data-ctl="${k}" aria-label="${esc(CT_LISTS[k][0])} : voir la liste" style="left:${(30 / c[0] * 100).toFixed(2)}%;top:${(y0 / c[1] * 100).toFixed(2)}%;width:${(882 / c[0] * 100).toFixed(2)}%;height:${((y1 - y0) / c[1] * 100).toFixed(2)}%"></button>`).join(''));
}
function ctOpenList(key) {
  const d = CT_LISTS[key]; if (!d) return;
  closeCtList();
  const items = String(setting(`ctlist.${key}`) || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const ov = document.createElement('div'); ov.id = 'ct-modal'; ov.className = 'shop ct-modal';
  ov.innerHTML = `<div class="ct-sheet" role="dialog" aria-modal="true" aria-label="${esc(d[0])}"><div class="ct-sheet-head"><div><h2>${esc(d[0])}</h2>${d[1] ? `<p>${esc(d[1])}</p>` : ''}</div><button type="button" class="ct-x" data-ctclose aria-label="Fermer">${icon('x')}</button></div>
    <ol class="ct-sheet-list">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="ct-sheet-note">Références présentées à titre d’exemple, sous réserve de leur présence dans le catalogue FireTV.</p>
    <button type="button" class="btn btn-ghost btn-block ct-back" data-ctclose>${icon('arrowLeft')}Retour aux catégories</button></div>`;
  document.body.appendChild(ov);
  const f = ov.querySelector('.ct-x'); if (f) f.focus({ preventScroll: true });
}
function closeCtList() { const o = document.getElementById('ct-modal'); if (o) o.remove(); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCtList(); });
function ctTitle(t, from) {
  const w = String(t || '').trim().split(/\s+/).filter(Boolean); if (!w.length) return '';
  const k = from === undefined ? w.length - 1 : Math.min(from, w.length - 1);
  return h`${w.slice(0, k).join(' ')}${k ? ' ' : ''}<span>${w.slice(k).join(' ')}</span>`;
}
function ctCard([k, , , ic, hue]) {
  const im = String(setting(`${k}.image`) || '').trim();
  return h`<a class="ct-ucard" style="--hue:${hue}" ${L('offres')}>
      <span class="ct-uart${im ? ' has-img' : ''}">${im ? h`<img src="${blob(im)}" alt="" loading="lazy">` : icon(ic)}</span>
      <span class="ct-utext"><strong>${setting(`${k}.title`)}</strong><small>${setting(`${k}.text`)}</small></span>
      <span class="ct-ugo" aria-hidden="true">${icon('chevronRight')}</span>
    </a>`;
}
function pContent() {
  const note = String(setting('content.note') || '').trim(); const m = note.match(/^(.*?[.!?])\s+(.*)$/s);
  const banner = String(setting('genres.banner') || '').trim();
  const gt = String(setting('genres.title') || '').trim().split(/\s+/).length;
  const head = (tag, title, sub, first) => h`<header class="ct-head${first ? '' : ' ct-head2'}"><i class="ct-bar" aria-hidden="true"></i><${raw(tag)} class="ct-title">${title}</${raw(tag)}><p>${sub}</p></header>`;
  const fallback = [
    () => h`<div class="wrap ct-wrap">${head('h1', ctTitle(setting('universe.title')), setting('universe.subtitle'), true)}<div class="ct-univ">${UNIVERS.map(ctCard)}</div></div>`,
    () => h`<div class="wrap ct-wrap">${head('h2', ctTitle(setting('plus.title')), setting('plus.subtitle'), false)}<div class="ct-univ">${PLUS.map(ctCard)}</div></div>`,
    () => h`<div class="wrap ct-wrap">${head('h2', ctTitle(setting('genres.title'), gt > 3 ? 2 : undefined), setting('genres.subtitle'), false)}
  <div class="ct-genres">
    <div class="ct-banner${banner ? ' has-img' : ''}">${banner ? h`<img src="${blob(banner)}" alt="" loading="lazy">` : h`<span aria-hidden="true">${icon('playCircle')}</span>`}</div>
    <ul class="ct-ggrid">${GENRES.map(([k, label, hue]) => { const im = String(setting(`genre.${k}.image`) || '').trim(); return h`
      <li><span class="ct-gart${im ? ' has-img' : ''}" style="--hue:${hue}">${im ? h`<img src="${blob(im)}" alt="" loading="lazy">` : icon('playCircle')}</span><span class="ct-glabel">${label}</span></li>`; })}</ul>
  </div>
</div>`,
  ];
  const parts = [];
  for (let i = 1; i <= CONTENT_SLOTS; i++) {
    if (i === 4) parts.push(tvSection());
    let im = String(setting(`page.img${i}`) || '').trim();
    if (i === 3 && /contenu\/page-3\.webp$/.test(im)) im = ''; /* « Genres » : grille de vignettes construite par le site */
    if (im) parts.push(h`<div class="ct-full"><img src="${blob(im)}" alt="" loading="${i === 1 ? 'eager' : 'lazy'}">${im === DEFAULT_SETTINGS[`page.img${i}`] ? ctHotspots(i) : ''}</div>`);
    else if (fallback[i - 1]) parts.push(fallback[i - 1]());
  }
  return h`<section class="ct-page">${parts}</section>`;
}

function pOffers() {
  return h`${pageHero(pageSectionHead(setting('offers.title'), setting('offers.subtitle')))}
<section class="section pt0"><div class="wrap">${offersRows(activeOffers())}</div></section>
<section class="section section-alt"><div class="wrap">${sectionHead(setting('devices.title'), setting('devices.subtitle'))}${compatSection(activeDevices())}</div></section>`;
}
function pOffer(slug) {
  const o = activeOffers().find((x) => x.slug === slug);
  if (!o) return pNotFound('Cette offre n’est pas disponible.');
  return h`${pageHero(back('offres', 'Toutes les offres'))}
<section class="section pt0"><div class="wrap offer-detail">
  <div class="offer-detail-main">
    ${o.badge ? h`<span class="pill">${o.badge}</span>` : ''}
    <h1 class="display">${o.name}</h1>
    <p class="offer-duration big">${icon('clock')}${o.durationLabel}</p>
    ${o.description ? h`<div class="prose">${nl2br(o.description)}</div>` : ''}
    ${(o.advantages || []).length ? h`<h2 class="h3">Avantages</h2><ul class="offer-adv">${o.advantages.map((a) => h`<li>${icon('check')}<span>${a}</span></li>`)}</ul>` : ''}
    ${offerDevices(o).length ? h`<h2 class="h3">Appareils compatibles</h2>${deviceIcons(offerDevices(o))}` : ''}
  </div>
  <aside class="buy-box">
    <p class="muted">Prix</p><p class="buy-price">${money(o.priceCents)}</p><p class="muted small">${o.durationLabel}</p>
    <a class="btn btn-primary btn-block btn-lg" ${L(`commander:${o.slug}`)}>CHOISIR CETTE OFFRE ${icon('arrowRight')}</a>
    <ul class="buy-points"><li>${icon('shield')}Accès affichés uniquement dans votre espace client</li><li>${icon('book')}Guides d’installation inclus</li></ul>
  </aside>
</div></section>`;
}
function pDevices() {
  return h`${pageHero(pageSectionHead(setting('devices.title'), setting('devices.subtitle')))}<section class="section pt0"><div class="wrap">${compatSection(activeDevices())}</div></section>`;
}
function pInstall() {
  return h`${pageHero(pageSectionHead(setting('install.title'), setting('install.subtitle')))}
<section class="section pt0"><div class="wrap"><p class="step-label">${icon('filter')}Choisissez votre appareil</p>${devicesGrid(installDevices(), true)}${whatsappBox()}</div></section>`;
}
/** Procédures d'installation publiées, regroupées par appareil (ajoutées dans Manager → Guides). */
function installProcedures() {
  const guides = publishedGuides().filter((g) => !g.depannage);
  const byDevice = installDevices().map((d) => [d, guides.filter((g) => g.deviceId === d.id)]).filter(([, gs]) => gs.length);
  const general = guides.filter((g) => !g.deviceId);
  if (general.length) byDevice.push([{ icon: 'playCircle', name: 'Pour tous les appareils' }, general]);
  return h`<section class="section section-alt" id="procedures"><div class="wrap">
  <header class="section-head"><h2 class="display">PROCÉDURES D’INSTALLATION</h2><p>Ouvrez la procédure de votre appareil et suivez les étapes dans l’ordre, captures d’écran à l’appui.</p></header>
  ${byDevice.length ? h`<div class="proc-groups">${byDevice.map(([d, gs]) => h`
    <div class="proc-group">
      <h3 class="proc-device">${icon(d.icon)}${d.name}</h3>
      <div class="guides-grid">${gs.map((g) => h`<a class="guide-card" ${L(`guide:${g.slug}`)}>
        ${g.cover ? h`<img src="${blob(g.cover)}" alt="">` : h`<span class="guide-card-icon">${icon(d.icon)}</span>`}
        <div><h3>${g.title}</h3><p>${(g.steps || []).length} étape${(g.steps || []).length > 1 ? 's' : ''}${g.intro ? ` · ${g.intro.slice(0, 110)}` : ''}</p><span class="device-link">Ouvrir la procédure ${icon('arrowRight')}</span></div></a>`)}</div>
    </div>`)}</div>`
  : h`<div class="empty-card">${icon('book')}<h3>Les procédures arrivent bientôt</h3><p>En attendant, notre équipe vous accompagne pas à pas.</p><a class="btn btn-ghost" ${L('contact')}>Nous contacter</a></div>`}
</div></section>`;
}
/** Parcours Installation : appareil → application (player) → procédure. */
function installRoute(o) {
  const d = findBy(S.devices, o.deviceId) || S.devices.find((x) => x.name === o.deviceName);
  if (!d) return 'installation';
  const p = o.player && players().find((x) => x === o.player && !/^peu importe/i.test(x));
  return p ? `appareil:${d.slug}:${playerSlug(p)}` : `appareil:${d.slug}`;
}
function stepsList(steps) {
  return h`<ol class="guide-steps">${steps.map((st, i) => h`<li class="guide-step"><div class="guide-step-num">${i + 1}</div><div class="guide-step-body"><h3>${st.title}</h3>${st.body ? h`<div class="prose">${nl2br(st.body)}</div>` : ''}${st.image ? h`<img src="${blob(st.image)}" alt="Étape ${i + 1} : ${st.title}" loading="lazy">` : ''}</div></li>`)}</ol>`;
}
function procedureBlock(g, n) {
  const steps = g.steps || [];
  const inner = h`${g.intro ? h`<div class="proc-intro">${nl2br(g.intro)}</div>` : ''}${steps.length ? stepsList(steps) : h`<p class="muted">Les étapes de cette procédure seront bientôt ajoutées.</p>`}`;
  if (g.alternative && /smarters/i.test(g.player || '')) { const sans = g.slug === 'smarters-android-sans-code'; return h`<details class="proc-alt proc-alert"><summary>${icon('alert')}<span><strong>${sans ? 'Un problème avec le téléchargement ?' : g.title}</strong></span>${icon('chevronDown')}</summary><div class="proc-alt-body">${sans ? h`<h3 class="h3 alert-title">${g.title}</h3>` : ''}${inner}</div></details>`; }
  if (g.alternative) return h`<details class="proc-alt"><summary>${icon('help')}<span><strong>Ça ne fonctionne pas ?</strong> ${g.title}</span>${icon('chevronDown')}</summary><div class="proc-alt-body">${inner}</div></details>`;
  return h`<section class="proc-block"><header><span class="proc-num">${n}</span><h2 class="h3">${g.title}</h2></header>${inner}</section>`;
}
function pDevice(slug, pSlug) {
  const d = activeDevices().find((x) => x.slug === slug);
  if (!d) return pNotFound('Appareil introuvable.');
  if (!hasInstallGuide(d)) {
    return h`${pageHero(h`${back('installation', 'Tous les guides')}<div class="device-hero"><span class="device-icon lg">${icon(d.icon)}</span><div><h1 class="display">${d.name}</h1>${d.description ? h`<p>${d.description}</p>` : ''}</div></div>`)}
<section class="section pt0"><div class="wrap narrow">${whatsappBox()}</div></section>`;
  }
  const all = publishedGuides();
  const own = all.filter((g) => g.deviceId === d.id);
  const list = players().filter((p) => !/^peu importe/i.test(p));
  const player = pSlug ? list.find((p) => playerSlug(p) === pSlug) : null;
  // Aucune procédure tant que l'application n'est pas choisie
  let install = []; let trouble = []; let general = []; let missingInstall = false;
  if (player) {
    install = own.filter((g) => g.player === player && !g.depannage).sort(bySort);
    // Dépannage propre à l'application s'il existe (ex. iRON TV Max), sinon celui de l'appareil
    const tp = own.filter((g) => g.depannage && g.player === player);
    trouble = (tp.length ? tp : own.filter((g) => g.depannage && !g.player)).sort(bySort);
    general = all.filter((g) => g.deviceId == null && g.player === player && !g.depannage && !(g.alternative && /^(iphone-ipad|android|fire-stick)$/.test(d.slug) && /iron/i.test(player)) && !own.some((o) => o.slug === `${g.slug}-${d.slug}`)).sort(bySort);
    missingInstall = ![...install, ...general].some((g) => !g.alternative);
  }
  let n = 0;
  const ordered = [...install, ...general];
  const cut = ordered.map((g) => g.alternative).lastIndexOf(true) + 1 || 1;
  const blocks = ordered.map((g) => procedureBlock(g, g.alternative ? n : ++n));
  const devAt = ordered.findIndex((g) => g.slug === 'smarters-fire-dev');
  if (devAt >= 0) blocks.splice(devAt + 1, 0, h`<p class="proc-return">Une fois ces étapes terminées, revenez à la première partie : l’installation de Downloader et de Smarters Player Lite.</p>`);
  if (install.length && trouble.length) blocks.splice(cut, 0, trouble.some((g) => g.player) ? troubleMenu(trouble) : troubleBlock(trouble));
  const wa = waNumber();
  const helpNote = (title, text) => h`<div class="notice">${icon('help')}<div><strong>${title}</strong><p>${text} ${wa ? h`<a href="https://wa.me/${wa}" target="_blank" rel="noopener">Nous écrire sur WhatsApp</a>` : h`<a ${L('contact')}>Nous contacter</a>`}</p></div></div>`;
  const sh = (ic, txt) => h`<h2 class="step-head"><span class="sh-ico">${icon(ic)}</span><span>${txt}</span></h2>`;
  return h`${pageHero(h`${back('installation', 'Tous les guides')}<div class="device-hero is-card"><span class="device-icon lg">${icon(d.icon)}</span><div><p class="step-label">Étape 1 · Appareil</p><h1 class="display">${d.name}</h1>${d.description ? h`<p>${d.description}</p>` : ''}</div></div>`)}
<section class="section pt0"><div class="wrap narrow step-flow">
  ${list.length ? h`<section class="step-card player-pick">${sh('playCircle', 'Étape 2 · Choisissez votre application')}
    <div class="player-chips">${list.map((p) => h`<a class="player-chip" ${L(`appareil:${d.slug}:${playerSlug(p)}`)}${p === player ? raw(' aria-current="true"') : ''}>${icon('playCircle')}<span>${p}</span>${icon('chevronRight')}</a>`)}</div>
    <p class="small muted">Vous ne savez pas laquelle choisir ? Notre équipe vous oriente vers la solution adaptée.</p></section>` : ''}
  <section class="step-card">${sh('book', `Étape 3 · Suivez la procédure${player ? ` — ${player}` : ''}`)}
  ${player ? h`<div class="proc-seq">${blocks}</div>` : h`<p class="proc-wait">${icon('book')}<span>Choisissez votre application ci-dessus : la procédure correspondante s’affichera ici.</span></p>`}
  ${player && missingInstall ? helpNote(`Installation de ${player} sur ${d.name}`, 'La procédure détaillée pour cet appareil n’est pas encore en ligne. Notre équipe vous accompagne pas à pas.') : ''}</section>
  ${blocks.length ? h`<div class="guide-end">${icon('help')}<div><strong>Un souci pendant l’installation ?</strong><p>Notre équipe peut vous accompagner.</p></div><a class="btn btn-ghost" ${L('contact')}>Contacter FireTV</a></div>` : ''}
</div></section>`;
}
/** Dépannage en plusieurs problèmes séparés, chacun dépliable indépendamment. */
function troubleMenu(list) {
  return h`<div class="trouble-menu"><p class="trouble-head">${icon('alert')}<strong>Le téléchargement est bloqué ?</strong> Choisissez votre problème :</p>
  ${list.map((g) => h`<details class="proc-alt proc-trouble"><summary>${icon('alert')}<span><strong>${g.title}</strong></span>${icon('chevronDown')}</summary>
    <div class="proc-alt-body">${g.intro ? h`<div class="proc-intro">${nl2br(g.intro)}</div>` : ''}${(g.steps || []).length ? stepsList(g.steps) : ''}</div></details>`)}</div>`;
}
/** Dépannage propre à l'appareil (ex. Fire TV Stick) : masqué tant qu'on ne clique pas. */
function troubleBlock(list) {
  return h`<details class="proc-alt proc-trouble"><summary>${icon('alert')}<span><strong>Le téléchargement est bloqué ?</strong> Autorisations et mode développeur</span>${icon('chevronDown')}</summary>
  <div class="proc-alt-body">${list.map((g) => h`<section class="trouble-part"><h3 class="h3">${g.title}</h3>${g.intro ? h`<div class="proc-intro">${nl2br(g.intro)}</div>` : ''}${(g.steps || []).length ? stepsList(g.steps) : ''}</section>`)}</div></details>`;
}
function pGuide(slug) {
  const g = publishedGuides().find((x) => x.slug === slug);
  if (!g) return pNotFound('Guide introuvable.');
  const d = findBy(S.devices, g.deviceId);
  const steps = g.steps || [];
  return h`<section class="page-hero"><div class="wrap narrow">
  ${back(d ? `appareil:${d.slug}` : 'installation', d ? `Guides ${d.name}` : 'Installation')}
  <p class="eyebrow">${icon(d ? d.icon : 'book')}${d ? d.name : 'Guide'}</p>
  <h1 class="display">${g.title}</h1>
  ${g.intro ? h`<div class="prose lead">${nl2br(g.intro)}</div>` : ''}
</div></section>
<section class="section pt0"><div class="wrap narrow">
  ${steps.length ? stepsList(steps) : h`<p class="muted">Les étapes de ce guide seront bientôt ajoutées.</p>`}
  <div class="guide-end">${icon('help')}<div><strong>Un souci pendant l’installation ?</strong><p>Notre équipe peut vous accompagner.</p></div><a class="btn btn-ghost" ${L('contact')}>Contacter FireTV</a></div>
</div></section>`;
}
function pHelp() {
  const faqs = S.faq.filter((f) => f.published !== false).sort(bySort);
  return h`<section class="page-hero"><div class="wrap narrow">${pageSectionHead('AIDE & QUESTIONS FRÉQUENTES', 'Les réponses aux questions les plus posées.')}</div></section>
<section class="section pt0"><div class="wrap narrow">
  ${faqs.length ? faqList(faqs) : h`<div class="empty-card">${icon('help')}<h3>Aucune question pour le moment</h3><p>Écrivez-nous, nous vous répondrons rapidement.</p></div>`}
  <div class="help-links">
    <a class="help-link" ${L('installation')}>${icon('book')}<span><strong>Guides d’installation</strong><small>Par appareil, étape par étape</small></span></a>
    <a class="help-link" href="/#appareils" data-go="home" data-anchor="appareils">${icon('layers')}<span><strong>Appareils compatibles</strong><small>Mobiles, télévisions, boîtiers</small></span></a>
    <a class="help-link" ${L('compte')}>${icon('user')}<span><strong>Mon compte</strong><small>Commandes, abonnements, accès</small></span></a>
  </div>
</div></section>`;
}
let contactSent = false; let footerSent = false;
const snapUser = () => setting('contact.snapchat').trim().replace(/^@/, '');
const waNumber = () => setting('contact.whatsapp').replace(/[^0-9]/g, '');
function contactChannel({ ic, title, value, href, missing, label }) {
  return h`<div class="channel${missing ? ' is-missing' : ''}">
    <span class="channel-icon">${icon(ic)}</span>
    <h3>${title}</h3>
    ${missing ? h`<p class="channel-value muted">Coordonnée à venir</p>` : h`<p class="channel-value">${value}</p>`}
    ${missing ? '' : h`<a class="btn btn-primary btn-block" href="${href}" target="_blank" rel="noopener">${label} ${icon('arrowRight')}</a>`}
  </div>`;
}
/* « https://www.tiktok.com/@moncompte » → « moncompte » (lien affiché seulement s'il est complet) */
function socialHandle(key) {
  const u = setting(key).trim();
  if (!/^https:\/\//i.test(u)) return '';
  const m = u.replace(/[?#].*$/, '').replace(/\/+$/, '').match(/\/@?([^/]+)$/);
  return m ? m[1] : '';
}
function pContact() {
  const c = customer();
  const snap = snapUser(); const wa = waNumber();
  return h`<section class="page-hero"><div class="wrap">${pageSectionHead('CONTACTEZ-NOUS', setting('contact.intro'))}</div></section>
<section class="section pt0"><div class="wrap">
  <div class="channels">
    ${contactChannel({ ic: 'camera', title: 'Snapchat', value: `@${snap}`, href: `https://www.snapchat.com/add/${encodeURIComponent(snap)}`, missing: !snap, label: 'Ouvrir Snapchat' })}
    ${contactChannel({ ic: 'chat', title: 'WhatsApp', value: setting('contact.whatsapp'), href: `https://wa.me/${wa}`, missing: !wa, label: 'Écrire sur WhatsApp' })}
    ${socialHandle('social.instagram') ? contactChannel({ ic: 'instagram', title: 'Instagram', value: `@${socialHandle('social.instagram')}`, href: setting('social.instagram'), label: 'Ouvrir Instagram' }) : ''}
    ${socialHandle('social.tiktok') ? contactChannel({ ic: 'tiktok', title: 'TikTok', value: `@${socialHandle('social.tiktok')}`, href: setting('social.tiktok'), label: 'Ouvrir TikTok' }) : ''}
    <div class="channel"><span class="channel-icon">${icon('mail')}</span><h3>Formulaire</h3><p class="channel-value">Réponse par email</p><a class="btn btn-ghost btn-block" href="#formulaire" data-anchor-only="formulaire">Écrire un message ${icon('chevronDown')}</a></div>
  </div>
</div></section>
<section class="section pt0" id="formulaire"><div class="wrap contact-grid">
  <div class="card">${contactSent ? h`<div class="success-state">${icon('check')}<h2>Message envoyé</h2><p>Merci ! Notre équipe vous répondra dans les meilleurs délais.</p><button class="btn btn-ghost" type="button" data-act="contact-again">Écrire un autre message</button></div>` : h`
    <h2 class="h3">${icon('mail')}Formulaire de contact</h2>
    <form class="form" data-form="contact">
      <div class="form-row"><label>Nom<input id="ct-name" name="name" required maxlength="120" value="${c ? `${c.firstName} ${c.lastName}` : ''}"></label>
      <label>Email<input id="ct-email" type="email" name="email" required maxlength="160" value="${c ? c.email : ''}"></label></div>
      <label>Sujet<input id="ct-subject" name="subject" maxlength="160"></label>
      <label>Message<textarea id="ct-body" name="body" required rows="6" maxlength="4000"></textarea></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">ENVOYER ${icon('arrowRight')}</button>
    </form>`}</div>
  <aside class="contact-side">
    ${setting('contact.email') ? h`<div class="help-link">${icon('mail')}<span><strong>Email</strong><small>${setting('contact.email')}</small></span></div>` : ''}
    ${setting('contact.phone') ? h`<div class="help-link">${icon('call')}<span><strong>Téléphone</strong><small>${setting('contact.phone')}</small></span></div>` : ''}
    ${setting('contact.hours') ? h`<div class="help-link">${icon('clock')}<span><strong>Horaires</strong><small>${setting('contact.hours')}</small></span></div>` : ''}
    <a class="help-link" ${L('installation')}>${icon('book')}<span><strong>Procédures d’installation</strong><small>Souvent la réponse la plus rapide</small></span></a>
  </aside>
</div></section>`;
}
/** Texte légal : « ## » = titre, « - » = liste, ligne vide = paragraphe, [ … ] = à compléter. */
function legalText(t) {
  const mark = (x) => esc(x).replace(/\[([^\]]{1,160})\]/g, '<mark class="to-fill">[$1]</mark>');
  const out = []; let list = []; let para = [];
  const endPara = () => { if (para.length) out.push(`<p>${para.map(mark).join('<br>')}</p>`); para = []; };
  const endList = () => { if (list.length) out.push(`<ul>${list.map((x) => `<li>${mark(x)}</li>`).join('')}</ul>`); list = []; };
  String(t).split(/\r?\n/).forEach((line) => {
    const l = line.trim();
    if (!l) { endPara(); endList(); } else if (l.startsWith('## ')) { endPara(); endList(); out.push(`<h2>${mark(l.slice(3))}</h2>`); } else if (l.startsWith('- ')) { endPara(); list.push(l.slice(2)); } else { endList(); para.push(l); }
  });
  endPara(); endList();
  return raw(out.join(''));
}
function pLegal(title, content) {
  return h`<section class="page-hero"><div class="wrap narrow"><h1 class="display">${title}</h1></div></section>
<section class="section pt0"><div class="wrap narrow"><div class="card prose legal">${content ? legalText(content) : h`<p class="muted">Ce contenu sera publié prochainement.</p>`}</div></div></section>`;
}
function pNotFound(msg) {
  return h`<section class="section"><div class="wrap narrow center error-page"><img src="${logoSrc()}" alt="" ${logoCls()} width="140" height="140"><p class="error-code">404</p><h1 class="display">Page introuvable</h1><p class="muted">${msg || ''}</p><a class="btn btn-primary" ${L('home')}>Retour à l’accueil</a></div></section>`;
}

/* ---------- Authentification ---------- */
let authError = null; let authNext = null; let forgotSent = false;
const errBox = (e) => (e ? h`<div class="flash flash-error" role="alert">${icon('alert')}<span>${e}</span></div>` : '');
function authShell(inner) { return h`<section class="auth-section"><div class="auth-card"><a ${L('home')} class="auth-logo" aria-label="FireTV — accueil">${brandImg('auth-wordlogo', 200, 64)}</a>${inner}</div></section>`; }
const ACCOUNT_PERKS = [
  ['key', 'Vos identifiants sont enregistrés dans votre espace client.'],
  ['clock', 'Vous pouvez retrouver vos identifiants à tout moment.'],
  ['book', 'Vous avez accès à votre guide d’installation.'],
  ['bag', 'Vous pouvez retrouver vos commandes.'],
  ['crown', 'Vous retrouvez les informations liées à votre abonnement.'],
  ['bell', 'Vous recevez et consultez les informations et actualités importantes.'],
  ['help', 'Le service après-vente retrouve plus rapidement votre dossier.'],
];
function pendingOffer() {
  const m = /^commander:(.+)$/.exec(authNext || '');
  return m ? activeOffers().find((o) => o.slug === m[1]) : null;
}
function accountPerks(offer) {
  return h`<div class="perks-box">
    <h2 class="h3">${icon('shield')}Nous vous recommandons de créer un compte</h2>
    <p class="muted small">C’est gratuit, rapide, et cela vous simplifie la vie après votre commande :</p>
    <ul class="perks">${ACCOUNT_PERKS.map(([ic, t]) => h`<li>${icon(ic)}<span>${t}</span></li>`)}</ul>
    <a class="btn btn-primary btn-block" ${L('inscription')}>CRÉER MON COMPTE ${icon('arrowRight')}</a>
    ${offer ? h`<a class="guest-link" ${L(`sans-compte:${offer.slug}`)}>Continuer sans compte</a>` : ''}
  </div>`;
}
function loginModeSwitch(admin) {
  return h`<nav class="login-mode" aria-label="Type de connexion"><span>Se connecter en tant que :</span>
    <a ${L('connexion')}${admin ? '' : raw(' aria-current="true"')}>Client</a><a ${L('connexion:admin')}${admin ? raw(' aria-current="true"') : ''}>Administrateur</a></nav>`;
}
function pLogin(mode) {
  const admin = mode === 'admin'; const offer = admin ? null : pendingOffer();
  if (admin) {
    return authShell(h`${loginModeSwitch(true)}<h1 class="display">ADMINISTRATEUR</h1><p class="muted center">Accès réservé à l’équipe FireTV.</p>${errBox(authError)}
  <form class="form" data-form="login" data-mode="admin">
    <label>Email<input id="lg-email" type="email" name="email" required autocomplete="username" inputmode="email"></label>
    <label>Mot de passe<input id="lg-pw" type="password" name="password" required autocomplete="current-password"></label>
    <a class="small link-right" ${L('oubli')}>Mot de passe oublié ?</a>
    <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('lock')} ACCÉDER AU MANAGER</button>
  </form>`);
  }
  return authShell(h`${loginModeSwitch(false)}<h1 class="display">CONNEXION</h1>
  ${offer ? h`<div class="chosen-offer">${icon('crown')}<span>Offre choisie : <strong>${offer.name}</strong> — ${money(offer.priceCents)}</span></div>` : h`<p class="muted center">Accédez à vos commandes, abonnements et accès.</p>`}
  ${errBox(authError)}
  <form class="form" data-form="login">
    <label>Email<input id="lg-email" type="email" name="email" required autocomplete="email" inputmode="email"></label>
    <label>Mot de passe<input id="lg-pw" type="password" name="password" required autocomplete="current-password"></label>
    <a class="small link-right" ${L('oubli')}>Mot de passe oublié ?</a>
    <button class="btn btn-primary btn-lg btn-block" type="submit">SE CONNECTER</button>
  </form>
  ${accountPerks(offer)}`);
}
function pRegister() {
  return authShell(h`<h1 class="display">CRÉER UN COMPTE</h1><p class="muted center">Votre espace pour suivre vos commandes et retrouver vos accès.</p>${errBox(authError)}
  <form class="form" data-form="register">
    <div class="form-row"><label>Prénom<input id="rg-first" name="firstName" required maxlength="80" autocomplete="given-name"></label><label>Nom<input id="rg-last" name="lastName" required maxlength="80" autocomplete="family-name"></label></div>
    <label>Pseudo<input id="rg-pseudo" name="pseudo" required maxlength="40" autocomplete="nickname"><small>Recommandé : utilisez le même pseudo que sur Snapchat, pour que l’on vous retrouve facilement en cas de besoin.</small></label>
    <label>Email<input id="rg-email" type="email" name="email" required maxlength="160" autocomplete="email" inputmode="email"></label>
    <label>Téléphone <span class="opt">(facultatif)</span><input id="rg-phone" type="tel" name="phone" maxlength="25" autocomplete="tel"></label>
    <label>Mot de passe<input id="rg-pw" type="password" name="password" required minlength="8" autocomplete="new-password"><small>8 caractères minimum, avec au moins une lettre et un chiffre.</small></label>
    <label>Confirmer le mot de passe<input id="rg-pw2" type="password" name="password2" required minlength="8" autocomplete="new-password"></label>
    <label class="check"><input id="rg-accept" type="checkbox" name="accept" value="1" required><span>J’accepte les <a ${L('conditions')}>conditions</a> et la <a ${L('confidentialite')}>politique de confidentialité</a>.</span></label>
    <button class="btn btn-primary btn-lg btn-block" type="submit">CRÉER MON COMPTE</button>
  </form><p class="auth-alt">Déjà client ? <a ${L('connexion')}>Se connecter</a></p>`);
}
function pForgot() {
  return authShell(h`<h1 class="display">MOT DE PASSE OUBLIÉ</h1>${forgotSent ? h`<div class="success-state">${icon('mail')}<p>Si un compte correspond à cette adresse, vous allez recevoir un email avec un lien pour choisir un nouveau mot de passe (pensez à vérifier les courriers indésirables).</p><a class="btn btn-ghost" ${L('connexion')}>Retour à la connexion</a></div>` : h`
  <p class="muted center">Indiquez l’email de votre compte.</p>${errBox(authError)}
  <form class="form" data-form="forgot"><label>Email<input id="fg-email" type="email" name="email" required autocomplete="email"></label><button class="btn btn-primary btn-lg btn-block" type="submit">RECEVOIR LE LIEN</button></form>
  <p class="auth-alt"><a ${L('connexion')}>Retour à la connexion</a></p>`}`);
}

/* ---------- Paiement PCS : photo du ticket ---------- */
const isPcs = (m) => /\bpcs\b/i.test(String(m || ''));
function pcsNote(hidden) {
  return h`<div class="pcs-note"${hidden ? raw(' hidden') : ''} role="note">${icon('alert')}<div><strong>Paiement PCS : envoyez la photo de votre ticket</strong><p>Pour que votre commande soit traitée sans perdre de temps, joignez une <strong>photo claire de votre ticket PCS</strong> à votre message : sur <strong>WhatsApp</strong> en priorité, sinon sur <strong>Snapchat</strong>.</p></div></div>`;
}
const pcsFormNote = (methods) => (methods.some(isPcs) ? pcsNote(!isPcs(methods[0])) : '');

/* ---------- Transmission de la commande sur WhatsApp ---------- */
/* Message WhatsApp prérempli : tout ce que le client a déjà saisi, pour retrouver la commande tout de suite dans le Manager */
function orderWhatsappText(o) {
  const line = (label, v) => (v ? `${label} : ${v}` : null);
  return ['Bonjour FireTV, voici ma commande passée sur le site :', '',
    line('Commande', o.number), line('Offre', o.offerName), line('Durée', o.durationLabel), line('Montant', money(o.amountCents)), line('Paiement', o.paymentMethod), '',
    line('Nom', o.name), line('Pseudo', o.pseudo), line('E-mail', o.email), line('Téléphone', o.phone),
    line('Appareil', o.deviceName), line('Application', o.player), line('Message', o.note),
    isPcs(o.paymentMethod) ? '\nJe joins la photo de mon ticket PCS.' : null]
    .filter((x) => x !== null).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
const whatsappOrderUrl = (text) => (waNumber() ? `https://wa.me/${waNumber()}?text=${encodeURIComponent(text)}` : '');
/* Un clic sur WhatsApp (ou Snapchat à défaut) enregistre « Demande envoyée » sur la commande */
function whatsappOrderButton(text, number, email) {
  const wa = waNumber(); const snap = snapUser();
  return h`${wa ? h`<a class="btn btn-wa btn-block" href="https://wa.me/${wa}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener" data-order-send="${number}" data-order-email="${email || ''}">${icon('chat')}<span>Envoyer ma commande sur WhatsApp</span></a>
    <p class="small muted">WhatsApp ne s’est pas ouvert ? Appuyez sur ce bouton : votre commande est déjà remplie, il ne reste qu’à l’envoyer.</p>` : ''}
    ${snap ? h`<p class="small muted wa-alt">Pas de WhatsApp ? <a href="https://www.snapchat.com/add/${encodeURIComponent(snap)}" target="_blank" rel="noopener" data-order-send="${number}" data-order-email="${email || ''}">Envoyez-nous un message sur Snapchat (${snap})</a> en indiquant votre numéro de commande <strong>${number}</strong>.</p>` : ''}`;
}

const accountOrderText = (o) => { const c = customer() || {}; return orderWhatsappText({ ...o, note: o.customerNote, name: [c.firstName, c.lastName].filter(Boolean).join(' '), pseudo: c.pseudo, email: c.email, phone: c.phone }); };

/* ---------- Commande sans compte (demande traitée par l’équipe) ---------- */
let guestSent = null;
function deviceSelect(id) {
  return h`<label>Appareil sur lequel vous allez installer l’accès<select id="${id}" name="deviceId" required><option value="">Choisir…</option>${activeDevices().map((d) => h`<option value="${d.id}">${d.name}</option>`)}</select></label>`;
}
function playerSelect(id) {
  return h`<label>Application (player) souhaitée<select id="${id}" name="player" required><option value="">Choisir…</option>${players().map((p) => h`<option>${p}</option>`)}</select><small>Le prix est identique quels que soient l’appareil et l’application : ce choix sert à vous envoyer la bonne procédure d’installation.</small></label>`;
}
function pGuest(slug) {
  const o = activeOffers().find((x) => x.slug === slug);
  if (!o) return pNotFound('Cette offre n’est pas disponible.');
  const methods = setting('payment.methods').split(/\r?\n/).map((m) => m.trim()).filter(Boolean);
  if (guestSent && guestSent.slug === o.slug) {
    return authShell(h`<h1 class="display">DEMANDE ENVOYÉE</h1><div class="success-state">${icon('check')}
      <p>Merci ! Votre commande <strong>${guestSent.number}</strong> pour l’offre <strong>${o.name}</strong> (${money(o.priceCents)}) est bien enregistrée et WhatsApp s’ouvre avec votre commande déjà remplie : envoyez simplement le message. Notre équipe vous répond pour le paiement puis vous transmet vos accès directement.</p>
      ${guestSent.sent ? h`<p class="sent-ok">${icon('check')}<span>Demande envoyée</span></p>` : ''}
      ${isPcs(guestSent.paymentMethod) ? pcsNote(false) : ''}
      ${whatsappOrderButton(guestSent.text, guestSent.number, guestSent.email)}
      <p class="small muted">Astuce : avec un compte, vos identifiants restent disponibles à tout moment dans votre espace client.</p>
      <a class="btn btn-ghost" ${L('home')}>Retour à l’accueil</a></div>`);
  }
  return h`<section class="page-hero"><div class="wrap narrow">${back('offres', 'Toutes les offres')}<h1 class="display">COMMANDER SANS COMPTE</h1>
  <p class="muted">Votre demande est transmise à l’équipe, qui vous recontacte pour le paiement et vous envoie vos accès. Sans compte, vos identifiants ne sont pas enregistrés dans un espace client.</p></div></section>
<section class="section pt0"><div class="wrap checkout-grid">
  <form class="card form" data-form="guest-order" data-slug="${o.slug}">
    ${errBox(authError)}
    <h2 class="h3">${icon('user')}Vos coordonnées</h2>
    <label>Pseudo<input id="gu-pseudo" name="pseudo" required maxlength="40" autocomplete="nickname"><small>Recommandé : le même que sur Snapchat, pour que l’on vous contacte facilement.</small></label>
    <label>Email<input id="gu-email" type="email" name="email" required maxlength="160" autocomplete="email" inputmode="email"></label>
    <label>Téléphone <span class="opt">(facultatif)</span><input id="gu-phone" type="tel" name="phone" maxlength="25" autocomplete="tel"></label>
    <h2 class="h3">${icon('tv')}Installation</h2>
    ${deviceSelect('gu-device')}${playerSelect('gu-player')}
    <h2 class="h3">${icon('bag')}Paiement</h2>
    <div class="note-box">${nl2br(setting('payment.instructions'))}</div>
    ${methods.length ? h`<label>Moyen de paiement<select id="gu-pm" name="paymentMethod" data-pcs>${methods.map((m) => h`<option>${m}</option>`)}</select></label>${pcsFormNote(methods)}` : ''}
    <label>Message pour l’équipe <span class="opt">(facultatif)</span><textarea id="gu-note" name="note" rows="3" maxlength="1000"></textarea></label>
    <label class="check"><input id="gu-accept" type="checkbox" name="accept" value="1" required><span>J’ai lu et j’accepte les <a ${L('conditions')}>conditions</a>.</span></label>
    <button class="btn btn-primary btn-lg btn-block" type="submit">ENVOYER MA DEMANDE ${icon('arrowRight')}</button>
    <p class="small muted center">${icon('chat')} WhatsApp s’ouvre ensuite avec votre commande déjà remplie.</p>
    <p class="small muted center">Vous préférez un compte ? <a ${L('inscription')}>Créer un compte</a></p>
  </form>
  <aside class="summary card">
    <p class="eyebrow">${icon('crown')}Récapitulatif</p><h2 class="h2">${o.name}</h2><p class="offer-duration">${icon('clock')}${o.durationLabel}</p>
    <div class="summary-total"><span>Total</span><strong>${money(o.priceCents)}</strong></div>
  </aside>
</div></section>`;
}

/* ---------- Commande ---------- */
function pCheckout(slug) {
  const o = activeOffers().find((x) => x.slug === slug);
  if (!o) return pNotFound('Cette offre n’est pas disponible.');
  const c = customer();
  const methods = setting('payment.methods').split(/\r?\n/).map((m) => m.trim()).filter(Boolean);
  return h`<section class="page-hero"><div class="wrap narrow">${back('offres', 'Toutes les offres')}<h1 class="display">VOTRE COMMANDE</h1></div></section>
<section class="section pt0"><div class="wrap checkout-grid">
  <form class="card form" data-form="checkout" data-slug="${o.slug}">
    ${errBox(authError)}
    <h2 class="h3">${icon('user')}Vos informations</h2>
    <div class="kv"><span>Client</span><strong>${c.firstName} ${c.lastName}</strong></div>
    <div class="kv"><span>Email</span><strong>${c.email}</strong></div>
    ${c.pseudo ? h`<div class="kv"><span>Pseudo</span><strong>${c.pseudo}</strong></div>` : ''}
    ${c.phone ? h`<div class="kv"><span>Téléphone</span><strong>${c.phone}</strong></div>` : ''}
    <a class="small" ${L('profil')}>Modifier mes informations</a>
    <h2 class="h3">${icon('tv')}Installation</h2>
    ${deviceSelect('co-device')}${playerSelect('co-player')}
    <h2 class="h3">${icon('bag')}Paiement</h2>
    <div class="note-box">${nl2br(setting('payment.instructions'))}</div>
    ${methods.length ? h`<label>Moyen de paiement<select id="co-pm" name="paymentMethod" data-pcs>${methods.map((m) => h`<option>${m}</option>`)}</select></label>${pcsFormNote(methods)}` : ''}
    <label>Message pour l’équipe <span class="opt">(facultatif)</span><textarea id="co-note" name="note" rows="3" maxlength="1000" placeholder="Ex. disponibilité, question…"></textarea></label>
    <label class="check"><input id="co-accept" type="checkbox" name="accept" value="1" required><span>J’ai lu et j’accepte les <a ${L('conditions')}>conditions</a>.</span></label>
    <button class="btn btn-primary btn-lg btn-block" type="submit">ENVOYER MA DEMANDE ${icon('arrowRight')}</button>
    <p class="small muted center">${icon('chat')} WhatsApp s’ouvre ensuite avec votre commande déjà remplie.</p>
  </form>
  <aside class="summary card">
    <p class="eyebrow">${icon('crown')}Récapitulatif</p><h2 class="h2">${o.name}</h2><p class="offer-duration">${icon('clock')}${o.durationLabel}</p>
    ${(o.advantages || []).length ? h`<ul class="offer-adv compact">${o.advantages.slice(0, 5).map((a) => h`<li>${icon('check')}<span>${a}</span></li>`)}</ul>` : ''}
    <div class="summary-total"><span>Total</span><strong>${money(o.priceCents)}</strong></div>
    <p class="small muted">${icon('shield')} Vos accès seront visibles uniquement dans votre espace client, après validation de la commande.</p>
  </aside>
</div></section>`;
}

/* ---------- Espace client ---------- */
function accountShell(tab, body) {
  const c = customer();
  const tabs = [['compte', 'Vue d’ensemble', 'home'], ['abonnements', 'Abonnements & accès', 'key'], ['commandes', 'Commandes', 'bag'], ['profil', 'Profil', 'user']];
  return h`<section class="account-head"><div class="wrap">
  <div class="account-hello"><div class="avatar">${(c.firstName[0] || '').toUpperCase()}${(c.lastName[0] || '').toUpperCase()}</div><div><p class="muted small">Espace client</p><h1 class="h2">Bonjour ${c.firstName}</h1></div>
    <div class="logout-form"><button class="btn btn-ghost btn-sm" type="button" data-act="logout">${icon('logout')}<span class="hide-sm">Déconnexion</span></button></div></div>
  <nav class="account-tabs" aria-label="Espace client">${tabs.map(([k, l, ic]) => h`<a ${L(k)}${tab === k ? raw(' aria-current="page"') : ''}>${icon(ic)}<span>${l}</span></a>`)}</nav>
</div></section><section class="section pt0"><div class="wrap">${body}</div></section>`;
}
const mySubs = () => S.mySubs.map((s) => ({ ...s, eff: subStatus(s) })).sort((a, b) => (a.eff === 'active' ? -1 : 1) - (b.eff === 'active' ? -1 : 1) || String(b.endDate).localeCompare(String(a.endDate)));
const myOrders = () => [...S.myOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

function subCard(s) {
  const left = daysLeft(s.endDate);
  const total = Math.max(1, Math.round((new Date(s.endDate) - new Date(s.startDate)) / DAY));
  const pct = s.eff === 'active' ? Math.max(0, Math.min(100, Math.round((left / total) * 100))) : 0;
  const cr = s.eff === 'active' ? s.credentials : null;
  return h`<article class="sub-card status-${s.eff}">
  <header><div><p class="muted small">${s.orderId ? 'Commande' : 'Abonnement'} ${s.number}</p><h3>${s.offerName}</h3></div>${badge(SUB_STATUS, s.eff)}</header>
  <div class="sub-dates"><div><span>Début</span><strong>${date(s.startDate)}</strong></div><div><span>Expiration</span><strong>${date(s.endDate)}</strong></div><div><span>Restant</span><strong>${s.eff === 'active' ? `${Math.max(0, left)} j` : '—'}</strong></div></div>
  <div class="meter" role="img" aria-label="Temps restant"><i style="width:${pct}%"></i></div>
  ${cr ? h`<details class="cred-box"><summary>${icon('key')}Afficher mes informations de connexion${icon('chevronDown')}</summary><div class="cred-list">
      ${cr.type ? h`<div class="cred"><span>Type</span><code>${cr.type}</code></div>` : ''}
      <div class="cred"><span>${cr.type === 'iRON TV Max' ? 'Code' : cr.type === 'Smarters Player Lite' ? 'Nom d’utilisateur' : 'Identifiant'}</span><code>${cr.username}</code><button type="button" class="copy" data-copy="${cr.username}">${icon('copy')}<span>Copier</span></button></div>
      ${cr.password ? h`<div class="cred"><span>Mot de passe</span><code>${cr.password}</code><button type="button" class="copy" data-copy="${cr.password}">${icon('copy')}<span>Copier</span></button></div>` : ''}
      ${cr.extra ? h`<div class="cred cred-extra"><span>${cr.type === 'Smarters Player Lite' ? 'URL du serveur' : 'Informations'}</span><code>${cr.extra}</code><button type="button" class="copy" data-copy="${cr.extra}">${icon('copy')}<span>Copier</span></button></div>` : ''}
      <p class="small muted">${icon('lock')} Ne partagez jamais ces informations.</p></div></details>`
    : h`<p class="small muted cred-pending">${icon('lock')} ${s.eff === 'active' ? 'Vos informations de connexion seront affichées ici dès qu’elles seront disponibles.' : 'Les informations de connexion ne sont plus affichées pour cet abonnement.'}</p>`}
</article>`;
}
function pAccount() {
  const subs = mySubs(); const act = subs.filter((s) => s.eff === 'active'); const orders = myOrders();
  const pending = orders.filter((o) => ['pending', 'paid', 'preparing'].includes(o.status));
  return accountShell('compte', h`
${pending.length ? h`<div class="notice">${icon('clock')}<div><strong>${pending.length} commande${pending.length > 1 ? 's' : ''} en cours de traitement</strong><p>${pending.map((o) => h`<a ${L(`commande:${o.number}`)}>${o.number}</a> `)} — vos accès apparaîtront ici dès l’activation.</p></div></div>` : ''}
<div class="account-grid">
  <div><h2 class="h3 section-title">${icon('key')}Mes abonnements actifs</h2>
    ${act.length ? h`<div class="subs-list">${act.map(subCard)}</div>` : h`<div class="empty-card">${icon('crown')}<h3>Aucun abonnement actif</h3><p>Choisissez une offre pour commencer.</p><a class="btn btn-primary" ${L('offres')}>VOIR NOS OFFRES</a></div>`}</div>
  <aside class="account-side"><h2 class="h3 section-title">${icon('bag')}Dernières commandes</h2>
    ${orders.length ? h`<ul class="mini-orders">${orders.slice(0, 5).map((o) => h`<li><a ${L(`commande:${o.number}`)}><span><strong>${o.offerName}</strong><small>${o.number} · ${date(o.createdAt)}</small></span>${orderBadge(o)}</a></li>`)}</ul><a class="small" ${L('commandes')}>Toutes mes commandes</a>` : h`<p class="muted small">Aucune commande pour le moment.</p>`}
    <a class="help-link" ${L('installation')}>${icon('book')}<span><strong>Guides d’installation</strong><small>Installez FireTV sur vos appareils</small></span></a>
    <a class="help-link" ${L('contact')}>${icon('chat')}<span><strong>Besoin d’aide ?</strong><small>Contactez l’équipe</small></span></a>
  </aside>
</div>`);
}
function pSubs() {
  const subs = mySubs();
  return accountShell('abonnements', h`<h2 class="h3 section-title">${icon('key')}Abonnements & accès</h2>
${subs.length ? h`<div class="subs-list">${subs.map(subCard)}</div>` : h`<div class="empty-card">${icon('key')}<h3>Aucun abonnement</h3><p>Vos abonnements apparaîtront ici après activation de votre commande.</p><a class="btn btn-primary" ${L('offres')}>VOIR NOS OFFRES</a></div>`}`);
}
function pOrders() {
  const list = myOrders();
  return accountShell('commandes', h`<h2 class="h3 section-title">${icon('bag')}Mes commandes</h2>
${list.length ? h`<div class="order-list">${list.map((o) => h`<a class="order-row" ${L(`commande:${o.number}`)}><div><strong>${o.offerName}</strong><small>${o.number} · ${date(o.createdAt)}</small></div><div class="order-row-end"><strong>${money(o.amountCents)}</strong>${orderBadge(o)}</div>${icon('chevronRight')}</a>`)}</div>`
  : h`<div class="empty-card">${icon('bag')}<h3>Aucune commande</h3><p>Vos commandes apparaîtront ici.</p><a class="btn btn-primary" ${L('offres')}>VOIR NOS OFFRES</a></div>`}`);
}
function pOrder(number) {
  const o = myOrders().find((x) => x.number === number);
  if (!o) return accountShell('commandes', pNotFound('Commande introuvable.'));
  const steps = ['sent', 'pending', 'paid', 'preparing', 'active'];
  const stepLabel = (st) => (st === 'sent' ? 'Demande envoyée' : ORDER_STATUS[st].label);
  const idx = o.status === 'pending' ? (o.requestSentAt ? 1 : 0) : steps.indexOf(o.status);
  const sub = mySubs().find((s) => s.orderId === o.id);
  const events = (o.events || []).filter((e) => e.to).map((e, i) => ({ at: e.at, label: i === 0 && e.to === 'pending' ? 'Commande enregistrée' : (ORDER_STATUS[e.to]?.label || e.event) }));
  if (o.requestSentAt) events.push({ at: o.requestSentAt, label: 'Demande envoyée' });
  events.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  return accountShell('commandes', h`${back('commandes', 'Mes commandes')}
<div class="order-detail card">
  <header class="order-detail-head"><div><p class="muted small">Commande</p><h2 class="h2">${o.number}</h2></div>${orderBadge(o)}</header>
  ${idx >= 0 ? h`<ol class="progress-steps">${steps.map((st, i) => h`<li class="${i < idx ? 'done' : i === idx ? 'current' : ''}"><span></span>${stepLabel(st)}</li>`)}</ol>` : ''}
  <div class="kv-grid">
    <div class="kv"><span>Offre</span><strong>${o.offerName}</strong></div><div class="kv"><span>Durée</span><strong>${o.durationLabel}</strong></div>
    <div class="kv"><span>Montant</span><strong>${money(o.amountCents)}</strong></div><div class="kv"><span>Date</span><strong>${dateTime(o.createdAt)}</strong></div>
    ${o.paymentMethod ? h`<div class="kv"><span>Paiement</span><strong>${o.paymentMethod}</strong></div>` : ''}
    ${o.requestSentAt ? h`<div class="kv"><span>Demande envoyée</span><strong>${dateTime(o.requestSentAt)}</strong></div>` : ''}
    ${o.deviceName ? h`<div class="kv"><span>Appareil</span><strong>${o.deviceName}</strong></div>` : ''}
    ${o.player ? h`<div class="kv"><span>Application</span><strong>${o.player}</strong></div>` : ''}
  </div>
  ${o.deviceName ? h`<a class="help-link" ${L(installRoute(o))}>${icon('book')}<span><strong>Ma procédure d’installation</strong><small>${o.deviceName}${o.player ? ` · ${o.player}` : ''}</small></span></a>` : ''}
  ${o.status === 'pending' ? h`<div class="note-box"><strong>${icon('bag')} Paiement</strong>${nl2br(setting('payment.instructions'))}<p class="small muted">Indiquez votre numéro de commande <strong>${o.number}</strong> lors du paiement.</p></div>
  ${isPcs(o.paymentMethod) ? pcsNote(false) : ''}
  ${whatsappOrderButton(accountOrderText(o), o.number)}` : ''}
  ${['paid', 'preparing'].includes(o.status) ? h`<div class="notice">${icon('clock')}<div><strong>Commande en préparation</strong><p>Vos accès apparaîtront dans « Abonnements & accès » dès l’activation.</p></div></div>` : ''}
</div>
${sub ? h`<h2 class="h3 section-title">${icon('key')}Abonnement lié</h2>${subCard(sub)}` : ''}
${events.length ? h`<h2 class="h3 section-title">${icon('history')}Suivi</h2><ul class="timeline">${[...events].reverse().map((e) => h`<li><span class="dot"></span><div><strong>${e.label}</strong><small>${dateTime(e.at)}</small></div></li>`)}</ul>` : ''}`);
}
let profileError = null; let pwError = null;
function pProfile() {
  const c = customer();
  return accountShell('profil', h`<div class="profile-grid">
  <form class="card form" data-form="profile"><h2 class="h3">${icon('user')}Informations personnelles</h2>${errBox(profileError)}
    <div class="form-row"><label>Prénom<input id="pf-first" name="firstName" required maxlength="80" value="${c.firstName}"></label><label>Nom<input id="pf-last" name="lastName" required maxlength="80" value="${c.lastName}"></label></div>
    <label>Pseudo<input id="pf-pseudo" name="pseudo" required maxlength="40" value="${c.pseudo || ''}"><small>Recommandé : le même que sur Snapchat.</small></label>
    <label>Email<input id="pf-email" type="email" value="${c.email}" readonly><small>Pour changer d’adresse email, contactez-nous.</small></label>
    <label>Téléphone<input id="pf-phone" type="tel" name="phone" maxlength="25" value="${c.phone || ''}"></label>
    <p class="small muted">Client depuis le ${date(c.createdAt)}</p>
    <button class="btn btn-primary btn-block" type="submit">ENREGISTRER</button></form>
  <form class="card form" data-form="password"><h2 class="h3">${icon('lock')}Mot de passe</h2>${errBox(pwError)}
    <label>Mot de passe actuel<input id="pw-cur" type="password" name="current" required autocomplete="current-password"></label>
    <label>Nouveau mot de passe<input id="pw-new" type="password" name="password" required minlength="8" autocomplete="new-password"></label>
    <label>Confirmer<input id="pw-new2" type="password" name="password2" required minlength="8" autocomplete="new-password"></label>
    <button class="btn btn-ghost btn-block" type="submit">MODIFIER LE MOT DE PASSE</button></form>
</div>`);
}

/* ---------- Routeur de la boutique ---------- */
const PRIVATE = ['compte', 'abonnements', 'commandes', 'commande', 'profil', 'commander'];
function shopView() {
  const [r, arg] = S.route;
  if (PRIVATE.includes(r) && !customer()) { authNext = S.route.join(':'); S.route = ['connexion']; return shopView(); }
  if (['connexion', 'inscription', 'sans-compte'].includes(r) && customer() && arg !== 'admin') { S.route = r === 'sans-compte' ? ['commander', arg] : ['compte']; return shopView(); }
  switch (r) {
    case 'home': return pHome();
    case 'offres': return pOffers();
    case 'offre': return pOffer(arg);
    case 'appareils': return pDevices();
    case 'installation': return pInstall();
    case 'contenu': return pContent();
    case 'comparatif': return pCompare();
    case 'appareil': return pDevice(arg, S.route[2]);
    case 'guide': return pGuide(arg);
    case 'aide': return pHelp();
    case 'programme-tv': return PG_ON ? pTv() : pNotFound();
    case 'actualites': return PG_ON ? pActus() : pNotFound();
    case 'contact': return pContact();
    case 'conditions': return pLegal('Conditions générales', setting('legal.terms'));
    case 'confidentialite': return pLegal('Politique de confidentialité', setting('legal.privacy'));
    case 'mentions-legales': return pLegal('Mentions légales', setting('legal.mentions'));
    case 'connexion': return pLogin(arg);
    case 'sans-compte': return pGuest(arg);
    case 'inscription': return pRegister();
    case 'oubli': return pForgot();
    case 'commander': return pCheckout(arg);
    case 'compte': return pAccount();
    case 'abonnements': return pSubs();
    case 'commandes': return pOrders();
    case 'commande': return pOrder(arg);
    case 'profil': return pProfile();
    case 'nouveau-mot-de-passe': return pNewPassword();
    case 'verifier-email': return pVerifyEmail();
    default: return pNotFound();
  }
}
function renderShop() {
  return h`<div class="shop" data-route="${S.route[0]}">${shopHeader()}<main id="contenu">${shopView()}</main>${shopFooter()}${tabbar()}</div>`;
}


/* =====================================================================
   BOUTIQUE — données Supabase, authentification client, actions
   ===================================================================== */


const CFG = window.FIRETV_CONFIG || {};
const LOGO_LG = '/img/logo-flame.webp';      // flamme seule (héro, 404)
const LOGO_SM = '/img/logo-flame.webp';
const LOGO_WIDE = '/img/logo-firetv.webp';   // logo complet FireTV (fond transparent)
/** Logo du site : celui envoyé dans Manager → Contenu → Logo, sinon le logo FireTV d’origine. */
/* Le logo FireTV est imposé partout : un ancien logo enregistré dans les réglages (brand.logo) est volontairement ignoré. */
const customLogo = () => '';
const logoSrc = () => (customLogo() ? blob(customLogo()) : LOGO_SM);
const wideSrc = () => (customLogo() ? blob(customLogo()) : LOGO_WIDE);
const brandImg = (cls, w, hgt) => h`<img class="${cls}${customLogo() ? ' logo-custom' : ''}" src="${wideSrc()}" alt="FireTV" width="${w}" height="${hgt}" decoding="async">`;
const logoCls = () => (customLogo() ? raw(' class="logo-custom"') : '');
function applyBrandIcons() {
  const c = customLogo(); if (!c) return;
  document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((l) => { l.removeAttribute('type'); l.href = blob(c); });
}
const sb = window.supabase && window.supabase.createClient(CFG.supabaseUrl || 'https://invalide.supabase.co', CFG.supabaseAnonKey || 'x', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'firetv-boutique' },
});

const S = {
  ready: false, route: pathToRoute(location.pathname), flash: null,
  settings: {}, offers: [], devices: [], guides: [], faq: [], banners: [],
  user: null, customer: null, myOrders: [], mySubs: [], notCustomer: false,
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

function pwProblem(pw) {
  if (!pw || pw.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
  return null;
}
const customer = () => (S.customer && S.customer.status === 'active' ? S.customer : null);
const subStatus = (s) => (s.status === 'active' && s.endDate && s.endDate <= nowIso() ? 'expired' : s.status);

/* ---------- Correspondance base → interface ---------- */
const mapOffer = (r) => ({ id: r.id, slug: r.slug, name: r.name, durationDays: r.duration_days, durationLabel: r.duration_label, priceCents: r.price_cents, description: r.description, advantages: r.advantages || [], badge: r.badge, featured: r.featured, accessType: r.access_type, deviceIds: r.device_ids || [], status: r.status, sort: r.sort });
const mapDevice = (r) => ({ id: r.id, slug: r.slug, name: r.name, icon: r.icon, description: r.description, sort: r.sort, active: r.active, category: r.category || 'tv' });
const mapGuide = (r) => ({ id: r.id, deviceId: r.device_id, title: r.title, slug: r.slug, cover: r.cover_url, intro: r.intro, status: r.status, sort: r.sort, player: r.player || null, alternative: !!r.alternative, depannage: !!r.depannage, steps: (r.guide_steps || []).sort((a, b) => a.position - b.position).map((st) => ({ id: st.id, title: st.title, body: st.body, image: st.image_url })) });
const mapOrder = (r) => ({ id: r.id, number: r.number, offerId: r.offer_id, offerName: r.offer_name, durationDays: r.duration_days, durationLabel: r.duration_label, amountCents: r.amount_cents, status: r.status, paymentMethod: r.payment_method, customerNote: r.customer_note, deviceId: r.device_id, deviceName: r.device_name, player: r.player, createdAt: r.created_at, paidAt: r.paid_at, requestSentAt: r.request_sent_at || null, events: (r.order_events || []).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((e) => ({ at: e.created_at, event: e.event, to: e.to_status })) });

async function loadCatalog() {
  const [offers, devices, guides, faq, banners, settings] = await Promise.all([
    sb.from('offers').select('*').eq('status', 'active'),
    sb.from('devices').select('*').eq('active', true),
    sb.from('guides').select('*, guide_steps(*)').eq('status', 'published'),
    sb.from('faqs').select('*').eq('published', true),
    sb.from('banners').select('*').eq('active', true),
    sb.from('settings').select('key, value'),
  ]);
  S.offers = (ok(offers) || []).map(mapOffer);
  S.devices = (ok(devices) || []).map(mapDevice);
  S.guides = (ok(guides) || []).map(mapGuide);
  S.faq = (ok(faq) || []).map((f) => ({ id: f.id, question: f.question, answer: f.answer, sort: f.sort, published: f.published }));
  S.banners = (ok(banners) || []).map((b) => ({ id: b.id, title: b.title, subtitle: b.subtitle, image: b.image_url, ctaLabel: b.cta_label, ctaLink: b.cta_link, active: b.active, sort: b.sort }));
  S.settings = Object.fromEntries((ok(settings) || []).map((r) => [r.key, r.value ?? '']));
}

async function loadMine() {
  if (!S.user) { S.customer = null; S.myOrders = []; S.mySubs = []; S.notCustomer = false; return; }
  const [c, orders, subs, creds] = await Promise.all([
    sb.from('customers').select('*').eq('id', S.user.id).maybeSingle(),
    sb.from('orders').select('*, order_events(event, to_status, created_at)').eq('customer_id', S.user.id),
    sb.from('subscriptions').select('*').eq('customer_id', S.user.id),
    sb.rpc('my_credentials'),
  ]);
  const row = ok(c);
  S.notCustomer = !row;
  S.customer = row ? { id: row.id, firstName: row.first_name, lastName: row.last_name, email: row.email, phone: row.phone, pseudo: row.pseudo || '', status: row.status, createdAt: row.created_at } : null;
  S.myOrders = (ok(orders) || []).map(mapOrder);
  // identifiants rattachés à l'abonnement (commande du site ou abonnement ajouté par l'équipe)
  const credBySub = Object.fromEntries((ok(creds) || []).map((x) => [x.subscription_id || x.order_id, { type: x.access_type, username: x.username, password: x.password, extra: x.extra }]));
  S.mySubs = (ok(subs) || []).map((s) => ({ id: s.id, orderId: s.order_id, number: s.number, offerName: s.offer_name, status: s.status, startDate: s.start_date, endDate: s.end_date, credentials: credBySub[s.id] || credBySub[s.order_id] || null }));
}

/* ---------- Rendu ---------- */

/* ---------- Statistiques de visites (anonymes : aucun cookie, aucune adresse IP, juste un identifiant aléatoire) ---------- */
let lastTracked = '';
function visitIds() {
  const rnd = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now().toString(36));
  let v = ''; let s = '';
  try { v = localStorage.getItem('cp-vid') || ''; if (!v) { v = rnd(); localStorage.setItem('cp-vid', v); } } catch { v = v || rnd(); }
  try { s = sessionStorage.getItem('cp-sid') || ''; if (!s) { s = rnd(); sessionStorage.setItem('cp-sid', s); } } catch { s = s || v; }
  return { v, s };
}
function trackVisit() {
  try {
    if (!sb || navigator.doNotTrack === '1') return;
    const path = S.route[0] === 'home' ? '/' : `/${S.route[0]}`;
    if (path === lastTracked) return;
    lastTracked = path;
    const { v, s } = visitIds();
    let ref = 'direct';
    try { const u = new URL(document.referrer); if (u.host && u.host !== location.host) ref = u.host.replace(/^(www|m|l)\./, ''); } catch { /* direct */ }
    const device = innerWidth < 768 ? 'mobile' : innerWidth < 1100 ? 'tablet' : 'desktop';
    Promise.resolve(sb.rpc('track_visit', { p_visitor: v, p_session: s, p_path: path, p_referrer: ref, p_device: device })).catch(() => {});
  } catch { /* le suivi ne doit jamais gêner le site */ }
}
/* ---------- SEO : description, canonical, robots, Open Graph (le HTML initial est prérendu par tools/build-seo.mjs) ---------- */
const SEO_SITE = String(CFG.boutiqueUrl || location.origin).replace(/\/$/, '');
const SEO_PAGES = {
  "home": {
    "title": "FireTV — Votre divertissement, partout",
    "desc": "FireTV : abonnements pour regarder vos programmes sur Smart TV, Fire TV Stick, Android, iPhone et iPad. Offres, guides d’installation pas à pas et assistance par WhatsApp."
  },
  "offres": {
    "title": "Offres FireTV : formules et durées",
    "desc": "Consultez les offres FireTV et leurs tarifs en vigueur. Vérifiez votre appareil, choisissez une application et retrouvez les étapes de commande."
  },
  "appareils": {
    "title": "Appareils compatibles avec FireTV",
    "desc": "Vérifiez les appareils compatibles avec FireTV : Smart TV, Fire TV Stick, Android, iPhone et iPad. La liste et les guides sont affichés sur le site."
  },
  "installation": {
    "title": "Guides d’installation FireTV pas à pas",
    "desc": "Choisissez votre appareil et suivez le guide d’installation FireTV correspondant. Comparez Smarters Player Lite et iRON TV Max si vous hésitez."
  },
  "comparatif": {
    "title": "Smarters Player Lite ou iRON TV Max : comparatif",
    "desc": "Comparez Smarters Player Lite et iRON TV Max : méthode de configuration, saisie des accès et choix selon votre appareil."
  },
  "contenu": {
    "title": "Contenu et univers disponibles — FireTV",
    "desc": "Consultez les univers présentés avec les offres FireTV. Le contenu disponible peut varier selon la source et l’appareil."
  },
  "aide": {
    "title": "Aide FireTV : commande et installation",
    "desc": "Trouvez de l’aide pour choisir une offre, vérifier un appareil, configurer votre application ou suivre les étapes d’installation FireTV."
  },
  "contact": {
    "title": "Contact — FireTV",
    "desc": "Contactez FireTV par WhatsApp ou Snapchat pour une question sur une offre, une commande ou une installation."
  }
};
const SEO_DESC = Object.fromEntries(Object.entries(SEO_PAGES).map(([k,v])=>[k,v.desc]));
function setMeta(sel, attr, val) {
  let el = document.head.querySelector(sel);
  if (!el) { el = document.createElement(sel.startsWith('link') ? 'link' : 'meta'); const m = sel.match(/\[(\w+)="([^"]+)"\]/); if (m) el.setAttribute(m[1], m[2]); document.head.appendChild(el); }
  el.setAttribute(attr, val);
}
function applySeo(t) {
  try {
    if (window.SITE === 'manager') { setMeta('meta[name="robots"]', 'content', 'noindex, nofollow'); return; }
    const r0 = S.route[0];
    const pub = r0 === 'home' || (SEO_DESC[r0] && !['conditions', 'confidentialite', 'mentions-legales'].includes(r0)) || ['offre', 'appareil', 'guide'].includes(r0);
    const known = pub && S.route.length <= (['offre','appareil','guide'].includes(r0) ? 2 : 1) && !document.querySelector('.error-page');
    setMeta('meta[name="robots"]', 'content', known ? 'index, follow, max-image-preview:large' : 'noindex, follow');
    const path = routeToPath(S.route);
    setMeta('link[rel="canonical"]', 'href', SEO_SITE + (path === '/' ? '/' : path));
    const h1 = document.querySelector('main h1, #app h1'); const dyn = h1 && ['offre', 'appareil', 'guide'].includes(r0) ? h1.textContent.trim() : '';
    if (dyn) document.title = `${dyn} — FireTV`;
    const page = SEO_PAGES[r0];
    if (page && !dyn) document.title = page.title;
    const row = r0 === 'offre' ? activeOffers().find(x=>x.slug===S.route[1]) : r0 === 'appareil' ? activeDevices().find(x=>x.slug===S.route[1]) : r0 === 'guide' ? publishedGuides().find(x=>x.slug===S.route[1]) : null;
    const desc = String(dyn ? (row?.intro || row?.description || dyn) : (page?.desc || document.title)).replace(/\s+/g,' ').trim().slice(0,155);
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', document.title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[name="twitter:title"]', 'content', document.title);
    setMeta('meta[name="twitter:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', SEO_SITE + (path === '/' ? '/' : path));
  } catch { /* le SEO ne doit jamais bloquer l'affichage */ }
}
function render() {
  const app = document.getElementById('app');
  if (!S.ready) return;
  let body = renderShop();
  if (S.user && S.notCustomer && PRIVATE.includes(S.route[0])) {
    body = h`<div class="shop">${shopHeader()}<main id="contenu"><section class="section"><div class="wrap narrow"><div class="empty-card">${icon('alert')}<h3>Ce compte n’est pas un compte client</h3><p>Les comptes de l’équipe utilisent le Manager.</p><a class="btn btn-primary" href="/manager/">Ouvrir le Manager</a> <button class="btn btn-ghost" type="button" data-act="logout">Se déconnecter</button></div></div></section></main>${shopFooter()}${tabbar()}</div>`;
  }
  app.innerHTML = String(body);
  enhancePasswords(app);
  syncPcsNotes(app);
  const want = routeToPath(S.route);
  if (location.pathname !== want) { try { history.replaceState(null, '', want); } catch { /* ignore */ } }
  const titles = { home: '', offres: 'Nos offres', contenu: 'Contenu', comparatif: 'Comparatif', installation: 'Installation', aide: 'Aide', 'programme-tv': 'Programme TV', actualites: 'Actualités', contact: 'Contact', connexion: 'Connexion', inscription: 'Créer un compte', compte: 'Mon compte', commandes: 'Mes commandes', abonnements: 'Mes abonnements', profil: 'Mon profil', conditions: 'Conditions', confidentialite: 'Politique de confidentialité', 'mentions-legales': 'Mentions légales' };
  const t = titles[S.route[0]];
  document.title = t ? `${t} — FireTV` : 'FireTV — Votre divertissement, partout';
  applySeo(t);
  applyBrandIcons();
  trackVisit();
  pgEnter();
}

/* =====================================================================
   PROGRAMME TV + ACTUALITÉS
   Le site ne contacte AUCUNE source externe : il lit la base Supabase (remplie par la fonction serveur
   « sync-content »), en une requête par page, avec un cache de 5 minutes dans le navigateur.
   Toutes les heures sont stockées en UTC et affichées en heure de Paris.
   ===================================================================== */
const PG_TTL = 5 * 60e3;
const PG = {
  tv: { data: null, loading: false, error: null, at: 0 },
  actus: { data: null, loading: false, error: null, at: 0 },
  day: 'now', cat: '', q: '', limit: 12, open: {}, sport: '', more: 0, timer: 0,
};
const PG_CATS = [['', 'Toutes les chaînes'], ['sport', 'Sport'], ['film', 'Films'], ['serie', 'Séries'], ['jeunesse', 'Jeunesse'], ['documentaire', 'Documentaires'], ['information', 'Information'], ['divertissement', 'Divertissement']];
const PG_CAT_LABEL = { sport: 'Sport', film: 'Film', serie: 'Série', jeunesse: 'Jeunesse', documentaire: 'Documentaire', information: 'Information', divertissement: 'Divertissement' };
const PG_DAYS = [['now', 'Maintenant'], ['tonight', 'Ce soir'], ['today', 'Aujourd’hui'], ['tomorrow', 'Demain']];
// Interrupteur : Programme TV / Actualités masqués tant que config.js n'a pas programmeTv: true
const PG_ON = (window.FIRETV_CONFIG || {}).programmeTv === true;
document.body.classList.toggle('pg-on', PG_ON);
const PG_SPORTS = { football: 'Football', basketball: 'Basket', rugby: 'Rugby', mma: 'MMA', formula1: 'Formule 1', tennis: 'Tennis', motogp: 'MotoGP', boxing: 'Boxe', other: 'Autres sports' };
const fTime = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const fDayLong = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
const fRel = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: 'numeric', month: 'short' });
const pgNorm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const pgKey = (ms) => fKey.format(new Date(ms));
const pgHour = (ms) => parseInt(fTime.format(new Date(ms)).slice(0, 2), 10);
const pgPlusDay = (key, n) => { const [y, m, d] = key.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const pgT = (ms) => fTime.format(new Date(ms));
function pgAgo(iso) {
  if (!iso) return '';
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 2) return 'à l’instant';
  if (min < 60) return `il y a ${min} min`;
  if (min < 48 * 60) return `il y a ${Math.round(min / 60)} h`;
  return `le ${fRel.format(new Date(iso))}`;
}
const pgInitials = (n) => String(n || '?').replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

/* ----- Chargement (une requête, cache navigateur 5 min, anciennes données conservées si la base ne répond pas) ----- */
function pgCacheGet(kind) { try { const c = JSON.parse(sessionStorage.getItem('cp-pg-' + kind) || 'null'); return c && c.d ? c : null; } catch { return null; } }
function pgCacheSet(kind, d) { try { sessionStorage.setItem('cp-pg-' + kind, JSON.stringify({ t: Date.now(), d })); } catch { /* stockage indisponible */ } }
function pgPrepareTv(d) {
  const ch = (d.channels || []).map((c, i) => ({ i, id: c.id, name: c.name, logo: c.logo, list: [] }));
  (d.programs || []).forEach((p) => { const c = ch[p[0]]; if (c) c.list.push({ s: p[1] * 1000, e: p[2] * 1000, t: p[3], st: p[4], cat: p[5], d: p[6] }); });
  ch.forEach((c) => c.list.sort((a, b) => a.s - b.s));
  return { channels: ch, updated: d.updated || null, demo: !!d.demo };
}
async function pgLoad(kind) {
  const st = PG[kind]; if (st.loading) return;
  if (st.data && Date.now() - st.at < PG_TTL) return;
  const c = pgCacheGet(kind);
  if (c && Date.now() - c.t < PG_TTL) { st.data = kind === 'tv' ? pgPrepareTv(c.d) : c.d; st.at = c.t; st.error = null; pgPaint(); return; }
  st.loading = true; if (!st.data) pgPaint();
  try {
    const { data, error } = await sb.rpc(kind === 'tv' ? 'tv_guide' : 'actus_feed');
    if (error) throw error;
    st.data = kind === 'tv' ? pgPrepareTv(data) : data; st.at = Date.now(); st.error = null; pgCacheSet(kind, data);
  } catch (e) {
    if (c) { st.data = kind === 'tv' ? pgPrepareTv(c.d) : c.d; st.at = c.t; }      // données précédentes conservées
    else if (!st.data) st.error = 'unavailable';
  }
  st.loading = false; pgPaint();
}

/* ----- Programme TV ----- */
function pgMatch(c, q) { return !q || pgNorm(c.name).includes(q); }
function pgView() {
  const d = PG.tv.data; const now = Date.now(); const q = pgNorm(PG.q.trim()); const cat = PG.cat;
  const today = pgKey(now); const tomorrow = pgPlusDay(today, 1);
  const cards = [];
  for (const c of d.channels) {
    const nameHit = pgMatch(c, q);
    const txt = (p) => !q || nameHit || pgNorm(`${p.t} ${p.st || ''}`).includes(q);
    const catOk = (p) => !cat || p.cat === cat;
    if (PG.day === 'now') {
      const cur = c.list.find((p) => p.s <= now && p.e > now) || null;
      const after = c.list.filter((p) => p.s >= (cur ? cur.e : now));
      const nxt = after.slice(0, 2);
      if (!cur && !nxt.length) continue;
      if (cat && !(cur && cur.cat === cat)) continue;
      if (q && !nameHit && ![cur, ...nxt].some((p) => p && pgNorm(`${p.t} ${p.st || ''}`).includes(q))) continue;
      cards.push({ c, cur, rows: nxt });
    } else {
      let rows = c.list.filter((p) => {
        if (PG.day === 'tomorrow') return pgKey(p.s) === tomorrow;
        if (pgKey(p.s) !== today || p.e <= now) return false;
        return PG.day === 'tonight' ? pgHour(p.s) >= 20 : true;
      });
      rows = rows.filter((p) => catOk(p) && txt(p));
      if (rows.length) cards.push({ c, cur: null, rows });
    }
  }
  return { cards, now };
}
const pgCatTag = (cat) => (PG_CAT_LABEL[cat] ? h`<em class="pg-cat" data-cat="${cat}">${PG_CAT_LABEL[cat]}</em>` : '');
function pgLogo(c) { return c.logo ? h`<span class="pg-logo"><img src="${c.logo}" alt="" loading="lazy" decoding="async" width="36" height="36"></span>` : h`<span class="pg-logo pg-mono" aria-hidden="true">${pgInitials(c.name)}</span>`; }
function pgRow(p, now) {
  const more = p.st || p.d;
  const line = h`<time>${pgT(p.s)}</time><span class="pg-rt"><strong>${p.t}</strong>${p.st ? h`<small>${p.st}</small>` : ''}</span>${pgCatTag(p.cat)}`;
  const live = p.s <= now && p.e > now;
  return more && p.d ? h`<li class="pg-row${live ? ' is-live' : ''}"><details><summary>${line}</summary><p class="pg-desc">${p.d}</p></details></li>` : h`<li class="pg-row${live ? ' is-live' : ''}"><div class="pg-sum">${line}</div></li>`;
}
function pgCard({ c, cur, rows }, now) {
  const open = !!PG.open[c.id]; const many = PG.day !== 'now' && rows.length > 4;
  const shown = many && !open ? rows.slice(0, 4) : rows;
  let curHtml = '';
  if (cur) {
    const pct = Math.max(2, Math.min(100, Math.round(((now - cur.s) / (cur.e - cur.s)) * 100))); const left = Math.max(1, Math.round((cur.e - now) / 60000));
    curHtml = h`<div class="pg-now"><span class="pg-tag">En cours</span><p class="pg-title">${cur.t}</p>${cur.st ? h`<p class="pg-sub">${cur.st}</p>` : ''}
      <p class="pg-meta">${pgT(cur.s)} – ${pgT(cur.e)} · encore ${left >= 60 ? `${Math.floor(left / 60)} h ${String(left % 60).padStart(2, '0')}` : `${left} min`} ${pgCatTag(cur.cat)}</p>
      <div class="pg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
      ${cur.d ? h`<p class="pg-desc pg-clamp">${cur.d}</p>` : ''}</div>`;
  } else if (PG.day === 'now') curHtml = h`<div class="pg-now pg-none"><p class="pg-meta">Pas de programme en cours</p></div>`;
  return h`<article class="pg-card"><header class="pg-ch">${pgLogo(c)}<h3>${c.name}</h3></header>${curHtml}
    ${shown.length ? h`<ul class="pg-list">${PG.day === 'now' ? h`<li class="pg-lbl">Ensuite</li>` : ''}${shown.map((p) => pgRow(p, now))}</ul>` : ''}
    ${many ? h`<button type="button" class="pg-more" data-pgx="${c.id}" aria-expanded="${open ? 'true' : 'false'}">${open ? 'Réduire' : `Voir les ${rows.length} programmes`}${icon(open ? 'chevronUp' : 'chevronDown')}</button>` : ''}</article>`;
}
function pgTvList() {
  const st = PG.tv;
  if (!st.data) {
    if (st.error) return h`<div class="empty-card pg-empty">${icon('tv')}<h3>Le programme TV arrive bientôt</h3><p>Il n’est pas disponible pour le moment. Revenez dans quelques instants.</p></div>`;
    return h`<div class="pg-grid">${[1, 2, 3, 4].map(() => h`<div class="pg-card pg-skel" aria-hidden="true"><i></i><i></i><i></i></div>`)}</div>`;
  }
  if (!st.data.channels.length) return h`<div class="empty-card pg-empty">${icon('tv')}<h3>Le programme TV arrive bientôt</h3><p>Les programmes seront affichés ici dès leur mise en ligne.</p></div>`;
  const { cards, now } = pgView();
  if (!cards.length) return h`<div class="empty-card pg-empty">${icon('search')}<h3>Aucun résultat</h3><p>Essayez un autre filtre ou une autre recherche.</p></div>`;
  const shown = cards.slice(0, PG.limit);
  return h`<div class="pg-grid">${shown.map((x) => pgCard(x, now))}</div>${cards.length > shown.length ? h`<button type="button" class="btn btn-ghost btn-block pg-showmore" data-pgm="tv">Afficher plus de chaînes (${cards.length - shown.length})</button>` : ''}`;
}
function pgFresh(kind) {
  const d = PG[kind].data; if (!d) return '';
  const u = kind === 'tv' ? d.updated : (d.updated && (d.updated.sports || d.updated.movies));
  return h`${d.demo ? h`<span class="pg-demo">Aperçu — données fictives</span>` : ''}${u ? h`Mis à jour ${pgAgo(u)} · ` : ''}Heures de Paris`;
}
function pTv() {
  return h`<section class="ct-page pg-page" data-pg="tv"><div class="wrap ct-wrap">
  <header class="ct-head"><i class="ct-bar" aria-hidden="true"></i><h1 class="ct-title">PROGRAMME <span>TV</span></h1><p>Ce qui passe maintenant, et ce qui passe ensuite.</p></header>
  <div class="pg-ctl">
    <div class="ct-filter pg-days" role="group" aria-label="Moment">${PG_DAYS.map(([k, l]) => h`<button type="button" class="ct-chip${PG.day === k ? ' on' : ''}" data-pgd="${k}" aria-pressed="${PG.day === k ? 'true' : 'false'}">${l}</button>`)}</div>
    <label class="pg-search">${icon('search')}<input id="pg-q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="Chaîne, émission, film, série…" value="${PG.q}" aria-label="Rechercher dans le programme"></label>
    <div class="ct-filter pg-cats" role="group" aria-label="Catégorie">${PG_CATS.map(([k, l]) => h`<button type="button" class="ct-chip${PG.cat === k ? ' on' : ''}" data-pgc="${k}" aria-pressed="${PG.cat === k ? 'true' : 'false'}">${l}</button>`)}</div>
    <p class="pg-fresh" id="pg-fresh">${pgFresh('tv')}</p>
  </div>
  <div id="pg-list">${pgTvList()}</div>
</div></section>`;
}

/* ----- Actualités ----- */
function pgEvents() {
  const d = PG.actus.data; if (!d) return [];
  if (PG.sport === 'cinema') return [];
  return (d.sports || []).filter((e) => !PG.sport || e.sport === PG.sport).map((e) => ({ ...e, ms: e.start * 1000 }));
}
function pgDayLabel(ms) {
  const k = pgKey(ms); const today = pgKey(Date.now());
  if (k === today) return 'Aujourd’hui'; if (k === pgPlusDay(today, 1)) return 'Demain';
  const s = fDayLong.format(new Date(ms)); return s.charAt(0).toUpperCase() + s.slice(1);
}
const PG_STATUS = { live: ['En direct', 'live'], postponed: ['Reporté', 'warn'], finished: ['Terminé', 'end'] };
function pgEventCard(e) {
  const stt = PG_STATUS[e.status]; const two = e.home && e.away;
  const team = (n, logo) => h`<span class="pg-team">${logo ? h`<img src="${logo}" alt="" loading="lazy" decoding="async" width="22" height="22">` : ''}<span>${n}</span></span>`;
  return h`<li class="pg-ev${e.status === 'live' ? ' is-live' : ''}${e.status === 'finished' ? ' is-end' : ''}"><time class="pg-evt">${pgT(e.ms)}</time>
    <div class="pg-evb"><p class="pg-evc">${[...new Set([PG_SPORTS[e.sport] || 'Sport', e.competition].filter(Boolean))].join(' · ')}</p>
      ${two ? h`<p class="pg-evm">${team(e.home, e.homeLogo)}<b>vs</b>${team(e.away, e.awayLogo)}</p>` : h`<p class="pg-evm"><span class="pg-team"><span>${e.title || e.competition || 'Événement'}</span></span></p>`}
      ${e.venue ? h`<p class="pg-evs">${e.venue}</p>` : ''}</div>
    ${stt ? h`<span class="pg-st pg-st-${stt[1]}">${stt[0]}</span>` : ''}</li>`;
}
function pgActusList() {
  const st = PG.actus;
  if (!st.data) {
    if (st.error) return h`<div class="empty-card pg-empty">${icon('calendar')}<h3>Les actualités arrivent bientôt</h3><p>Elles ne sont pas disponibles pour le moment. Revenez dans quelques instants.</p></div>`;
    return h`<div class="pg-skels" aria-hidden="true">${[1, 2, 3].map(() => h`<div class="pg-card pg-skel"><i></i><i></i></div>`)}</div>`;
  }
  const evs = pgEvents(); const news = !PG.sport || PG.sport === 'cinema' ? (st.data.news || []) : [];
  const shownEv = evs.slice(0, 20 + PG.more * 20);
  const groups = []; shownEv.forEach((e) => { const k = pgKey(e.ms); let g = groups[groups.length - 1]; if (!g || g.k !== k) { g = { k, label: pgDayLabel(e.ms), list: [] }; groups.push(g); } g.list.push(e); });
  const sportHtml = groups.length ? h`${groups.map((g) => h`<section class="pg-day"><h2 class="pg-dh">${g.label}</h2><ul class="pg-evl">${g.list.map(pgEventCard)}</ul></section>`)}
    ${evs.length > shownEv.length ? h`<button type="button" class="btn btn-ghost btn-block pg-showmore" data-pgm="actus">Afficher plus d’événements (${evs.length - shownEv.length})</button>` : ''}`
    : (PG.sport && PG.sport !== 'cinema' ? h`<div class="empty-card pg-empty">${icon('calendar')}<h3>Aucun événement à venir</h3><p>Aucun événement de ce sport n’est programmé pour le moment.</p></div>` : '');
  const newsHtml = news.length ? h`<section class="pg-day pg-newsec"><h2 class="pg-dh">Au cinéma bientôt</h2><div class="pg-posters">${news.map((n) => h`<article class="pg-poster">
      <span class="pg-pimg">${n.image ? h`<img src="${n.image}" alt="" loading="lazy" decoding="async" width="150" height="225">` : icon('playCircle')}</span>
      <h3>${n.title}</h3><p class="pg-pd">${n.date ? `Sortie le ${fRel.format(new Date(n.date + 'T12:00:00Z'))}` : ''}</p></article>`)}</div>
      <p class="pg-attr">Informations cinéma : ${news.some((n) => n.source === 'TMDB') ? 'TMDB (ce produit utilise l’API TMDB mais n’est ni approuvé ni certifié par TMDB).' : 'sources indiquées.'}</p></section>` : '';
  if (!sportHtml && !newsHtml) return h`<div class="empty-card pg-empty">${icon('calendar')}<h3>Les actualités arrivent bientôt</h3><p>Les prochains événements seront affichés ici dès leur mise en ligne.</p></div>`;
  return h`${sportHtml}${newsHtml}`;
}
function pgSportBar() {
  const d = PG.actus.data; const present = d ? [...new Set((d.sports || []).map((e) => e.sport))] : [];
  const chips = [['', 'Tout'], ...Object.entries(PG_SPORTS).filter(([k]) => present.includes(k)), ...(d && (d.news || []).length ? [['cinema', 'Cinéma']] : [])];
  return h`<div class="ct-filter pg-sports" id="pg-sports" role="group" aria-label="Rubrique">${chips.map(([k, l]) => h`<button type="button" class="ct-chip${(PG.sport || '') === k ? ' on' : ''}" data-pgs="${k}" aria-pressed="${(PG.sport || '') === k ? 'true' : 'false'}">${l}</button>`)}</div>`;
}
function pActus() {
  return h`<section class="ct-page pg-page" data-pg="actus"><div class="wrap ct-wrap">
  <header class="ct-head"><i class="ct-bar" aria-hidden="true"></i><h1 class="ct-title">ACTUA<span>LITÉS</span></h1><p>Les prochains événements sportifs et les sorties à ne pas manquer.</p></header>
  <div class="pg-ctl">${pgSportBar()}<p class="pg-fresh" id="pg-fresh">${pgFresh('actus')}</p></div>
  <div id="pg-list">${pgActusList()}</div>
  <p class="pg-note">Informations à titre indicatif : horaires susceptibles d’évoluer. Aucun pronostic, aucune cote.</p>
</div></section>`;
}

/* ----- Mise à jour sur place (le défilement et la saisie ne bougent pas) ----- */
function pgPaint() {
  const page = document.querySelector('.pg-page'); if (!page) return;
  const kind = page.dataset.pg; const list = document.getElementById('pg-list'); if (!list) return;
  list.innerHTML = String(kind === 'tv' ? pgTvList() : pgActusList());
  const fr = document.getElementById('pg-fresh'); if (fr) fr.innerHTML = String(pgFresh(kind));
  if (kind === 'actus') { const bar = document.getElementById('pg-sports'); if (bar) bar.outerHTML = String(pgSportBar()); }
}
/** Appelée par render() : charge les données de la page ouverte et met à jour l'horloge (« maintenant »). */
function pgEnter() {
  if (!PG_ON) return;
  clearInterval(PG.timer); PG.timer = 0;
  const r = S.route[0];
  if (r !== 'programme-tv' && r !== 'actualites') return;
  const kind = r === 'programme-tv' ? 'tv' : 'actus';
  PG.limit = Math.max(PG.limit, 12);
  pgLoad(kind);
  if (kind === 'tv') PG.timer = setInterval(() => { if (document.visibilityState === 'visible' && PG.day === 'now' && PG.tv.data) pgPaint(); }, 60000);
}
document.addEventListener('click', (ev) => {
  const t = ev.target; if (!t.closest) return;
  const d = t.closest('[data-pgd]'); const c = t.closest('[data-pgc]'); const x = t.closest('[data-pgx]'); const m = t.closest('[data-pgm]'); const s = t.closest('[data-pgs]');
  if (!(d || c || x || m || s)) return;
  ev.preventDefault();
  if (d) { PG.day = d.dataset.pgd; PG.limit = 12; document.querySelectorAll('[data-pgd]').forEach((b) => { const on = b === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  if (c) { PG.cat = c.dataset.pgc; PG.limit = 12; document.querySelectorAll('[data-pgc]').forEach((b) => { const on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  if (s) { PG.sport = s.dataset.pgs === 'cinema' ? 'cinema' : s.dataset.pgs; PG.more = 0; document.querySelectorAll('[data-pgs]').forEach((b) => { const on = b === s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  if (x) PG.open[x.dataset.pgx] = !PG.open[x.dataset.pgx];
  if (m) { if (m.dataset.pgm === 'tv') PG.limit += 12; else PG.more += 1; }
  pgPaint();
});
let pgSearchT = 0;
document.addEventListener('input', (ev) => {
  if (!ev.target || ev.target.id !== 'pg-q') return;
  clearTimeout(pgSearchT); const v = ev.target.value;
  pgSearchT = setTimeout(() => { PG.q = v; PG.limit = 12; pgPaint(); }, 140);
});

/* ---------- Pages ajoutées pour Supabase Auth ---------- */
let newPwError = null;
function pNewPassword() {
  if (!S.user) return authShell(h`<h1 class="display">LIEN EXPIRÉ</h1><div class="flash flash-error">${icon('alert')}<span>Ce lien de réinitialisation est invalide ou a expiré.</span></div><p class="auth-alt"><a ${L('oubli')}>Refaire une demande</a></p>`);
  return authShell(h`<h1 class="display">NOUVEAU MOT DE PASSE</h1>${errBox(newPwError)}
  <form class="form" data-form="new-password">
    <label>Nouveau mot de passe<input id="np-pw" type="password" name="password" required minlength="8" autocomplete="new-password"><small>8 caractères minimum, avec au moins une lettre et un chiffre.</small></label>
    <label>Confirmer<input id="np-pw2" type="password" name="password2" required minlength="8" autocomplete="new-password"></label>
    <button class="btn btn-primary btn-lg btn-block" type="submit">ENREGISTRER</button>
  </form>`);
}
let pendingEmail = '';
function pVerifyEmail() {
  return authShell(h`<h1 class="display">VÉRIFIEZ VOS EMAILS</h1><div class="success-state">${icon('mail')}
    <p>Votre compte est créé. Un e-mail de confirmation a été envoyé${pendingEmail ? h` à <strong>${pendingEmail}</strong>` : ''}. Cliquez sur le lien qu’il contient pour activer votre compte.</p>
    <p class="small muted">Rien reçu après quelques minutes ? Vérifiez les courriers indésirables, puis renvoyez l’e-mail.</p>
    ${resendInfo ? h`<div class="flash ${resendInfo.ok ? 'flash-success' : 'flash-error'}" role="status">${icon(resendInfo.ok ? 'check' : 'alert')}<span>${resendInfo.text}</span></div>` : ''}
    ${pendingEmail ? h`<button class="btn btn-primary" type="button" data-act="resend-confirmation">${icon('mail')}Renvoyer l’e-mail</button>` : ''}
    <a class="btn btn-ghost" ${L('connexion')}>J’ai confirmé, me connecter</a></div>`);
}

/* ---------- Actions ---------- */
function resetViewState() {
  authError = null; profileError = null; pwError = null; newPwError = null;
  if (S.route[0] !== 'oubli') forgotSent = false;
  if (S.route[0] !== 'contact') contactSent = false;
  footerSent = false;
  if (S.route[0] !== 'sans-compte') { guestSent = null; try { window.sessionStorage.removeItem(GUEST_KEY); } catch { /* indisponible */ } }
  badField = null;
  if (!['connexion', 'inscription', 'oubli', 'sans-compte', 'verifier-email', 'commander'].includes(S.route[0])) authNext = null;
}
ACTIONS.logout = async () => { await sb.auth.signOut(); S.user = null; await loadMine(); navigate('home'); };
ACTIONS['contact-again'] = () => { contactSent = false; footerSent = false; };

function afterLogin() {
  const next = authNext; authNext = null; authError = null;
  navigate(next || 'compte');
}
FORMS.login = async (d, form) => {
  const admin = form && form.dataset.mode === 'admin';
  const { data, error } = await sb.auth.signInWithPassword({ email: d.email.toLowerCase(), password: d.password });
  if (error) {
    authError = /confirm/i.test(error.message) ? 'Confirmez d’abord votre adresse email (lien reçu par email).' : 'Email ou mot de passe incorrect.';
    return;
  }
  S.user = data.user;
  // Le rôle est vérifié par la base (fonction whoami), jamais par l'interface seule
  const who = ok(await sb.rpc('whoami'));
  const staff = who && who.staff;
  if (admin) {
    if (!staff) { await sb.auth.signOut(); S.user = null; await loadMine(); authError = 'Ce compte n’est pas un compte administrateur.'; return; }
    window.location.assign('/manager/');
    return;
  }
  await loadMine();
  if (!S.customer && staff) { window.location.assign('/manager/'); return; }
  if (S.customer && S.customer.status !== 'active') { await sb.auth.signOut(); S.user = null; await loadMine(); authError = 'Ce compte est suspendu. Contactez FireTV.'; return; }
  afterLogin();
};
/* Champ en erreur (signalé et mis en avant, les autres saisies sont conservées) */
let badField = null;
function formHadError() { return !!(authError || profileError || pwError || newPwError); }
function formBadField() { return badField; }
const bad = (field, msg) => { badField = field; authError = msg; };
FORMS.register = async (d) => {
  badField = null; authError = null;
  if (!(d.firstName || '').trim()) return bad('rg-first', 'Le prénom est obligatoire.');
  if (!(d.lastName || '').trim()) return bad('rg-last', 'Le nom est obligatoire.');
  if (!(d.pseudo || '').trim()) return bad('rg-pseudo', 'Le pseudo est obligatoire.');
  if (!isEmail(d.email)) return bad('rg-email', 'Adresse e-mail invalide.');
  const pb = pwProblem(d.password); if (pb) return bad('rg-pw', pb);
  if (d.password !== d.password2) return bad('rg-pw2', 'Les deux mots de passe ne correspondent pas. Corrigez la confirmation.');
  if (!d.accept) return bad('rg-accept', 'Merci d’accepter les conditions.');
  const { data, error } = await sb.auth.signUp({
    email: d.email.toLowerCase(), password: d.password,
    options: { data: { first_name: d.firstName.trim(), last_name: d.lastName.trim(), phone: d.phone || '', pseudo: d.pseudo.trim() }, emailRedirectTo: `${location.origin}/compte` },
  });
  if (error) {
    const m = String(error.message || '');
    if (/registered|exists/i.test(m)) return bad('rg-email', 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous ou utilisez « Mot de passe oublié ».');
    if (/sending|smtp|confirmation email/i.test(m)) return bad('rg-email', 'L’e-mail de confirmation n’a pas pu être envoyé. Vérifiez votre adresse ou réessayez dans quelques minutes. Si le problème continue, contactez-nous sur WhatsApp.');
    if (/rate limit/i.test(m)) return bad('rg-email', 'Trop d’e-mails ont été envoyés en peu de temps. Réessayez dans quelques minutes.');
    authError = errMessage(error); return;
  }
  // Adresse déjà utilisée : Supabase renvoie un utilisateur sans identité et n'envoie aucun e-mail
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return bad('rg-email', 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous ou utilisez « Mot de passe oublié ».');
  }
  if (data.session) { S.user = data.user; await loadMine(); flash('success', 'Bienvenue ! Votre compte FireTV est créé.'); afterLogin(); return; }
  pendingEmail = d.email.toLowerCase(); resendInfo = null;
  navigate('verifier-email');
};
let resendInfo = null;
ACTIONS['resend-confirmation'] = async () => {
  if (!pendingEmail) { navigate('inscription'); return; }
  const { error } = await sb.auth.resend({ type: 'signup', email: pendingEmail, options: { emailRedirectTo: `${location.origin}/compte` } });
  resendInfo = error ? { ok: false, text: /rate limit|seconds/i.test(error.message || '') ? 'Merci de patienter un peu avant de redemander un e-mail.' : `L’e-mail n’a pas pu être renvoyé : ${errMessage(error)}` }
    : { ok: true, text: 'Un nouvel e-mail de confirmation vient d’être envoyé.' };
};
FORMS.forgot = async (d) => {
  if (!isEmail(d.email)) { authError = 'Adresse email invalide.'; return; }
  const { error } = await sb.auth.resetPasswordForEmail(d.email.toLowerCase(), { redirectTo: `${location.origin}/nouveau-mot-de-passe` });
  // Réponse neutre (on ne révèle pas si le compte existe) — sauf limite d'envoi ou panne d'envoi, qu'il faut signaler.
  if (error && /rate limit|seconds|sending|smtp/i.test(String(error.message || ''))) { authError = 'L’e-mail n’a pas pu être envoyé pour le moment. Patientez quelques minutes puis réessayez, ou contactez-nous sur WhatsApp.'; return; }
  forgotSent = true; authError = null;
};
FORMS['new-password'] = async (d) => {
  newPwError = null;
  if (d.password !== d.password2) { newPwError = 'Les deux mots de passe ne correspondent pas.'; return; }
  const pb = pwProblem(d.password); if (pb) { newPwError = pb; return; }
  const { error } = await sb.auth.updateUser({ password: d.password });
  if (error) { newPwError = errMessage(error); return; }
  flash('success', 'Mot de passe modifié. Vous êtes connecté.');
  const who = ok(await sb.rpc('whoami'));
  if (who && who.staff) { window.location.assign('/manager/'); return; }
  await loadMine(); navigate('compte');
};
FORMS.contact = async (d, form) => {
  if (!d.name || !d.body) throw new UserError('Merci d’indiquer votre nom et votre message.');
  if (!isEmail(d.email)) throw new UserError('Adresse email invalide.');
  ok(await sb.from('messages').insert({ customer_id: customer() ? S.customer.id : null, name: d.name.slice(0, 120), email: d.email.slice(0, 160), subject: (d.subject || '').slice(0, 160) || null, body: d.body.slice(0, 4000) }));
  if (form && form.dataset.where === 'footer') footerSent = true; else contactSent = true;
};
/* Paiement PCS : la consigne « photo du ticket » n'apparaît que si PCS est choisi */
function syncPcsNotes(root) {
  root.querySelectorAll('select[data-pcs]').forEach((sel) => {
    const note = sel.closest('form') && sel.closest('form').querySelector('.pcs-note');
    if (note) note.hidden = !isPcs(sel.value);
  });
}
document.addEventListener('change', (ev) => { if (ev.target.matches && ev.target.matches('select[data-pcs]')) syncPcsNotes(ev.target.closest('form') || document); });

/* « Demande envoyée » : enregistrée dès que le client ouvre WhatsApp (ou Snapchat) avec sa commande */
document.addEventListener('click', (ev) => {
  const a = ev.target.closest && ev.target.closest('[data-order-send]');
  if (!a || !a.dataset.orderSend) return;
  const number = a.dataset.orderSend; const email = a.dataset.orderEmail || null;
  if (guestSent && guestSent.number === number && guestSent.sent) return;
  const mine = S.myOrders.find((x) => x.number === number);
  if (mine && mine.requestSentAt) return;
  sb.rpc('mark_request_sent', { p_number: number, p_email: email }).then(async ({ data, error }) => {
    if (error) return;
    if (guestSent && guestSent.number === number) guestSent.sent = true;
    if (mine) { mine.requestSentAt = data || new Date().toISOString(); await loadMine().catch(() => {}); }
    scheduleRender();
  }).catch(() => {});
});

/* « Envoyer ma demande » : la commande est enregistrée, marquée « Demande envoyée », puis WhatsApp s'ouvre avec le message prérempli.
   Même onglet : fonctionne sur iPhone, Android et dans les navigateurs intégrés (Snapchat, Instagram, TikTok) qui bloquent les fenêtres. */
async function markSent(number, email, text) {
  const url = whatsappOrderUrl(text);
  if (!url) return '';
  try { await sb.rpc('mark_request_sent', { p_number: number, p_email: email }); } catch { /* la redirection ne dépend pas de ce marquage */ }
  return url;
}
function openWhatsapp(url) { if (url) setTimeout(() => { window.location.assign(url); }, 60); }
/* Commande sans compte : la confirmation reste affichée au retour de WhatsApp (bouton « retour ») */
const GUEST_KEY = 'firetv-guest-sent';
function saveGuestSent() { try { window.sessionStorage.setItem(GUEST_KEY, JSON.stringify(guestSent)); } catch { /* indisponible */ } }
try { const g = JSON.parse(window.sessionStorage.getItem(GUEST_KEY) || 'null'); if (g && S.route[0] === 'sans-compte' && S.route[1] === g.slug) guestSent = g; } catch { /* indisponible */ }

FORMS.checkout = async (d, form) => {
  const offer = S.offers.find((x) => x.slug === form.dataset.slug);
  if (!d.accept) { authError = 'Merci d’accepter les conditions.'; return; }
  if (!d.deviceId || !d.player) { authError = 'Indiquez votre appareil et l’application souhaitée.'; return; }
  authError = null;
  const o = ok(await sb.rpc('create_order', { p_offer_id: offer.id, p_note: d.note || null, p_payment_method: d.paymentMethod || null, p_device_id: d.deviceId, p_player: d.player }));
  await loadMine();
  const mine = S.myOrders.find((x) => x.number === o.number);
  const text = accountOrderText(mine || { number: o.number, offerName: offer.name, durationLabel: offer.durationLabel, amountCents: offer.priceCents, paymentMethod: d.paymentMethod, player: d.player, customerNote: d.note });
  const url = await markSent(o.number, null, text);
  flash('success', `Commande ${o.number} enregistrée.`);
  navigate(`commande:${o.number}`);
  openWhatsapp(url);
};
FORMS['guest-order'] = async (d, form) => {
  badField = null; authError = null;
  const o = activeOffers().find((x) => x.slug === form.dataset.slug);
  if (!o) throw new UserError('Cette offre n’est plus disponible.');
  if (!(d.pseudo || '').trim()) return bad('gu-pseudo', 'Le pseudo est obligatoire.');
  if (!isEmail(d.email)) return bad('gu-email', 'Adresse e-mail invalide.');
  if (!d.deviceId) return bad('gu-device', 'Indiquez votre appareil.');
  if (!d.player) return bad('gu-player', 'Indiquez l’application souhaitée.');
  if (!d.accept) return bad('gu-accept', 'Merci d’accepter les conditions.');
  const dev = findBy(S.devices, d.deviceId);
  const r = ok(await sb.rpc('create_guest_order', {
    p_offer_id: o.id, p_pseudo: d.pseudo.trim(), p_email: d.email.toLowerCase(), p_phone: d.phone || '',
    p_device_id: d.deviceId, p_player: d.player, p_payment_method: d.paymentMethod || null, p_note: d.note || '', p_accept: !!d.accept,
  }));
  guestSent = { slug: o.slug, number: r.number, email: d.email.toLowerCase(), paymentMethod: d.paymentMethod || '', sent: false,
    text: orderWhatsappText({ number: r.number, offerName: o.name, durationLabel: o.durationLabel, amountCents: o.priceCents, deviceName: dev ? dev.name : '', player: d.player, paymentMethod: d.paymentMethod, pseudo: d.pseudo.trim(), email: d.email.toLowerCase(), phone: (d.phone || '').trim(), note: (d.note || '').trim() }) };
  const url = await markSent(r.number, guestSent.email, guestSent.text);
  if (url) guestSent.sent = true;
  saveGuestSent();
  window.scrollTo(0, 0);
  openWhatsapp(url);
};
FORMS.profile = async (d) => {
  profileError = null;
  if (!d.firstName || !d.lastName) { profileError = 'Nom et prénom sont obligatoires.'; return; }
  if (!(d.pseudo || '').trim()) { profileError = 'Le pseudo est obligatoire.'; return; }
  ok(await sb.rpc('update_my_profile', { p_first: d.firstName, p_last: d.lastName, p_phone: d.phone || '', p_pseudo: d.pseudo.trim() }));
  await loadMine(); flash('success', 'Informations mises à jour.');
};
FORMS.password = async (d) => {
  pwError = null;
  const c = customer();
  const check = await sb.auth.signInWithPassword({ email: c.email, password: d.current });
  if (check.error) { pwError = 'Mot de passe actuel incorrect.'; return; }
  if (d.password !== d.password2) { pwError = 'Les deux mots de passe ne correspondent pas.'; return; }
  const pb = pwProblem(d.password); if (pb) { pwError = pb; return; }
  const { error } = await sb.auth.updateUser({ password: d.password });
  if (error) { pwError = errMessage(error); return; }
  flash('success', 'Mot de passe modifié.');
};

/* ---------- Démarrage ---------- */
async function boot() {
  if (!sb) { bootProblem('Connexion impossible', 'La bibliothèque Supabase n’a pas pu être chargée. Vérifiez votre connexion puis rechargez la page.'); return; }
  if (!CONFIG_OK) { bootProblem('Site pas encore configuré', 'Le fichier config.js contient encore les valeurs d’exemple : renseignez l’URL et la clé publique de votre projet Supabase, puis redéployez.'); return; }
  // Filet de sécurité : si la base ne répond pas, le site s'affiche quand même au bout de 8 s
  const watchdog = setTimeout(() => { if (!S.ready) { S.ready = true; render(); flash('error', 'La base de données ne répond pas. Réessayez dans un instant.'); } }, 8000);
  sb.auth.onAuthStateChange((event, session) => {
    S.user = session ? session.user : null;
    if (event === 'PASSWORD_RECOVERY') { S.route = ['nouveau-mot-de-passe']; }
    // Appels Supabase différés : jamais directement dans ce rappel (risque de blocage de la session)
    if (S.ready && (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'PASSWORD_RECOVERY')) setTimeout(() => loadMine().then(render).catch(fail), 0);
  });
  try {
    const { data } = await sb.auth.getSession();
    S.user = data.session ? data.session.user : null;
    await Promise.all([loadCatalog(), loadMine()]);
  } catch (e) { console.error(e); }
  clearTimeout(watchdog);
  if (!S.ready) { S.ready = true; render(); } else render();
  // Toujours arriver en haut de la page au chargement (pas de position de défilement restaurée)
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch { /* ignore */ }
  if (!location.hash) { window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0)); window.addEventListener('load', () => { if (window.scrollY < 400) window.scrollTo(0, 0); }, { once: true }); }
  // Données fraîches quand le client revient sur l'onglet
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') Promise.all([loadCatalog(), loadMine()]).then(scheduleRender).catch(() => {}); });
}
boot();
