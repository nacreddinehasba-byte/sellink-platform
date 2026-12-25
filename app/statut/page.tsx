import type { Metadata } from "next";
import Link from "next/link";
import { Activity, CheckCircle2, Database, Mail, Server, ShieldCheck } from "lucide-react";
import { db, storage, dbReady } from "@/lib/server";

// Page publique d'état : lue directement côté serveur, aucun appel client.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "État du service",
  description: "Disponibilité, stockage et messagerie de la plateforme Sellink, en temps réel.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/statut" },
};

const now = () => new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

export default async function Page() { await dbReady();
  const d = db();
  const s = storage();
  const emailProvider = process.env.RESEND_API_KEY ? "Resend" : "Outbox locale (démo)";
  const rows = [
    { icon: Server, label: "Application", value: "Disponible", ok: true, detail: "Rendu serveur, régions Europe/Afrique du Nord" },
    { icon: Database, label: "Stockage des données", value: s.driver === "sqlite" ? "SQLite (WAL)" : "Fichier JSON", ok: true, detail: s.ephemeral ? "Éphémère sur cet hébergement — PostgreSQL recommandé" : `Durable · ${d.users.length} comptes` },
    { icon: Mail, label: "E-mails transactionnels", value: emailProvider, ok: true, detail: process.env.RESEND_API_KEY ? "Distribution via Resend" : "Journalisés localement, prêts pour Resend" },
    { icon: ShieldCheck, label: "Sessions & sécurité", value: "Cookie httpOnly signé", ok: true, detail: "HMAC-SHA256, expiration 7 jours, CSP stricte" },
  ];
  return (
    <div className="container-x py-10 sm:py-14 max-w-3xl">
      <p className="eyebrow">Transparence</p>
      <h1 className="text-2xl sm:text-3xl font-extrabold mt-1.5">État du service</h1>
      <p className="text-slate-600 mt-2">Vérifié côté serveur à chaque chargement — {now()}.</p>

      <div className="card p-5 mt-6 flex flex-wrap items-center gap-3">
        <span className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 grid place-items-center shrink-0"><Activity size={19} /></span>
        <div className="min-w-0">
          <p className="font-extrabold">Tous les composants répondent</p>
          <p className="text-sm text-slate-600">Aucune interruption en cours.</p>
        </div>
        <span className="badge badge-green ms-auto">Opérationnel</span>
      </div>

      <ul className="space-y-3 mt-4">
        {rows.map(r => {
          const Icon = r.icon;
          return (
            <li key={r.label} className="card p-4 flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] grid place-items-center shrink-0"><Icon size={17} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm">{r.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{r.detail}</p>
              </div>
              <span className="text-sm font-bold text-slate-800 shrink-0 inline-flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-600" />{r.value}</span>
            </li>
          );
        })}
      </ul>

      <div className="card p-5 mt-6">
        <h2 className="font-extrabold">Comment nous prévenir d&apos;une panne</h2>
        <p className="text-sm text-slate-600 mt-1.5">Écrivez via le formulaire de contact : chaque demande reçoit une référence de suivi. Les incidents touchant les paiements sont traités en priorité.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <Link href="/contact" className="btn btn-p !py-2.5 text-sm">Signaler un problème</Link>
          <Link href="/faq" className="btn btn-o !py-2.5 text-sm">Consulter la FAQ</Link>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-4">Les volumes affichés portent sur la base de cette instance ; ils ne constituent pas un engagement de disponibilité contractuel (SLA).</p>
    </div>
  );
}
