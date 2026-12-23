# Sellink — Sécurité
Mots de passe scrypt, session HMAC httpOnly SameSite=Lax (+Secure sur
Vercel), validation serveur Zod, autorisation par rôle et propriété,
rate limiting, en-têtes (nosniff, DENY frame, referrer, permissions),
aucun identifiant démo publié, aucun secret dans le dépôt, RLS Supabase
préparée. À faire avant public : SESSION_SECRET fort, Supabase, relecture
juridique marocaine (loi 09-08/CNDP), vérification ICE/RC.

Ajouts 23/12 : champs privés (email/téléphone/ICE/RC) retirés des vues
publiques et des autres utilisateurs ; jeton reset corrigé (hash du jeton
envoyé, expiration 1 h) ; transitions d'état verrouillées (candidature
décidée, vente payée) ; export/suppression de compte authentifiés.
Reste : MFA, journaux structurés, sauvegardes testées, audit externe.
