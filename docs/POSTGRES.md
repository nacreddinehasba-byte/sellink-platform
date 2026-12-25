# PostgreSQL — mise en service

Sellink fonctionne **sans base externe** (SQLite natif de Node, fichier `data/sellink.sqlite`).
PostgreSQL devient utile dès que l'application tourne sur **plusieurs instances** (Vercel, plusieurs
conteneurs) : sans lui, chaque instance a son propre fichier, donc son propre état.

## Comment c'est branché

L'application lit son état de façon synchrone (`db()` renvoie directement l'objet en mémoire, utilisé
dans 26 endroits, dont des composants serveur). Un client PostgreSQL étant asynchrone, le brancher
« en direct » aurait imposé de réécrire tous ces appels. Le choix retenu est donc :

| Étape | Comportement |
|---|---|
| Démarrage | `dbReady()` interroge la table `sellink_state`. Si un état existe, il **remplace** l'état local. |
| Lecture | Mémoire (source de vérité de l'instance), donc aucune latence ajoutée. |
| Écriture | L'état local est écrit immédiatement (SQLite), puis **répliqué** vers PostgreSQL après 300 ms de regroupement. |
| Panne PostgreSQL | Journalisée, visible dans `/api/health`, **l'application continue** avec le stockage local. |

Conséquence à connaître : avec plusieurs instances, la cohérence est **à quelques secondes près**
(dernier écrivain gagnant, colonne `revision` incrémentale). Ce n'est pas un problème pour un
marketplace (missions, candidatures, ventes), mais c'est écrit noir sur blanc plutôt que caché.

Une réécriture complète en asynchrone (une vraie base relationnelle : tables `users`, `missions`,
`sales`…) reste la cible pour un volume important. Le schéma Prisma existe déjà (`prisma/schema.prisma`).

## Mise en route (5 minutes avec Neon ou Supabase)

1. Créer une base PostgreSQL et récupérer l'URL de connexion (`postgres://…?sslmode=require`).
2. Renseigner la variable d'environnement :
   ```bash
   DATABASE_URL="postgres://user:pass@host/db?sslmode=require"
   ```
3. Créer la table :
   ```bash
   npm run db:migrate
   ```
4. Si vous avez déjà des données locales à conserver :
   ```bash
   npm run db:import      # pousse data/sellink.sqlite vers PostgreSQL
   ```
5. Vérifier :
   ```bash
   npm run db:status      # révision, taille, date de mise à jour distantes
   curl -s localhost:3000/api/health | jq .storage.postgres
   ```

`/api/health` expose : `enabled`, `state` (`off`/`ok`/`error`), `error`, `lastFlushAt`, `revision`.
Sans `DATABASE_URL`, `state` vaut `off` et rien ne change.

## Variables

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | active la réplication (sans elle : stockage local) |
| `PG_NO_SSL=1` | désactive TLS (base locale uniquement) |
| `PG_POOL_MAX` | taille du pool (3 par défaut : une instance Vercel n'a pas besoin de plus) |

## Vérification réelle (sans base à installer)

Le chemin PostgreSQL est testé de bout en bout avec **PGlite** (PostgreSQL compilé en WebAssembly)
exposé sur un port TCP compatible avec le protocole `pg` :

```bash
npm run build
npm run test:pg
```

Le test prouve, dans cet ordre :

1. l'application démarre avec `DATABASE_URL` et crée la table ;
2. une inscription est **répliquée** vers PostgreSQL (révision qui monte, horodatage) ;
3. **l'instance B, répertoire de données vide**, retrouve ce compte (hydratation réelle) ;
4. le mot de passe du compte importé fonctionne (l'état migré est complet).

Ce que ce test ne remplace pas : TLS, latence et coupures réseau d'une base distante, concurrence
entre plusieurs instances. Ces points demandent la vraie base.

Pour bricoler en local avec un PostgreSQL jetable : `npm run pg:dev`, puis
`DATABASE_URL="postgres://postgres@127.0.0.1:55432/postgres" PG_NO_SSL=1 npm start`.

## Ce qui n'est pas encore fait

- Vérification contre une base hébergée réelle (le test utilise PGlite : même protocole, autre moteur).
- Migration des fichiers joints (`data/uploads`) vers un stockage objet (S3/Supabase Storage) :
  aujourd'hui ils restent sur le disque de l'instance.
- Tables relationnelles normalisées + migrations versionnées (le document JSON reste la source).
- Verrou optimiste sur écriture concurrente entre instances.

Ces trois points sont nécessaires avant un trafic multi-instances sérieux, et sont écrits ici pour
ne pas les découvrir en production.
