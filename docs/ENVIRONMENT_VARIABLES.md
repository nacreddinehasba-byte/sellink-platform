# Sellink — Variables d'environnement
Voir `.env.example`. Essentielles production : `SESSION_SECRET`,
`DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (serveur).
Optionnelles : `RESEND_API_KEY`, `SELLINK_FROM_EMAIL` (ou `RESEND_FROM_EMAIL`), `NEXT_PUBLIC_SITE_URL`, Stripe (non activé),
`SELLINK_DEMO_PASSWORD`, `NEXT_PUBLIC_APP_URL`. Jamais de secret dans Git.
