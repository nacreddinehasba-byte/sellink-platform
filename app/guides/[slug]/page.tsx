import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map(g => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find(x => x.slug === slug);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GUIDES.find(x => x.slug === slug);
  if (!g) notFound();
  const others = GUIDES.filter(x => x.slug !== slug);
  return (
    <div className="container-x py-10 lg:py-14">
      <article className="max-w-3xl mx-auto">
        <Link href="/guides" className="text-sm font-bold text-[#60A5FA] inline-flex items-center gap-1.5 min-h-11"><ArrowLeft size={15} /> Tous les guides</Link>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 leading-tight">{g.title}</h1>
        <p className="text-slate-600 mt-3 leading-relaxed text-lg">{g.description}</p>
        {g.sections.map(s => (
          <section key={s.h} className="mt-9">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{s.h}</h2>
            {s.p.map(p => <p key={p.slice(0, 40)} className="text-slate-600 mt-3 leading-relaxed">{p}</p>)}
          </section>
        ))}
        <div className="card p-6 mt-10 flex flex-wrap items-center gap-4 !bg-[#05070D] !border-[#05070D] text-white">
          <p className="font-bold flex-1 min-w-56">commission après vente confirmée : partagée entre le commercial et Sellink.</p>
          <Link href="/inscription" className="btn btn-p !py-2.5 text-sm">Inscription gratuite <ArrowRight size={14} /></Link>
        </div>
        <nav aria-label="Autres guides" className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {others.map(o => (
            <Link key={o.slug} href={`/guides/${o.slug}`} className="card card-hover p-5 font-bold leading-snug">{o.title}</Link>
          ))}
        </nav>
      </article>
    </div>
  );
}
