# Sellink — API
- `GET /api/data` : vue publique + données privées de la session.
- `POST /api/auth/register|login|logout` : session cookie httpOnly.
- `POST /api/auth/reset` / `PUT /api/auth/reset` : jeton de réinitialisation.
- `POST /api/actions` `{type,...}` : publishMission, apply,
  decideApplication, sendMessage, markRead, toggleSaved, updateProfile,
  declareSale, decideSale, declarePayment, confirmPayment, inviteRep,
  markNotificationsRead, contact. Validation Zod, rôles vérifiés, 401/403/409.
- `GET /api/health`.

Actions ajoutées (master prompt Phase 1) : `missionStatus`
(publiée/en pause/fermée/archivée, propriétaire seulement), `editMission`,
`toggleSavedMission`, `exportData` (JSON de ses propres données),
`deleteAccount` (mot de passe requis, session effacée).
`GET /api/data` ne renvoie email/téléphone/ICE/RC que pour soi-même.
