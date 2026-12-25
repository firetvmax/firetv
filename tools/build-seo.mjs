// Prérendu SEO FireTV — usage : node tools/build-seo.mjs   (aucune dépendance)
// Génère /<route>/index.html (HTML complet avec titre, description, canonical, OG, JSON-LD et contenu lisible
// sans JavaScript), robots.txt et sitemap.xml. L'application continue de s'afficher par-dessus (même contenu, pas de camouflage).
// Aucun prix, avis, note ni nombre de clients n'est écrit ici : ces données viennent de Supabase et changent.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://www.firetvmax.store';
const WHATSAPP = '+33756841360';
const tpl = fs.readFileSync(path.join(ROOT, 'tools', 'index.source.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nav = [['/', 'Accueil'], ['/offres', 'Offres'], ['/appareils', 'Appareils compatibles'], ['/installation', 'Installation'], ['/comparatif', 'Comparatif des applications'], ['/aide', 'Aide'], ['/contact', 'Contact']];

const PAGES = [
  { p: '/', title: 'FireTV — Votre divertissement, partout', desc: 'FireTV : abonnements pour regarder vos programmes sur Smart TV, Fire TV Stick, Android, iPhone et iPad. Offres, guides d’installation pas à pas et assistance par WhatsApp.', h1: 'Votre divertissement, partout.', prio: '1.0',
    body: `<p>FireTV vous propose des abonnements à regarder sur Smart TV, Fire TV Stick, Android, iPhone, iPad et ordinateur. Vous choisissez une offre, vous passez commande par WhatsApp, puis vous recevez vos accès avec un guide d’installation.</p>
<h2>Comment ça marche</h2><ol><li>Choisissez votre offre et la durée qui vous convient.</li><li>Envoyez votre commande sur WhatsApp et effectuez le paiement avec l’équipe.</li><li>Recevez vos accès, installez l’application sur votre appareil en suivant le guide, et profitez.</li></ol>
<h2>Compatible avec vos écrans</h2><p>Smart TV, Fire TV Stick, téléphones et tablettes Android, iPhone et iPad. Consultez la liste des <a href="/appareils">appareils compatibles</a> avant de commander.</p>
<h2>Installation guidée</h2><p>Chaque appareil dispose de son guide pas à pas : retrouvez-les sur la page <a href="/installation">Installation</a>.</p>
<h2>Besoin d’aide ?</h2><p>Consultez l’<a href="/aide">aide</a> ou <a href="/contact">contactez-nous</a> : une question sur une offre, une commande ou une installation trouve une réponse rapide.</p>` },
  { p: '/offres', title: 'Nos offres — FireTV', desc: 'Découvrez les offres FireTV : durées et tarifs affichés clairement, commande par WhatsApp, accès fournis après paiement et guides d’installation inclus.', h1: 'Nos offres', prio: '0.9',
    body: `<p>Choisissez la formule qui vous correspond. Les durées et les tarifs en vigueur sont affichés sur cette page, et l’activation est suivie par notre équipe.</p><h2>Avant de commander</h2><ul><li>Vérifiez que votre <a href="/appareils">appareil est compatible</a>.</li><li>Choisissez votre application avec le <a href="/comparatif">comparatif</a>.</li><li>Les <a href="/installation">guides d’installation</a> vous accompagnent pas à pas.</li></ul>` },
  { p: '/appareils', title: 'Appareils compatibles — FireTV', desc: 'Appareils compatibles avec FireTV : Smart TV, Fire TV Stick, Android, iPhone et iPad. Vérifiez le vôtre avant de commander.', h1: 'Compatible avec vos écrans', prio: '0.8',
    body: `<p>Regardez sur l’appareil de votre choix, à la maison ou en déplacement : Smart TV, Fire TV Stick, téléphones et tablettes Android, iPhone et iPad. La liste détaillée est affichée sur cette page.</p><p>Une fois votre appareil identifié, ouvrez son <a href="/installation">guide d’installation</a>.</p>` },
  { p: '/installation', title: 'Installation — guides pas à pas — FireTV', desc: 'Guides d’installation FireTV pas à pas : choisissez votre appareil puis votre application, avec captures d’écran.', h1: 'Installation', prio: '0.8',
    body: `<p>Choisissez votre appareil et suivez le guide pas à pas. Si vous hésitez sur l’application à installer, lisez d’abord le <a href="/comparatif">comparatif Smarters Player Lite et iRON TV Max</a>.</p>` },
  { p: '/comparatif', title: 'Smarters Player Lite ou iRON TV Max : le comparatif — FireTV', desc: 'Smarters Player Lite ou iRON TV Max ? Comparez les deux applications pour choisir la plus adaptée à votre appareil.', h1: 'Comparatif des applications', prio: '0.7',
    body: `<p>Deux applications sont proposées pour utiliser votre accès.</p><h2>Smarters Player Lite</h2><p>Vous configurez votre accès directement dans l’application, avec les identifiants fournis. Plus de contrôle, mais un peu plus de saisie au premier lancement.</p><h2>iRON TV Max</h2><p>Vous activez l’application avec le code qui vous a été fourni. Généralement plus simple au premier lancement.</p><p>Le tableau détaillé est affiché sur cette page. Les fonctions disponibles dépendent de la source et de l’appareil.</p>` },
  { p: '/contenu', title: 'Contenu proposé — FireTV', desc: 'Univers et genres de contenus proposés avec les abonnements FireTV : films, séries, sport, jeunesse, documentaires.', h1: 'Contenu', prio: '0.6', body: `<p>Retrouvez sur cette page les univers et genres de contenus disponibles avec les abonnements FireTV. Le contenu disponible peut varier selon la source et l’appareil.</p>` },
  { p: '/aide', title: 'Aide et questions fréquentes — FireTV', desc: 'Aide FireTV : réponses aux questions fréquentes sur la commande, le paiement, l’installation et l’assistance.', h1: 'Aide', prio: '0.7', body: `<p>Retrouvez ici les réponses aux questions fréquentes sur la commande, le paiement, l’installation et l’assistance. Une question reste sans réponse ? <a href="/contact">Écrivez-nous</a>.</p>` },
  { p: '/contact', title: 'Contact — FireTV', desc: 'Contactez FireTV par WhatsApp ou Snapchat pour une question sur une offre, une commande ou une installation.', h1: 'Contact', prio: '0.6', body: `<p>Une question sur une offre, une commande ou une installation ? Écrivez-nous sur WhatsApp ou sur Snapchat (firetv.store).</p>` },
  { p: '/conditions', title: 'Conditions générales — FireTV', desc: 'Conditions générales de vente et d’utilisation de FireTV.', h1: 'Conditions', noindex: true, body: '<p>Conditions générales de FireTV.</p>' },
  { p: '/confidentialite', title: 'Politique de confidentialité — FireTV', desc: 'Politique de confidentialité de FireTV.', h1: 'Politique de confidentialité', noindex: true, body: '<p>Politique de confidentialité de FireTV.</p>' },
  { p: '/mentions-legales', title: 'Mentions légales — FireTV', desc: 'Mentions légales du site FireTV.', h1: 'Mentions légales', noindex: true, body: '<p>Mentions légales du site FireTV.</p>' },
];

const org = { '@context': 'https://schema.org', '@type': 'Organization', '@id': SITE + '/#organization', name: 'FireTV', url: SITE + '/', logo: SITE + '/img/logo-firetv.webp',
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: '+33 7 56 84 13 60', availableLanguage: ['fr'] }] };
const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'FireTV', inLanguage: 'fr-FR', publisher: { '@id': SITE + '/#organization' } };
const crumbs = (pg) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
  { '@type': 'ListItem', position: 2, name: pg.h1, item: SITE + pg.p }] });

