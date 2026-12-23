# Sellink — Déploiement
GitHub `nacreddinehasba-byte/sellink-platform` → Vercel (Hobby) auto-deploy
sur push `main`. Vérifier après chaque push : `/`, `/api/health`,
`/api/data` en 200. Attention : `.gitignore` doit contenir `/data/` (pas
`data/`, qui masquerait `app/api/data`). Production réelle : brancher
Supabase (voir INTEGRATIONS.md) avant vrais utilisateurs.

État 23/12 : travail master-prompt Phase 1 **local seulement**, non poussé
(push refusé en approval, en attente du « push » de Naçr). Le live Vercel
reste la version précédente. Rollback : revert du commit puis push.
