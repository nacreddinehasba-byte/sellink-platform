// Envoi d'e-mails Sellink.
// - En production : API Resend (RESEND_API_KEY) — appel HTTP direct, aucune dépendance.
// - Sans clé (local, tests, démo) : l'e-mail est enregistré dans l'outbox
//   (`data/outbox.json` ou table `outbox` SQLite) et affiché dans les logs.
// Aucun e-mail n'est jamais perdu silencieusement : chaque envoi est tracé.
import { saveEmail } from "./persist";
import type { User } from "./store";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sellink-platform.vercel.app").replace(/\/$/, "");
const from = process.env.SELLINK_FROM_EMAIL || process.env.RESEND_FROM_EMAIL || "Sellink <no-reply@sellink.ma>";

export interface MailInput { to: string; subject: string; html: string; text: string; tag?: string }
export interface MailResult { ok: boolean; simulated: boolean; id?: string; error?: string }

export async function sendEmail(mail: MailInput): Promise<MailResult> {
  const redact=(v:string)=>v.replace(/token=[A-Za-z0-9_-]+/g,"token=[redacted]");
  const payload = { to: mail.to, subject: mail.subject, html: redact(mail.html), text: redact(mail.text), tag: mail.tag ?? "transactionnel", at: new Date().toISOString() };
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    const id = saveEmail({ ...payload, provider: "outbox" });
    console.info(`[email:outbox] ${mail.to} — ${mail.subject}`);
    return { ok: true, simulated: true, id };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      saveEmail({ ...payload, provider: "resend", status: res.status, error: data.message ?? "erreur" });
      console.error(`[email:error] ${res.status} ${data.message ?? ""}`);
      return { ok: false, simulated: false, error: data.message ?? `HTTP ${res.status}` };
    }
    saveEmail({ ...payload, provider: "resend", id: data.id });
    return { ok: true, simulated: false, id: data.id };
  } catch (e) {
    const error = e instanceof Error ? e.message : "réseau indisponible";
    saveEmail({ ...payload, provider: "resend", error });
    console.error(`[email:error] ${error}`);
    return { ok: false, simulated: false, error };
  }
}

