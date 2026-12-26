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
  { p: '/offres', title: 'Offres FireTV : formules et durées', desc: 'Consultez les offres FireTV et leurs tarifs en vigueur. Vérifiez votre appareil, choisissez une application et retrouvez les étapes de commande.', h1: 'Nos offres', prio: '0.9',
    body: `<p>Les formules actuellement disponibles, leur durée et leur tarif sont indiqués sur les cartes de cette page. Les offres pouvant évoluer, appuyez-vous sur les informations affichées au moment de votre commande.</p>
<h2>Comment choisir une offre</h2><ol><li>Repérez la formule et la durée qui vous conviennent parmi les offres publiées.</li><li>Vérifiez que votre <a href="/appareils">appareil est compatible</a> et choisissez l’application adaptée avec le <a href="/comparatif">comparatif Smarters Player Lite et iRON TV Max</a>.</li><li>Suivez le parcours de commande indiqué. L’activation est suivie par l’équipe après validation du paiement.</li></ol>
<h2>Après la commande</h2><p>Une fois le paiement validé, vos accès sont fournis et les <a href="/installation">guides d’installation</a> vous accompagnent selon votre appareil et l’application choisie. Pour une question avant de commander, consultez l’<a href="/aide">aide</a> ou <a href="/contact">contactez FireTV</a>.</p>` },
  { p: '/appareils', title: 'Appareils compatibles avec FireTV', desc: 'Vérifiez les appareils compatibles avec FireTV : Smart TV, Fire TV Stick, Android, iPhone et iPad. La liste et les guides sont affichés sur le site.', h1: 'Compatible avec vos écrans', prio: '0.8',
    body: `<p>FireTV propose des parcours pour plusieurs types d’écrans : Smart TV, Fire TV Stick, téléphones et tablettes Android, iPhone et iPad. Consultez la liste détaillée affichée sur cette page pour vérifier votre appareil avant de choisir une offre.</p>
<h2>La compatibilité dépend de l’appareil et de l’application</h2><p>Les modèles et applications ne suivent pas tous le même parcours. Ouvrez la fiche de votre appareil pour voir les procédures publiées. Si votre modèle n’apparaît pas ou si vous hésitez, <a href="/contact">contactez l’équipe avant de commander</a>.</p>
<h2>Passer à l’installation</h2><p>Une fois votre appareil identifié, ouvrez les <a href="/installation">guides d’installation</a> et choisissez l’application qui correspond à votre accès. Vous pouvez d’abord consulter le <a href="/comparatif">comparatif des applications</a>.</p>` },
  { p: '/installation', title: 'Guides d’installation FireTV pas à pas', desc: 'Choisissez votre appareil et suivez le guide d’installation FireTV correspondant. Comparez Smarters Player Lite et iRON TV Max si vous hésitez.', h1: 'Installation', prio: '0.8',
    body: `<p>Les étapes d’installation varient selon l’appareil et l’application. Commencez par sélectionner votre appareil dans les procédures publiées sur cette page, puis suivez les étapes dans l’ordre et les captures d’écran disponibles.</p>
<h2>Le parcours d’installation</h2><ol><li>Identifiez votre appareil dans la <a href="/appareils">liste des appareils compatibles</a>.</li><li>Choisissez l’application associée à votre accès. Le <a href="/comparatif">comparatif Smarters Player Lite et iRON TV Max</a> explique les différences de configuration.</li><li>Ouvrez la procédure correspondante et suivez ses instructions. Utilisez les informations d’accès qui vous ont été communiquées pour votre commande.</li></ol>
<h2>Un problème pendant l’installation ?</h2><p>Vérifiez que vous suivez le guide du bon appareil et de la bonne application. Si l’accès ou une étape reste bloqué, consultez l’<a href="/aide">aide</a> ou <a href="/contact">écrivez à l’équipe</a> en indiquant votre appareil et l’étape concernée.</p>` },
  { p: '/comparatif', title: 'Smarters Player Lite ou iRON TV Max : comparatif', desc: 'Comparez Smarters Player Lite et iRON TV Max : méthode de configuration, saisie des accès et choix selon votre appareil.', h1: 'Comparatif des applications', prio: '0.7',
    body: `<p>FireTV propose deux applications pour utiliser l’accès associé à une offre. Elles n’ont pas le même parcours de configuration : le choix dépend notamment de votre appareil et des instructions reçues avec votre accès.</p>
<h2>Smarters Player Lite : saisir les informations d’accès</h2><p>La configuration se fait directement dans l’application avec les identifiants fournis. Ce parcours demande de renseigner les informations nécessaires au premier lancement.</p>
<h2>iRON TV Max : activation avec un code</h2><p>Le parcours présenté par FireTV utilise le code communiqué avec votre accès. Il peut être plus simple au premier lancement, selon l’appareil et la procédure publiée.</p>
<h2>Comment choisir ?</h2><p>Vérifiez d’abord quelle application est prévue pour votre offre et votre appareil. Les fonctions disponibles dépendent de l’application, de sa version, de l’appareil et de la source de contenu. Consultez ensuite le <a href="/installation">guide d’installation correspondant</a> ou <a href="/contact">demandez conseil à l’équipe</a>.</p>` },
  { p: '/contenu', title: 'Contenu et univers disponibles — FireTV', desc: 'Consultez les univers présentés avec les offres FireTV. Le contenu disponible peut varier selon la source et l’appareil.', h1: 'Contenu', prio: '0.6', body: `<p>Les univers et genres présentés sur cette page donnent un aperçu du contenu associé aux offres. La disponibilité peut varier selon la source et l’appareil ; vérifiez les informations de l’offre concernée avant de commander.</p><h2>Le rôle de l’application</h2><p>Smarters Player Lite et iRON TV Max sont des applications de lecture : le contenu affiché dépend de la source associée à l’accès et non du lecteur lui-même. Pour comprendre les différences de configuration, consultez le <a href="/comparatif">comparatif des applications</a>.</p><h2>Besoin de vérifier une offre ?</h2><p>Retrouvez les <a href="/offres">offres et informations actuellement publiées</a>, ou <a href="/contact">contactez l’équipe</a> si un détail n’est pas précisé.</p>` },
  { p: '/aide', title: 'Aide FireTV : commande et installation', desc: 'Trouvez de l’aide pour choisir une offre, vérifier un appareil, configurer votre application ou suivre les étapes d’installation FireTV.', h1: 'Aide', prio: '0.7', body: `<p>Cette page rassemble les réponses aux questions sur les offres, les appareils, les applications et l’installation. Les réponses détaillées publiées par l’équipe apparaissent plus bas.</p><h2>Avant de commander</h2><p>Consultez les <a href="/offres">offres en cours</a>, vérifiez votre modèle dans la liste des <a href="/appareils">appareils compatibles</a> et comparez <a href="/comparatif">Smarters Player Lite et iRON TV Max</a>.</p><h2>Après la commande</h2><p>Suivez le <a href="/installation">guide d’installation</a> correspondant à votre appareil et à l’application indiquée avec votre accès. Si une étape ne correspond pas à votre écran ou si l’accès ne fonctionne pas, notez l’appareil, l’application et le message affiché avant de <a href="/contact">contacter l’équipe</a>.</p>` },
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
