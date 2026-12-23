# Sellink — Architecture et modules futurs

## Aujourd'hui (Sprint 01)
- Next.js App Router + TypeScript + Tailwind. API serveur dans `app/api/`
  (auth, actions, data), logique et stockage dans `lib/server.ts`.
- Auth : mots de passe hachés (scrypt), session cookie httpOnly signée.
- Sans `DATABASE_URL`, stockage JSON côté serveur (éphémère sur Vercel).
  Production réelle = Supabase PostgreSQL + `supabase/rls.sql`.
- Modèle : inscription gratuite, commission 10% après vente confirmée
  (7% commercial / 3% Sellink), paiement confirmé en deux étapes.

## Modules futurs (architecture seulement, pas de fausses versions)
| Module | Rôle prévu | Base déjà là |
|---|---|---|
| Sellink Match | Recommander commerciaux/missions | filtres + référentiels Prisma |
| Sellink Connect | Messagerie temps réel | conversations, notifications |
| Sellink Contract | Contrats de mission/commission signés | ventes, conditions |
| Sellink Performance | Statistiques ventes par commercial | table sales |
| Sellink Commission | Encaissement et reversement automatiques | calcul 10/7/3, statuts paiement |
| Sellink Admin | Modération, vérification ICE/RC, litiges | rôles, statuts litige |

Chaque module s'ajoutera comme routes API + tables dédiées, sans casser
les parcours existants. Aucun module n'est affiché dans l'interface tant
qu'il ne fonctionne pas réellement.
