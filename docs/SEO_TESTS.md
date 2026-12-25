# SEO_TESTS
| Test | Environnement | Résultat |
|---|---|---|
| JS désactivé : title, H1, canonical sur /, /offres, /comparatif, /aide | local (Chromium) | OK |
| JS activé : pas d'erreur JS ; titre/canonical conservés | local | OK pour le HTML ; **l'app n'a pas pu charger Supabase** (CDN/Supabase bloqués dans le bac à sable) → rendu complet non vérifié |
| Syntaxe app.js | node --check | OK |
| Lighthouse / Core Web Vitals | — | **Non mesuré** |
| Rich Results / validateur schema.org | — | **Non testé** (JSON-LD généré, syntaxe JSON valide) |
| Production (HTTPS, redirections, headers, sitemap soumis) | — | **Non testé** : accès impossible |
