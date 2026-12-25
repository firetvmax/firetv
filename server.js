const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname);
const port = Number(process.env.PORT || 3000);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2'
};
const shellRoutes = new Set([
  'home', 'offres', 'appareils', 'installation', 'contenu', 'comparatif', 'aide',
  'contact', 'conditions', 'confidentialite', 'mentions-legales', 'connexion',
  'inscription', 'oubli', 'sans-compte', 'commander', 'compte', 'abonnements',
  'commandes', 'commande', 'profil', 'nouveau-mot-de-passe', 'verifier-email',
  'programme-tv', 'actualites'
]);
const slugCache = new Map();
const CACHE_MS = 60_000;

function readSupabaseConfig() {
  const config = fs.readFileSync(path.join(root, 'config.js'), 'utf8');
  const url = config.match(/supabaseUrl:\s*'([^']+)'/)?.[1];
  const key = config.match(/supabaseAnonKey:\s*'([^']+)'/)?.[1];
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ''), key };
}
const supabase = readSupabaseConfig();

async function publishedSlugExists(table, slug, filterName, filterValue) {
  const cacheKey = `${table}:${slug}:${filterName}:${filterValue}`;
  const cached = slugCache.get(cacheKey);
  if (cached && cached.until > Date.now()) return cached.exists;
  if (!supabase) throw new Error('Public catalog configuration is unavailable');

  const query = new URLSearchParams({ select: 'slug', slug: `eq.${slug}`, [filterName]: `eq.${filterValue}`, limit: '1' });
  const response = await fetch(`${supabase.url}/rest/v1/${table}?${query}`, {
    headers: { apikey: supabase.key, Authorization: `Bearer ${supabase.key}` },
    signal: AbortSignal.timeout(4000)
  });
  if (!response.ok) throw new Error(`Catalog lookup failed (${response.status})`);
  const rows = await response.json();
  const exists = Array.isArray(rows) && rows.some((row) => row.slug === slug);
  slugCache.set(cacheKey, { exists, until: Date.now() + CACHE_MS });
  return exists;
}

async function isValidDynamicRoute(parts) {
  if (parts[0] === 'appareil' && parts.length >= 2 && parts.length <= 3) {
    return publishedSlugExists('devices', parts[1], 'active', 'true');
  }
  if (parts[0] === 'offre' && parts.length === 2) {
    return publishedSlugExists('offers', parts[1], 'status', 'active');
  }
  if (parts[0] === 'guide' && parts.length === 2) {
    return publishedSlugExists('guides', parts[1], 'status', 'published');
  }
  return false;
}

function sendFile(req, res, target, requestPath) {
  res.setHeader('Content-Type', types[path.extname(target).toLowerCase()] || 'application/octet-stream');
  if (requestPath === '/robots.txt' || requestPath === '/sitemap.xml') res.setHeader('Cache-Control', 'public, max-age=3600');
  else if (/\.(?:css|js)$/i.test(target)) res.setHeader('Cache-Control', target.endsWith('config.js') ? 'no-cache' : 'public, max-age=300');
  else if (target.startsWith(path.join(root, 'img') + path.sep)) res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
  else res.setHeader('Cache-Control', 'no-cache');
  if (/^\/(?:manager(?:\/|$)|connexion(?:\/|$)|inscription(?:\/|$)|oubli(?:\/|$)|sans-compte(?:\/|$)|compte(?:\/|$)|commande(?:\/|$)|commander(?:\/|$)|commandes(?:\/|$)|abonnements(?:\/|$)|profil(?:\/|$)|nouveau-mot-de-passe(?:\/|$)|verifier-email(?:\/|$))/.test(requestPath)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  res.writeHead(200);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(target).pipe(res);
}

http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Method not allowed');
  }

  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }

  const parts = pathname.split('/').filter(Boolean);
  const internalRoots = new Set(['.git', '.github', 'docs', 'supabase', 'tools', 'node_modules']);
  const internalFiles = new Set(['README.md', 'package.json', 'sitemap-pages.json']);
  if (parts.some((part) => part === '.' || part === '..' || part.startsWith('.') || internalRoots.has(part.toLowerCase())) ||
      internalFiles.has(parts.at(-1)) || /\.(?:md|sql|mjs|map|log|bak)$/i.test(parts.at(-1) || '')) {
    res.writeHead(404); return res.end('Not found');
  }

  if (pathname === '/index.html') {
    res.writeHead(301, { Location: '/' }); return res.end();
  }

  let target = path.resolve(root, `.${pathname}`);
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) {
    res.writeHead(404); return res.end('Not found');
  }
  try {
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  } catch {}
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return sendFile(req, res, target, pathname);

  if (parts[0] === 'manager') {
    const managerShell = path.join(root, 'manager', 'index.html');
    if (fs.existsSync(managerShell) && parts.length <= 3) return sendFile(req, res, managerShell, pathname);
  }

  if (shellRoutes.has(parts[0]) && parts.length <= 3) return sendFile(req, res, path.join(root, 'index.html'), pathname);

  if (['appareil', 'offre', 'guide'].includes(parts[0])) {
    try {
      if (await isValidDynamicRoute(parts)) return sendFile(req, res, path.join(root, 'index.html'), pathname);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    } catch (error) {
      console.error('Dynamic route validation failed:', error.message);
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '30' });
      return res.end('Temporarily unable to validate this page. Please retry.');
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}).listen(port, '0.0.0.0', () => console.log(`FireTV Max listening on ${port}`));
