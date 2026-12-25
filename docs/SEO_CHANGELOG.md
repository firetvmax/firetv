# SEO_CHANGELOG
## _79
- Prérendu HTML des 11 pages publiques (tools/build-seo.mjs) : title, description, canonical, robots, OG/Twitter, JSON-LD (Organization, WebSite, BreadcrumbList, WebPage), contenu lisible sans JS, mention de non-affiliation Amazon.
- app.js : balises SEO mises à jour à chaque navigation (applySeo), noindex pour pages inconnues/légales vides ; titre des offres/appareils/guides depuis le H1.
- robots.txt, sitemap.xml (pages statiques) + tools/gen-sitemap.mjs (offres/appareils/guides depuis Supabase).
- _headers : X-Robots-Tag noindex sur pages privées ; types MIME robots/sitemap. _redirects : /index.html → / (301).
- Logo « CANALPLOUS » restant dans « Comment ça marche » remplacé par FireTV.
- Sauvegarde avant modifs : BACKUP_avant-seo_firetv-site-netlify_78.zip.
