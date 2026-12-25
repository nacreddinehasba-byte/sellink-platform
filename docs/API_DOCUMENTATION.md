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

## Assistant (chatbot v2)

- `POST /api/chat` `{ q }` → `{ question, intent, confidence, answer, links, suggestions }`.
  Moteur **déterministe** (pas de LLM) : normalisation FR/EN/Darija/AR, synonymes, tolérance
  aux fautes de frappe, extraction d'un montant (`20 000`, `20k`, chiffres arabo-indiens) et
  d'un lieu/secteur. 40 questions par minute et par IP. Aucune question n'est stockée.
- Le widget (`components/chatbot.tsx`) utilise le même moteur côté client : historique local
  (`localStorage`), indicateur de frappe, suggestions contextuelles, renvoi vers `/contact`
  (« Parler à un humain »), plein écran sur mobile et `aria-live`.

## Comptes, e-mails et preuves

- `POST /api/auth/register` : crée le compte, envoie bienvenue + vérification (jeton 24 h).
- `GET /api/auth/verify?token=` : confirme l'adresse (redirection `/parametres?email=verifie`) ;
  `POST /api/auth/verify` `{ token }` : variante JSON. Jeton à usage unique.
- `POST /api/auth/resend` : renvoie l'e-mail de vérification (3/heure, session requise).
- `POST /api/auth/reset` : envoie le lien de réinitialisation (1 h) ; `PUT /api/auth/reset`
  `{ token, password }` : change le mot de passe, jeton consommé.
- `POST /api/documents` (multipart `file`) : preuve de vente — session obligatoire, 5 Mo max,
  PDF/JPG/PNG vérifiés par magic bytes, SHA-256 conservé, 20 dépôts/heure.
- `GET /api/documents/[id]` : fichier visible par le propriétaire, l'entreprise de la vente
  ou l'admin ; `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`.

## Santé et transparence

- `GET /api/health` : `storage.driver` (`sqlite`/`file`), `storage.durable`, `email.provider`,
  volumétrie (comptes, missions publiées, ventes, documents), `uptime`.
- `/statut` (page publique, non indexée) : même informations, rendues côté serveur.