function render(pg) {
  const url = SITE + (pg.p === '/' ? '/' : pg.p);
  const robots = pg.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const ld = [pg.p === '/' ? org : null, pg.p === '/' ? website : null, pg.p !== '/' ? crumbs(pg) : null,
    pg.p !== '/' ? { '@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#webpage', url, name: pg.title, description: pg.desc, inLanguage: 'fr-FR', isPartOf: { '@id': SITE + '/#website' } } : null].filter(Boolean);
  const head = `<title>${esc(pg.title)}</title>
<meta name="description" content="${esc(pg.desc)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FireTV">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(pg.title)}">
<meta property="og:description" content="${esc(pg.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/logo-firetv.webp">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(pg.title)}">
<meta name="twitter:description" content="${esc(pg.desc)}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}`;
  let html = tpl.replace(/<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>/, head);
  const menu = nav.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join(' · ');
  const inner = `<div id="seo-static" style="min-height:100vh;background:#06030b;color:#fff;font-family:system-ui,sans-serif;padding:24px;line-height:1.6"><header><a href="/" style="color:#fff"><img src="/img/logo-firetv.webp" alt="FireTV" width="160" height="51"></a><nav aria-label="Navigation principale" style="margin:12px 0">${menu}</nav></header><main id="contenu"><h1>${esc(pg.h1)}</h1>${pg.body}</main><footer style="margin-top:32px"><p>FireTV n’est pas affilié à Amazon. « Fire TV » est une marque d’Amazon.com, Inc. ou de ses filiales, citée ici uniquement pour indiquer la compatibilité des appareils.</p></footer></div>`;
  html = html.replace('<div id="app"><div style="min-height:100vh;background:#06030b"></div></div>', `<div id="app">${inner}</div>`);
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><p style="color:#fff;padding:24px">Le suivi de commande et l’espace client nécessitent JavaScript. Les pages d’information restent lisibles.</p></noscript>');
  return html;
}

for (const pg of PAGES) {
  const out = pg.p === '/' ? path.join(ROOT, 'index.html') : path.join(ROOT, pg.p.slice(1), 'index.html');
  if (pg.p !== '/') fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(pg));
}
const today = new Date().toISOString().slice(0, 10);
const urls = PAGES.filter((p) => !p.noindex);
// URLs dynamiques (offres, appareils, guides) : ajoutées par tools/gen-sitemap.mjs à partir de Supabase.
fs.writeFileSync(path.join(ROOT, 'sitemap-pages.json'), JSON.stringify(urls.map((p) => ({ loc: SITE + (p.p === '/' ? '/' : p.p), priority: p.prio })), null, 1));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) => `  <url><loc>${SITE}${p.p === '/' ? '/' : p.p}</loc><lastmod>${today}</lastmod><priority>${p.prio}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /manager\nDisallow: /compte\nDisallow: /commande\nDisallow: /commander\nDisallow: /commandes\nDisallow: /abonnements\nDisallow: /profil\nDisallow: /connexion\nDisallow: /inscription\nDisallow: /oubli\nDisallow: /sans-compte\nDisallow: /nouveau-mot-de-passe\nDisallow: /verifier-email\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('OK', PAGES.length, 'pages');
