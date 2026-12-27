"use client";
import { useState } from "react";
import Link from "next/link";
import { Printer, Receipt } from "lucide-react";
import { useDB, Empty, Skeleton, fmtMAD } from "@/components/ui";
import { monthlyInvoice } from "@/lib/trust";

/** Facture mensuelle consolidée des commissions confirmées du mois.
 *  TVA 20 % sur la part Sellink (3 %) uniquement. Imprimable / PDF via le navigateur. */
export default function Page() {
  const { db } = useDB();
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  if (!db) return <div className="container-x py-14"><Skeleton /></div>;
  const me = db.users.find(u => u.id === db.session);
  if (!me) return (
    <div className="container-x py-14 max-w-md mx-auto">
      <Empty text="Connectez-vous pour voir votre facture mensuelle consolidée." cta="Se connecter" href="/connexion" />
    </div>
  );
  const inv = monthlyInvoice(db.sales, month);
  const isCompany = me.role === "company";

  return (
    <div className="container-x py-10 lg:py-14">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-wrap items-end gap-4 print:hidden">
          <div>
            <p className="eyebrow"><Receipt size={14} className="inline -mt-0.5" /> Facturation</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">Facture mensuelle consolidée</h1>
            <p className="text-slate-600 mt-2">Ventes confirmées du mois · 10 % = 7 % commercial + 3 % Sellink · TVA 20 % sur les 3 % uniquement.</p>
          </div>
          <div className="ms-auto flex flex-wrap gap-2 items-end">
            <label className="text-sm font-semibold">Mois
              <input type="month" className="input mt-1.5" value={month} onChange={e => setMonth(e.target.value)} />
            </label>
            <button className="btn btn-p min-h-11" onClick={() => window.print()}><Printer size={16} /> Imprimer / PDF</button>
          </div>
        </header>

        <section className="card p-6 sm:p-8 mt-7" aria-label={`Facture ${month}`}>
          <div className="flex flex-wrap justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <p className="font-extrabold text-lg">Sellink — récapitulatif {month}</p>
              <p className="text-sm text-slate-500 mt-1">{me.name} · {isCompany ? "Entreprise" : "Commercial indépendant"} · {me.city}</p>
            </div>
            <p className="text-sm font-bold text-slate-500">Réf. SLK-M-{month.replace("-", "")}-{me.id.slice(0, 6).toUpperCase()}</p>
          </div>

          {inv.sales.length === 0 ? (
            <p className="text-slate-500 py-8 text-center font-semibold">
              Aucune vente confirmée en {month}. <Link href="/dashboard" className="text-[#60A5FA] font-bold">Ouvrir le tableau de bord</Link>
            </p>
          ) : (
            <>
              <div className="overflow-x-auto mt-5">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="text-start text-slate-500 border-b border-slate-100">
                      <th className="py-2.5 pe-3 font-bold">Mission</th>
                      <th className="py-2.5 pe-3 font-bold">Confirmée le</th>
                      <th className="py-2.5 pe-3 font-bold text-end">Montant</th>
                      <th className="py-2.5 pe-3 font-bold text-end">Commercial 7 %</th>
                      <th className="py-2.5 font-bold text-end">Sellink 3 %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inv.sales.map(s => (
                      <tr key={s.id} className="border-b border-slate-50">
                        <td className="py-2.5 pe-3 font-semibold">{s.missionTitle}<span className="block text-xs text-slate-400 font-normal">{s.ref ?? s.clientRef}</span></td>
                        <td className="py-2.5 pe-3">{(s.confirmedAt ?? s.createdAt).slice(0, 10)}</td>
                        <td className="py-2.5 pe-3 text-end">{fmtMAD(s.amount)}</td>
                        <td className="py-2.5 pe-3 text-end">{fmtMAD(s.repShare)}</td>
                        <td className="py-2.5 text-end">{fmtMAD(s.platformShare)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <dl className="mt-6 space-y-2 text-sm max-w-sm ms-auto">
                <div className="flex justify-between"><dt className="text-slate-500">Ventes confirmées</dt><dd className="font-bold">{fmtMAD(inv.amount)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Part commercial (7 %)</dt><dd className="font-bold">{fmtMAD(inv.repShare)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Part Sellink HT (3 %)</dt><dd className="font-bold">{fmtMAD(inv.platformShare)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">TVA 20 % sur la part Sellink</dt><dd className="font-bold">{fmtMAD(inv.vatAmount)}</dd></div>
                <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base">
                  <dt className="font-extrabold">{isCompany ? "Total à verser" : "Total généré (dont une part pour le commercial ci-dessus)"}</dt>
                  <dd className="font-extrabold text-[#60A5FA]">{fmtMAD(inv.totalDue)}</dd>
                </div>
              </dl>
            </>
          )}
          <p className="text-xs text-slate-400 mt-7 leading-relaxed">
            Récapitulatif généré depuis vos ventes confirmées Sellink. Sellink ne détient pas les fonds :
            le virement est effectué par l&apos;entreprise sous 15 jours après chaque confirmation.
            Retour client sous 14 jours : commission annulée et exclue de ce récapitulatif.
          </p>
        </section>
      </div>
    </div>
  );
}
