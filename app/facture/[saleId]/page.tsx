import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Printer, ShieldCheck, ArrowLeft } from "lucide-react";
import { db, dbReady, sessionUserFromCookies, isAdminUser } from "@/lib/server";
import { fmtMAD } from "@/lib/store";

// Reçu de vente imprimable (Ctrl+P → PDF). Document interne de réconciliation :
// il n'a pas de valeur fiscale et le dit explicitement.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reçu de vente",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ saleId: string }> }) {
  await dbReady();
  const { saleId } = await params;
  const me = await sessionUserFromCookies();
  if (!me) redirect("/connexion?next=/dashboard");

  const d = db();
  const sale = d.sales.find((s) => s.id === saleId);
  const allowed = sale && (sale.companyId === me.id || sale.repId === me.id || isAdminUser(me));
  if (!sale || !allowed) {
    return (
      <div className="container-x py-14 max-w-xl">
        <div className="card p-8 text-center">
          <h1 className="text-2xl font-extrabold">Reçu indisponible</h1>
          <p className="text-slate-600 mt-2">
            Ce reçu n'existe pas ou ne vous concerne pas. Seules les deux parties d'une vente (et
            l'administration) peuvent l'ouvrir.
          </p>
          <Link href="/dashboard" className="btn btn-p mt-5">Retour au tableau de bord</Link>
        </div>
      </div>
    );
  }

  const company = d.users.find((u) => u.id === sale.companyId);
  const rep = d.users.find((u) => u.id === sale.repId);
  const mission = d.missions.find((m) => m.id === sale.missionId);
  const iAmCompany = sale.companyId === me.id;
  const dueTo = iAmCompany ? "commercial indépendant" : "Sellink et l'entreprise";

  const rows: [string, string][] = [
    ["Référence de virement", sale.ref ?? `SLK-${sale.createdAt.slice(0, 4)}`],
    ["Mission", sale.missionTitle],
    ["Entreprise", company?.name ?? "—"],
    ["Commercial", rep?.name ?? sale.repName],
    ["Référence client", sale.clientRef],
    ["Date de déclaration", new Date(sale.createdAt).toLocaleDateString("fr-FR")],
    ...(sale.confirmedAt ? [["Date de confirmation", new Date(sale.confirmedAt).toLocaleDateString("fr-FR")] as [string, string]] : []),
    ["Statut de la vente", sale.status],
    ["Statut du paiement", sale.paymentStatus],
    ["Qui paie la commission", sale.commissionPayer],
  ];

  return (
    <div className="container-x py-8 max-w-3xl print:py-0">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link href="/dashboard" className="btn btn-o !py-2 text-sm"><ArrowLeft size={15} />Tableau de bord</Link>
        <p className="text-xs text-slate-500">Ctrl+P (ou Partager → Imprimer) enregistre ce reçu en PDF.</p>
      </div>

      <article className="card p-7 sm:p-10 mt-4 print:border-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-[#0A1128]">Sellink</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">Marketplace commerciale — Maroc</p>
          </div>
          <div className="text-end">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Reçu de vente</p>
            <p className="text-lg font-extrabold tabular-nums mt-1">{sale.ref ?? "—"}</p>
          </div>
        </header>

        <h1 className="text-xl font-extrabold mt-6">{sale.missionTitle}</h1>
        <p className="text-sm text-slate-600 mt-1">
          Vente déclarée par <b>{sale.repName}</b>
          {mission ? <> sur la mission publiée par <b>{company?.name}</b></> : null}.
        </p>

        <dl className="divide-y divide-slate-100 mt-6">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap justify-between gap-3 py-2.5">
              <dt className="text-sm text-slate-500">{k}</dt>
              <dd className="text-sm font-semibold text-slate-900 text-end">{v}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-6 rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Montants</p>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">Montant de la vente</span><b className="tabular-nums">{fmtMAD(sale.amount)}</b></div>
            <div className="flex justify-between"><span className="text-slate-600">Commission totale (10 %)</span><b className="tabular-nums">{fmtMAD(sale.commissionTotal)}</b></div>
            <div className="flex justify-between"><span className="text-slate-600">Part du commercial (7 %)</span><b className="tabular-nums">{fmtMAD(sale.repShare)}</b></div>
            <div className="flex justify-between"><span className="text-slate-600">Part Sellink (3 % HT)</span><b className="tabular-nums">{fmtMAD(sale.platformShare)}</b></div>
            {sale.vatAmount !== undefined && <div className="flex justify-between"><span className="text-slate-600">TVA 20 % sur la part Sellink</span><b className="tabular-nums">{fmtMAD(sale.vatAmount)}</b></div>}
            {sale.totalDue !== undefined && <div className="flex justify-between"><span className="text-slate-600">Total commission à transférer</span><b className="tabular-nums">{fmtMAD(sale.totalDue)}</b></div>}
            <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
              <span className="font-bold">{iAmCompany ? "À verser au commercial" : "À recevoir"}</span>
              <b className="tabular-nums text-[#2563EB]">{fmtMAD(sale.repShare)}</b>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Paiement par virement sous 15 jours après confirmation ({dueTo}). Indiquez la référence{" "}
            <b>{sale.ref ?? "—"}</b> dans le libellé du virement.
          </p>
        </section>

        {sale.evidence ? (
          <section className="mt-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Preuve déclarée</p>
            <p className="text-sm text-slate-700 mt-1">{sale.evidence}</p>
            {sale.evidenceName && <p className="text-xs text-slate-500 mt-1">Pièce jointe : {sale.evidenceName}</p>}
          </section>
        ) : null}

        <footer className="mt-8 border-t border-slate-200 pt-4 flex flex-wrap items-start gap-2 text-xs text-slate-500">
          <ShieldCheck size={14} className="shrink-0 mt-0.5 text-slate-400" />
          <p className="flex-1 min-w-56">
            Document interne de réconciliation entre les parties. <b>Il ne constitue pas une facture
            fiscale</b> : Sellink n'encaisse pas les fonds et ne facture pas cette vente. Conservé par
            les deux parties et par Sellink en cas de litige (médiation sous 10 jours ouvrés).
            {company?.ice ? ` ICE entreprise : ${company.ice}.` : ""}
            {company?.rc ? ` RC : ${company.rc}.` : ""}
          </p>
        </footer>
      </article>

      <div className="flex justify-center mt-6 print:hidden">
        <Printer size={14} className="text-slate-400" />
        <p className="text-xs text-slate-500 ms-2">Version imprimable — aucune donnée n'est envoyée à un service tiers.</p>
      </div>
    </div>
  );
}
