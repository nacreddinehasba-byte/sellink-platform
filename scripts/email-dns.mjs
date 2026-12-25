#!/usr/bin/env node
// Diagnostic e-mail : vérifie la configuration d'envoi et les enregistrements DNS
// nécessaires (SPF, DKIM, DMARC) pour le domaine utilisé par Resend.
//
//   node scripts/email-dns.mjs                    # affiche ce qu'il faut créer
//   node scripts/email-dns.mjs --check            # interroge réellement le DNS (TXT)
//   SELLINK_MAIL_DOMAIN=exemple.ma node scripts/email-dns.mjs --check
//
// Sans réseau DNS, le script explique les enregistrements attendus et sort en code 0 :
// il ne casse jamais la CI.

import { promises as dns } from "node:dns";

const domainFrom = () => {
  if (process.env.SELLINK_MAIL_DOMAIN) return process.env.SELLINK_MAIL_DOMAIN;
  const from = process.env.EMAIL_FROM ?? process.env.RESEND_FROM ?? "";
  const m = from.match(/@([\w.-]+)/);
  return m ? m[1] : "sellink.ma";
};

const domain = domainFrom();
const selector = process.env.DKIM_SELECTOR ?? "resend";
const dmarcPolicy = process.env.DMARC_POLICY ?? "p=none";

const records = [
  {
    type: "TXT",
    name: `@ (${domain})`,
    value: "v=spf1 include:_spf.resend.com ~all",
    why: "Autorise les serveurs Resend à envoyer au nom du domaine. Un seul enregistrement SPF par domaine : fusionnez-le si vous en avez déjà un.",
  },
  {
    type: "TXT",
    name: `${selector}._domainkey.${domain}`,
    value: "v=DKIM1; k=rsa; p=<clé publique fournie par Resend>",
    why: "Signature DKIM : sans elle, Gmail et Outlook classent les messages en indésirables. La clé se copie depuis le tableau de bord Resend (Domains → DNS records).",
  },
  {
    type: "TXT",
    name: `_dmarc.${domain}`,
    value: `v=DMARC1; ${dmarcPolicy}; rua=mailto:dmarc@${domain}; adkim=s; aspf=s; pct=100`,
    why: "Politique DMARC. Commencez par p=none pour observer, puis passez à p=quarantine une fois les rapports propres.",
  },
  {
    type: "TXT",
    name: `resend._domainkey.${domain}`,
    value: "(variante si Resend fournit un sélecteur différent)",
    why: "Resend peut utiliser le sélecteur « resend » : vérifiez le nom exact dans le tableau de bord avant de créer l'enregistrement.",
  },
];

const check = process.argv.includes("--check");

async function lookupTxt(name) {
  try {
    const rows = await dns.resolveTxt(name);
    return rows.map((r) => r.join(""));
  } catch (err) {
    return { error: err.code ?? "réponse DNS indisponible" };
  }
}

function mask(value) {
  return value.length > 90 ? value.slice(0, 87) + "…" : value;
}

async function main() {
  console.log(`[mail] domaine analysé : ${domain}`);
  console.log(`[mail] expéditeur configuré : ${process.env.EMAIL_FROM ?? process.env.RESEND_FROM ?? "(non défini)"}`);
  console.log(`[mail] clé Resend : ${process.env.RESEND_API_KEY ? "présente" : "absente (outbox locale utilisée, rien n'est envoyé)"}`);
  console.log(`[mail] mode : ${check ? "vérification DNS réelle" : "affichage des enregistrements à créer"}\n`);

  for (const rec of records) {
    console.log(`• ${rec.type} ${rec.name}`);
    console.log(`  valeur : ${mask(rec.value)}`);
    console.log(`  pourquoi : ${rec.why}`);
    if (check) {
      const target = rec.name.startsWith("_dmarc") ? `_dmarc.${domain}` : rec.name.split(" ")[0].replace(/^@$/, domain);
      const found = await lookupTxt(target === "@" ? domain : target);
      if (Array.isArray(found)) {
        const relevant = found.filter((v) => /v=(spf|DKIM1|DMARC1)/i.test(v));
        console.log(relevant.length ? `  ✅ trouvé : ${mask(relevant.join(" | "))}` : "  ⚠️  aucune valeur SPF/DKIM/DMARC trouvée à ce nom");
      } else {
        console.log(`  ⚠️  DNS non interrogeable ici (${found.error}) — vérifiez depuis votre poste ou chez votre hébergeur DNS.`);
      }
    }
    console.log("");
  }

  console.log("Rappel : la délivrabilité se mesure, elle ne se déclare pas.");
  console.log("Après création des enregistrements, envoyez-vous un message de test depuis l'application,");
  console.log("puis vérifiez l'en-tête « Authentication-Results » du message reçu (spf=pass, dkim=pass, dmarc=pass).");
}

main().catch((err) => {
  console.error("[mail] échec inattendu :", err instanceof Error ? err.message : err);
  process.exit(1);
});
