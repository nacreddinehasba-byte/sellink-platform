"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Building2, KeyRound, LifeBuoy, PackageCheck, ShieldCheck, UserRound, Wallet } from "lucide-react";

/* Aide technique — statut en direct, guides pas à pas, ticket support.
   Le ticket part dans la même boîte que /contact (admin → Demandes support). */
const GUIDES: [typeof KeyRound, string, string[], string, string][] = [
  [KeyRound, "Je ne peux pas me connecter", [
    "Vérifiez l'e-mail exact et les majuscules du mot de passe.",
    "« Mot de passe oublié » sur Connexion : lien valable 1 heure, regardez les indésirables.",
    "Google/GitHub avec badge « Bientôt » = fournisseur non configuré sur cet environnement : utilisez e-mail + mot de passe.",
    "Passkey refusée : réessayez sur l'appareil où elle a été enregistrée (Paramètres → Sécurité).",
  ], "/connexion", "Aller à la connexion"],
  [ShieldCheck, "OAuth Google/GitHub et passkeys", [
    "Boutons Google/GitHub sur Connexion et Inscription, quand les identifiants fournisseur sont configurés.",
    "Compte existant avec le même e-mail : connectez-vous d'abord par mot de passe, puis liez le fournisseur dans Paramètres.",
    "Passkey : empreinte ou visage de votre appareil, aucun mot de passe envoyé au serveur.",
  ], "/parametres", "Paramètres & sécurité"],
  [Building2, "Publier une mission (entreprise)", [
    "Créez un compte entreprise gratuit, puis tableau de bord → « Publier une mission ».",
    "Produit, ville, client cible, conditions et territoire éventuel : tout est écrit avant candidature.",
    "Recevez les candidatures, choisissez, puis confirmez les ventes déclarées sous 7 jours.",
  ], "/connexion?next=%2Fdashboard%23publier", "Publier (connexion puis retour direct)"],
  [UserRound, "Candidater (commercial)", [
    "Filtrez les missions par ville et secteur ; les exemples sont étiquetés « démo ».",
    "Lisez les conditions, postulez avec un message court, suivez le statut au tableau de bord.",
    "Accepté : pipeline prospects anti-doublon, pitch WhatsApp et déclaration de vente avec preuve.",
  ], "/missions", "Voir les missions"],
  [PackageCheck, "Commander et suivre un COD", [
    "Depuis une mission : « Commander (COD) », formulaire en 1 clic, aucun paiement en ligne.",
    "Vous recevez une référence CMD-… : suivi public jusqu'à « livrée payée ».",
    "Paiement à la livraison au livreur ou à l'entreprise. Sellink ne détient aucun fonds.",
  ], "/commande/nouvelle?mission=demo-m1", "Essayer la commande démo"],
  [Wallet, "Paiement et commission", [
    "Vente déclarée avec preuve → confirmation entreprise sous 7 jours (silence = litige, pas d'auto-confirmation).",
    "Virement sous 15 jours après confirmation ; retour sous 14 jours annule la commission.",
    "Désaccord : preuves des deux parties, médiation sous 10 jours ouvrés.",
  ], "/paiement", "Règles de paiement"],
];

export default function Page() {
  const [health, setHealth] = useState<"…" | "ok" | "ko">("…");
  const [f, setF] = useState({ name: "", email: "", message: "", consent: false });
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/health").then(r => setHealth(r.ok ? "ok" : "ko")).catch(() => setHealth("ko"));
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/actions", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "contact", name: f.name, email: f.email, message: f.message,
          subject: "Assistance technique", accountType: "autre", consent: f.consent, website: "" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error ?? "Envoi impossible."); return; }
      setRef(d.reference ?? "");
    } catch { setErr("Envoi impossible : vérifiez votre connexion."); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-x py-10 sm:py-14">
      <p className="eyebrow">Support</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Aide technique</h1>
      <p className="text-slate-400 mt-3 max-w-2xl leading-relaxed">
        Guides pas à pas et ticket support. L'assistant (en bas à droite) répond d'abord avec la FAQ ;
        s'il ne sait pas, il vous propose de créer un ticket — même boîte, référence SUP-….
      </p>

      <div className="card p-5 mt-8 flex flex-wrap items-center gap-3" role="status">
        <span className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 grid place-items-center shrink-0"><Activity size={19} /></span>
        <div className="min-w-0">
          <p className="font-extrabold">État du service : {health === "…" ? "vérification…" : health === "ok" ? "disponible" : "incident signalé par l'API"}</p>
          <p className="text-sm text-slate-500">Contrôlé en direct via <code>/api/health</code>. Détail stockage/e-mails sur la page statut.</p>
        </div>
        <Link href="/statut" className="btn btn-o ms-auto">Page statut complète</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        {GUIDES.map(([Icon, title, steps, href, cta]) => (
          <article key={title} className="card card-hover p-6 flex flex-col">
            <h2 className="font-extrabold text-lg flex items-center gap-2.5">
              <span className="glass-icon glass-icon-accent w-10 h-10"><Icon size={19} /></span>{title}
            </h2>
            <ol className="mt-4 space-y-2.5 text-sm text-slate-400 leading-relaxed list-decimal ps-5 flex-1">
              {steps.map(s => <li key={s}>{s}</li>)}
            </ol>
            <Link href={href} className="btn btn-o mt-5 w-fit">{cta}</Link>
          </article>
        ))}
      </div>

      <section className="panel-dark p-6 sm:p-8 mt-8" aria-labelledby="ticket-h">
        <h2 id="ticket-h" className="font-extrabold text-xl text-white flex items-center gap-2.5">
          <LifeBuoy size={21} className="text-[#38BDF8]" />Créer un ticket support
        </h2>
        <p className="text-sm text-slate-400 mt-2 max-w-2xl">
          Décrivez la page, l'action et le message d'erreur exact. Le ticket arrive dans la boîte support de
          l'administration avec une référence SUP-…. Attente honnête : aucun délai de réponse garanti n'est affiché,
          l'équipe répond dès que possible. Pour un litige de vente, gardez les preuves dans le tableau de bord.
        </p>
        {ref ? (
          <p role="status" className="mt-5 rounded-xl border border-[#38BDF8]/50 bg-[#0B1226] px-4 py-3.5 font-bold">
            Ticket créé : <span className="text-[#7DD3FC]">{ref}</span>. Conservez cette référence pour tout suivi.
          </p>
        ) : (
          <form onSubmit={send} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 max-w-3xl">
            {err && <p role="alert" className="sm:col-span-2 text-sm font-semibold text-red-400">{err}</p>}
            <label>Nom<input required className="input mt-1.5" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
            <label>E-mail de réponse<input required type="email" className="input mt-1.5" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></label>
            <label className="sm:col-span-2">Problème<textarea required rows={4} className="input mt-1.5" placeholder="Page, action, message d'erreur exact…" value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></label>
            <label className="sm:col-span-2 flex gap-2 text-sm font-semibold text-slate-300">
              <input type="checkbox" required checked={f.consent} onChange={e => setF({ ...f, consent: e.target.checked })} />
              J'accepte le traitement de ces informations pour traiter ma demande.
            </label>
            <button type="submit" disabled={busy} className="btn btn-p w-fit">{busy ? "Envoi…" : "Envoyer le ticket"}</button>
          </form>
        )}
      </section>
    </div>
  );
}
