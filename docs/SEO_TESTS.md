# SEO_TESTS

| Test | Environnement | Résultat |
|---|---|---|
| JS désactivé : title, H1, canonical sur /, /offres, /comparatif, /aide | local (Chromium) | OK |
| JS activé, absence d'erreur, titre/canonical | local | HTML validé ; le bac à sable ne pouvait pas charger Supabase |
| Syntaxe app.js | local | OK |
| HTTPS et redirection firetvmax.store → www.firetvmax.store | production, 25/12/2026 | OK ; l’accueil charge et son H1 est présent |
| Pages publiques /offres et /appareils, rendu JavaScript | production, 25/12/2026 | OK ; H1 de niveau 1 sur les deux pages |
| Routes /offre/1-mois, /appareil/iphone-ipad, /guide/smarters-player-lite-apple | production, 25/12/2026 | HTTP 200 |
| Sitemap | production, 25/12/2026 | HTTP 200, 38 URL : 8 pages générales, 3 offres, 8 appareils, 19 guides |
| Robots et directives privées | production, 25/12/2026 | robots.txt autorise le crawl ; /manager/ et /compte renvoient X-Robots-Tag noindex, nofollow |\n| Routes inconnues / protections | production, 25/12/2026 | route inconnue et /supabase/secret.sql → 404 |
| En-têtes de sécurité | production, 25/12/2026 | X-Content-Type-Options nosniff présent ; HSTS et autres en-têtes configurés |
| Déploiement sitemap Railway | Railway production | SUCCESS, commit ce4c7c132d25e66dcd743da6c40eaa7e8d04f7fa |
| Lighthouse / Core Web Vitals | — | Non mesuré |
| Rich Results / validateur schema.org | — | Non vérifié dans un outil externe |
| Soumission sitemap Search Console / Bing | — | Non effectuée : aucune propriété FireTV connectée ou accessible dans les outils disponibles |