/* ---------- Gabarits ---------- */
function layout(title: string, intro: string, rows: string, cta?: { label: string; href: string }, footer = "Sellink — marketplace commerciale du Maroc. Sellink ne détient pas les fonds des ventes.") {
  const button = cta ? `<p style="margin:26px 0"><a href="${cta.href}" style="background:#065F46;color:#fff;border-radius:999px;text-decoration:none;font-weight:700;padding:12px 20px;display:inline-block">${cta.label}</a></p>` : "";
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#F8FAFC;font-family:Inter,Arial,sans-serif;color:#0F172A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #E5E7EB;border-radius:18px;overflow:hidden">
<tr><td style="background:#0E3A34;padding:20px 24px;color:#fff"><span style="font-weight:800;font-size:18px">sel<span style="color:#047857">link</span></span></td></tr>
<tr><td style="padding:26px 24px">
<h1 style="margin:0 0 12px;font-size:20px;line-height:1.3">${title}</h1>
<p style="margin:0 0 16px;color:#334155;line-height:1.6">${intro}</p>
${rows}${button}
</td></tr>
<tr><td style="padding:16px 24px;background:#F8FAFC;border-top:1px solid #E5E7EB;color:#64748B;font-size:12px;line-height:1.5">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}
const lines = (items: [string, string][]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${items.map(([k, v]) => `<tr><td style="padding:6px 0;color:#64748B">${k}</td><td style="padding:6px 0;text-align:right;font-weight:700">${v}</td></tr>`).join("")}</table>`;
const plain = (title: string, items: [string, string][], link?: string) => [title, "", ...items.map(([k, v]) => `${k} : ${v}`), link ? `\n${link}` : ""].join("\n");
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));

/* ---------- E-mails transactionnels ---------- */
export function welcomeEmail(u: User) {
  const href = `${siteUrl}${u.role === "company" ? "/dashboard#publier" : "/missions"}`;
  const action = u.role === "company" ? "Publier ma première mission" : "Découvrir les missions";
  return {
    subject: "Bienvenue sur Sellink — inscription gratuite, commission après vente",
    html: layout(
      `Bienvenue ${esc(u.name.split("—")[0].trim())} 👋`,
      u.role === "company"
        ? "Votre compte entreprise est prêt. Publiez une mission gratuitement : vous ne payez la commission qu'après une vente confirmée (commission partagée)."
        : "Votre profil commercial est prêt. Postulez gratuitement aux missions : vous touchez votre part du montant confirmé après chaque vente.",
      lines([["Inscription", "0 MAD"], ["Publication / candidature", "0 MAD"], ["Commission", "commission après vente confirmée"]]),
      { label: action, href },
    ),
    text: plain(`Bienvenue ${u.name}`, [["Inscription", "0 MAD"], ["Commission", "commission après vente confirmée"]], href),
    tag: "bienvenue",
  };
}

export function verifyEmail(u: User, token: string) {
  const href = `${siteUrl}/api/auth/verify?token=${token}`;
  return {
    subject: "Confirmez votre adresse e-mail — Sellink",
    html: layout(
      "Confirmez votre adresse e-mail",
      "Un clic suffit pour sécuriser votre compte et recevoir les notifications de ventes et de paiements. Ce lien est valable 24 heures.",
      lines([["Compte", esc(u.email)], ["Validité", "24 heures"]]),
      { label: "Confirmer mon e-mail", href },
      "Si vous n'êtes pas à l'origine de cette inscription, ignorez cet e-mail.",
    ),
    text: plain("Confirmez votre adresse e-mail", [["Compte", u.email], ["Validité", "24 heures"]], href),
    tag: "verification",
  };
}

export function resetEmail(u: User, token: string) {
  const href = `${siteUrl}/reinitialiser?token=${token}`;
  return {
    subject: "Réinitialiser votre mot de passe — Sellink",
    html: layout(
      "Réinitialiser votre mot de passe",
      "Vous avez demandé un nouveau mot de passe. Ce lien expire dans une heure. Si vous ne l'avez pas demandé, aucune action n'est nécessaire.",
      lines([["Compte", esc(u.email)], ["Validité", "1 heure"]]),
      { label: "Choisir un nouveau mot de passe", href },
    ),
    text: plain("Réinitialiser votre mot de passe", [["Compte", u.email], ["Validité", "1 heure"]], href),
    tag: "reset",
  };
}

export function saleEmail(kind: "declared" | "confirmed" | "refused" | "disputed" | "payment-declared" | "paid", data: { to: string; saleTitle: string; amount: string; commission?: string; repShare?: string; platformShare?: string; link?: string }) {
  const link = data.link ?? `${siteUrl}/dashboard#paiements`;
  const rows: [string, string][] = [["Mission", esc(data.saleTitle)], ["Montant", data.amount]];
  if (data.commission) rows.push(["Commission", data.commission]);
  if (data.repShare) rows.push(["Part commercial votre part", data.repShare]);
  if (data.platformShare) rows.push(["Part Sellink la part Sellink", data.platformShare]);

  const map = {
    declared: {
      subject: `Vente déclarée à confirmer — ${data.amount}`,
      title: "Une vente attend votre confirmation",
      intro: "Un commercial a déclaré une vente sur Sellink. Confirmez-la ou refusez-la avec un motif sous 7 jours : sans réponse, le dossier passe en revue de litige, rien n'est confirmé automatiquement.",
      cta: "Confirmer la vente",
    },
    confirmed: {
      subject: `Vente confirmée — ${data.amount}`,
      title: "Votre vente est confirmée 🎉",
      intro: "L'entreprise a confirmé la vente. La commission est due sous 15 jours : votre part vous est versée par virement, Sellink perçoit la part Sellink.",
      cta: "Voir le suivi",
    },
    refused: {
      subject: `Vente refusée — ${data.amount}`,
      title: "La vente a été refusée",
      intro: "L'entreprise a refusé la vente avec un motif, visible dans votre tableau de bord. Si vous estimez la décision injustifiée, vous pouvez ouvrir un litige : Sellink instruit le dossier sous 10 jours ouvrés.",
      cta: "Voir le motif",
    },
    disputed: {
      subject: `Litige ouvert — ${data.amount}`,
      title: "Litige ouvert sur une vente",
      intro: "Un désaccord a été signalé sur cette vente. Sellink instruit le dossier sous 10 jours ouvrés avec les preuves des deux parties, puis documente sa décision. Aucun paiement n'est exigible pendant l'instruction.",
      cta: "Voir le dossier",
    },
    "payment-declared": {
      subject: `Paiement déclaré — ${data.amount}`,
      title: "L'entreprise a déclaré le virement",
      intro: "Confirmez la réception du paiement dès qu'il apparaît sur votre compte : c'est cette confirmation qui clôture le dossier.",
      cta: "Confirmer la réception",
    },
    paid: {
      subject: `Paiement confirmé — ${data.amount}`,
      title: "Paiement clôturé",
      intro: "Le commercial a confirmé la réception du virement. Le dossier est terminé, l'historique reste disponible et exportable en CSV.",
      cta: "Voir mes paiements",
    },
  } as const;
  const m = map[kind];
  return { subject: m.subject, html: layout(m.title, m.intro, lines(rows), { label: m.cta, href: link }), text: plain(m.title, rows, link), tag: `vente-${kind}` };
}
