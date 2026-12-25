// Sitemap complet = pages statiques + offres, appareils, guides publiés (lus dans Supabase avec la clé publique).
// Usage : node tools/gen-sitemap.mjs   (Node 18+, accès réseau à Supabase). Relancer après chaque ajout d'offre/guide.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8');
const url = cfg.match(/supabaseUrl:\s*'([^']+)'/)[1]; const key = cfg.match(/supabaseAnonKey:\s*'([^']+)'/)[1];
const SITE = 'https://www.firetvmax.store';
const get = async (q) => (await (await fetch(`${url}/rest/v1/${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })).json());
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'sitemap-pages.json'), 'utf8'));
const out = pages.map((p) => ({ loc: p.loc, priority: p.priority }));
for (const o of await get('offers?select=slug&status=eq.active')) if (o.slug) out.push({ loc: `${SITE}/offre/${encodeURIComponent(o.slug)}`, priority: '0.8' });
for (const d of await get('devices?select=slug&active=eq.true')) if (d.slug) out.push({ loc: `${SITE}/appareil/${encodeURIComponent(d.slug)}`, priority: '0.7' });
for (const g of await get('guides?select=slug&status=eq.published')) if (g.slug) out.push({ loc: `${SITE}/guide/${encodeURIComponent(g.slug)}`, priority: '0.7' });
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${out.map((p) => `  <url><loc>${p.loc}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join('\n')}\n</urlset>\n`);
console.log('sitemap.xml :', out.length, 'URL');
