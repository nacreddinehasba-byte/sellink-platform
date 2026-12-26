import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, FileText, Info, ShieldCheck } from "lucide-react";
import { LegalLangNotice } from "@/components/legal-lang-notice";

export type LegalSection = { id: string; heading: string; body: ReactNode };

const ALL_PAGES: [string, string][] = [
  ["/conditions", "Conditions d'utilisation"],
  ["/confidentialite", "Confidentialité"],
  ["/cookies", "Cookies et stockage local"],
  ["/remboursement", "Annulation et remboursement"],
  ["/mentions-legales", "Mentions légales"],
  ["/paiement", "Paiement"],
  ["/aide", "Centre d'aide"],
];

export function LegalShell({ eyebrow, title, description, updated = "Dernière mise à jour : décembre 2026", sections, note, related = true, children }: {
  eyebrow: string; title: string; description: string; updated?: string; sections: LegalSection[];
  note?: { title: string; text: string }; related?: boolean; children?: ReactNode;
}) {
  return (
    <div className="container-x py-10 lg:py-14">
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2">
        <Link href="/" className="hover:text-[#FB923C]">Accueil</Link><span>/</span><span className="text-slate-800">{title}</span>
      </nav>

      <header className="max-w-3xl mt-6">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">{title}</h1>
        <p className="text-slate-600 mt-3 leading-relaxed">{description}</p>
        <p className="text-xs font-bold text-slate-500 mt-3 inline-flex items-center gap-1.5"><FileText size={13} />{updated}</p>
        <LegalLangNotice />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-9 mt-9 items-start">
        <aside className="card p-5 lg:sticky lg:top-24">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Sommaire</p>
          <nav className="mt-3 space-y-1" aria-label="Sommaire">
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="flex gap-2 text-sm font-semibold text-slate-600 hover:text-[#FB923C] py-1">
                <span className="text-slate-300 font-extrabold tabular-nums">{String(i + 1).padStart(2, "0")}</span>{s.heading}
              </a>
            ))}
          </nav>
          {related && (
            <div className="border-t border-slate-100 mt-4 pt-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Pages légales</p>
              {ALL_PAGES.filter(([h]) => !title.toLowerCase().includes(h.replace("/", ""))).slice(0, 5).map(([h, l]) => (
                <Link key={h} href={h} className="block text-sm font-semibold text-slate-600 hover:text-[#FB923C] mt-1.5">{l}</Link>
              ))}
            </div>
          )}
        </aside>

        <div className="min-w-0">
          <article className="card p-6 sm:p-9 prose-sellink">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className={"scroll-mt-24" + (i ? " mt-9" : "")}>
                <h2 className="text-lg font-extrabold text-slate-900 flex items-baseline gap-2">
                  <span className="text-[#FB923C] text-sm font-extrabold tabular-nums">{String(i + 1).padStart(2, "0")}</span>{s.heading}
                </h2>
                <div className="mt-2.5 text-[15px] text-slate-700 leading-relaxed space-y-3">{s.body}</div>
              </section>
            ))}
            {children}
          </article>

          {note && (
            <div className="card p-5 mt-4 !bg-amber-50 !border-amber-200 flex gap-3">
              <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div><p className="font-bold text-amber-900">{note.title}</p><p className="text-sm text-amber-900/80 mt-1 leading-relaxed">{note.text}</p></div>
            </div>
          )}

          <div className="card p-6 mt-4 flex flex-wrap items-center gap-4">
            <ShieldCheck size={20} className="text-emerald-600" />
            <p className="font-bold flex-1 min-w-56">Une question sur vos droits, un paiement ou un litige ?</p>
            <Link href="/contact" className="btn btn-p !py-2 text-sm">Contacter Sellink <ArrowRight size={15} /></Link>
            <Link href="/faq" className="btn btn-o !py-2 text-sm">FAQ</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
