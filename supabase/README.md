# Programme TV & Actualités — installation (Supabase)

Le site ne contacte **jamais** de service externe : il lit uniquement Supabase (`tv_guide()` et `actus_feed()`).
Une Edge Function (`sync-content`) remplit la base 2 fois par jour ou plus, avec les clés stockées côté serveur.
Sans clé ni flux configuré, les pages affichent « arrive bientôt » (aucune donnée inventée).

## 1. Base de données
Supabase → SQL Editor → exécuter `01_programme_actualites.sql` (idempotent, ne touche à aucune table existante).

## 2. Fonction de synchronisation
```
supabase functions deploy sync-content --no-verify-jwt
```
`--no-verify-jwt` : l'appel est protégé par `SYNC_SECRET` (en-tête `x-sync-secret`), pas par un JWT.

## 3. Secrets (Supabase → Edge Functions → Secrets, ou `supabase secrets set …`)
| Secret | Obligatoire | Rôle |
|---|---|---|
| `SYNC_SECRET` | oui (≥ 16 car.) | protège l'appel de la fonction |
| `TV_XMLTV_URL` | pour le Programme TV | URL d'un flux XMLTV **sous licence** (fournisseur à contracter) |
| `TV_XMLTV_AUTHORIZATION` | si le fournisseur l'exige | valeur de l'en-tête `Authorization` |
| `TV_CHANNELS` | non | liste d'ids XMLTV à conserver (séparés par des virgules) |
| `APISPORTS_KEY` | pour le sport | clé API-Sports (football, basket, rugby, MMA, F1) |
| `SPORTS_CONFIG` | non | JSON pour changer ligues/sports |
| `SPORTS_DAILY_BUDGET` | non (défaut 90) | plafond de requêtes/jour |
| `TMDB_READ_TOKEN` ou `TMDB_API_KEY` | non | sorties cinéma (licence commerciale + mention TMDB à valider) |
`SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` sont fournis automatiquement. Ne jamais les mettre dans le site.

## 4. Planification (SQL Editor)
```sql
create extension if not exists pg_cron; create extension if not exists pg_net;
select cron.schedule('sync-content', '*/30 * * * *', $$
  select net.http_post(
    url := 'https://<PROJET>.supabase.co/functions/v1/sync-content',
    headers := jsonb_build_object('x-sync-secret', '<SYNC_SECRET>'));
$$);
```
Toutes les 30 min la fonction ne rafraîchit que les sources « dues » : TV 12 h, sport 6 h (60 min si un événement est proche), cinéma 24 h.
Échec : nouvel essai après 30 min puis 120 min ; les dernières données valides restent affichées.

## 5. Premier test
`…/functions/v1/sync-content?dry=1&force=1` (avec l'en-tête `x-sync-secret`) : lit les sources sans écrire ; sans `dry=1` écrit. `?source=tv|sports|movies` cible une source.
L'état et la dernière erreur (secrets masqués) sont dans la table `sync_state`.

## 6. Logos de chaînes
Aucun logo n'est fourni (droits). Une fois autorisés, les déposer dans Storage et renseigner `tv_channels.logo_url`.

## 7. Manager — « Définir l'application » d'une commande
Exécuter une fois `02_application_commande.sql` (SQL Editor). Sur une commande en attente / payée / en préparation sans accès attribué, le bouton « Définir l'application » (ou « Changer l'application ») permet de choisir Smarters Player Lite ou iRON TV MAX ; l'accès du stock compatible (application + durée) est alors proposé pour la livraison.
