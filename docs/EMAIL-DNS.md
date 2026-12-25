# E-mail — délivrabilité (SPF, DKIM, DMARC)

L'application envoie les e-mails transactionnels (bienvenue, vérification, réinitialisation, étapes
de vente) via Resend si `RESEND_API_KEY` est défini ; sinon les messages partent dans une **outbox
locale** consultable et rien n'est réellement envoyé. Aucun échec n'est silencieux.

Tant que le domaine n'est pas authentifié, Gmail et Outlook classent les messages en indésirables :
c'est le premier motif de « je n'ai jamais reçu le lien de vérification ».

## Diagnostic

```bash
node scripts/email-dns.mjs                    # affiche les enregistrements à créer
node scripts/email-dns.mjs --check            # interroge réellement le DNS
SELLINK_MAIL_DOMAIN=exemple.ma node scripts/email-dns.mjs --check
```

## Enregistrements à créer (exemple avec Resend)

| Type | Nom | Valeur | Rôle |
|---|---|---|---|
| TXT | `@` | `v=spf1 include:_spf.resend.com ~all` | autorise Resend à envoyer pour le domaine. **Un seul SPF par domaine** : fusionnez-le si un SPF existe déjà |
| TXT | `resend._domainkey` | `v=DKIM1; k=rsa; p=<clé publique Resend>` | signature DKIM : sans elle, la mise en indésirable est quasi certaine |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc@domaine; adkim=s; aspf=s` | politique DMARC, en observation d'abord |
| CNAME | `resend._domainkey` (variante) | fourni par Resend | certains comptes utilisent un CNAME au lieu d'un TXT : suivre le tableau de bord |

Le sélecteur exact et la clé publique se copient depuis **Resend → Domains → DNS records** : ne les
inventez pas, un DKIM invalide est pire que pas de DKIM.

## Vérification réelle

1. Envoyez-vous un e-mail depuis l'application (inscription avec une adresse réelle).
2. Ouvrez le message reçu → « Afficher l'original » / « Afficher les en-têtes ».
3. Cherchez `Authentication-Results` : `spf=pass`, `dkim=pass`, `dmarc=pass`.
4. Tant que `p=none`, surveillez les rapports `rua` ; passez à `p=quarantine` quand ils sont propres.

## Réglages applicatifs

| Variable | Rôle |
|---|---|
| `RESEND_API_KEY` | active l'envoi réel (sinon outbox locale) |
| `RESEND_FROM_EMAIL` ou `EMAIL_FROM` | adresse d'expédition, sur le domaine authentifié |
| `SELLINK_MAIL_DOMAIN` | domaine analysé par le script de diagnostic |
| `DKIM_SELECTOR` | sélecteur DKIM (par défaut `resend`) |
| `DMARC_POLICY` | politique proposée par le script (`p=none` par défaut) |

Ce que je ne peux pas vérifier à ta place : la réputation d'expéditeur, les taux de plainte, et
l'arrivée réelle en boîte de réception. Cela se mesure après envoi, depuis plusieurs fournisseurs.
