# SEO_AUDIT — FireTV (état initial, ZIP _78)
Périmètre : fichiers livrés (ZIP _78). **Production (firetvmax.store) non auditée** : hôte bloqué depuis l'environnement de travail. Aucun score Lighthouse mesuré.

| Constat | Gravité | Cause |
|---|---|---|
| HTML initial identique sur toutes les routes, corps vide (« Activez JavaScript ») | Critique | SPA rendue côté navigateur uniquement |
| Un seul `<title>` / une seule description pour tout le site | Critique | fallback `/* → index.html` |
| Pas de robots.txt, pas de sitemap.xml | Élevée | absents |
| Pas de canonical, Open Graph, Twitter, JSON-LD | Élevée | absents |
| Pages privées (compte, commandes…) sans noindex | Moyenne | seul `/manager/*` avait X-Robots-Tag |
| Logo de l'écran « Comment ça marche » : texte « CANALPLOUS » | Moyenne (marque) | oubli du rebranding |
| Offres/appareils/guides chargés depuis Supabase après coup | Info | contenu dynamique : non prérendable sans données de production |
