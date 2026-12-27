import Link from "next/link";
import { MapPin } from "lucide-react";
import { db, dbReady } from "@/lib/server";
import { slugify } from "@/lib/trust";

/** Page SEO ville (× secteur) générée depuis les missions publiées réelles. */
export async function SeoMissions({ citySlug, sectorSlug }: { citySlug: string; sectorSlug?: string }) {
  await dbReady();
  const published = db().missions.filter(m => (m.status ?? "publiée") === "publiée");
  const inCity = published.filter(m => slugify(m.city) === citySlug);
  const missions = sectorSlug ? inCity.filter(m => slugify(m.sector) === sectorSlug) : inCity;
  const city = inCity[0]?.city ?? missions[0]?.city ?? citySlug.replace(/-/g, " ");
  const sector = sectorSlug ? (missions[0]?.sector ?? sectorSlug.replace(/-/g, " ")) : null;
  const sectors = [...new Set(inCity.map(m => m.sector))].sort();
  const cities = [...new Set(published.map(m => m.city))].sort();

  return (
    <div className="container-x py-10 lg:py-14">
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex flex-wrap gap-1.5 items-center">
        <Link href="/" className="hover:text-[#065F46]">Accueil</Link><span aria-hidden>/</span>
        <Link href="/missions" className="hover:text-[#065F46]">Missions</Link><span aria-hidden>/</span>
        <span className="text-slate-800">{city}{sector ? ` · ${sector}` : ""}</span>
      </nav>
      <header className="max-w-3xl mt-4">
        <p className="eyebrow"><MapPin size={14} className="inline -mt-0.5" /> {city}{sector ? ` · ${sector}` : ""}</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">
          Missions commerciales à {city}{sector ? ` — ${sector}` : ""}
        </h1>
        <p className="text-slate-600 mt-3 leading-relaxed">
          {missions.length > 0
            ? `${missions.length} mission(s) ouverte(s) ${sector ? `en ${sector} ` : ""}à ${city}. Inscription gratuite, une part pour le commercial après chaque vente confirmée, virement sous 15 jours.`
            : `Aucune mission ouverte ${sector ? `en ${sector} ` : ""}à ${city} pour le moment. Créez un compte gratuit : vous serez alerté dès qu'une mission de votre ville ou de votre secteur est publiée.`}
        </p>
        <div className="flex flex-wrap gap-2 mt-5">
          <Link href="/inscription?role=rep" className="btn btn-p min-h-11">Créer mon compte commercial</Link>
          <Link href="/simulateur" className="btn btn-o min-h-11">Simuler mon revenu </Link>
        </div>
      </header>

      {missions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-9">
          {missions.map(m => (
            <article key={m.id} className="card card-hover p-6 flex flex-col">
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="badge badge-blue">{m.sector}</span>
                <span className="badge badge-gray">{m.city}</span>
                {m.demo && <span className="badge badge-amber">Démo</span>}
              </div>
              <h2 className="font-extrabold mt-3 leading-snug">{m.title}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed line-clamp-3 flex-1">{m.description}</p>
              <p className="text-sm font-extrabold text-[#065F46] mt-3">commission après vente confirmée · votre part</p>
              <p className="text-xs text-slate-500 mt-1">{m.companyName}</p>
              <Link href={`/missions/${m.id}`} className="btn btn-o !py-2.5 text-sm mt-4">Voir la mission</Link>
            </article>
          ))}
        </div>
      )}

      {sectors.length > 0 && (
        <section className="mt-10" aria-label={`Secteurs à ${city}`}>
          <h2 className="font-extrabold text-xl">Secteurs ouverts à {city}</h2>
          <div className="flex flex-wrap gap-2 mt-3">
            {sectors.map(s => (
              <Link key={s} href={`/missions/ville/${slugify(city)}/${slugify(s)}`}
                className="min-h-11 inline-flex items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-bold hover:border-[#047857] hover:text-[#065F46] transition">
                {s} à {city}
              </Link>
            ))}
          </div>
        </section>
      )}
      {cities.length > 1 && (
        <section className="mt-8" aria-label="Autres villes">
          <h2 className="font-extrabold text-xl">Missions dans d&apos;autres villes</h2>
          <div className="flex flex-wrap gap-2 mt-3">
            {cities.filter(c => slugify(c) !== citySlug).map(c => (
              <Link key={c} href={`/missions/ville/${slugify(c)}`}
                className="min-h-11 inline-flex items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-bold hover:border-[#047857] hover:text-[#065F46] transition">
                {c}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export async function seoMeta(citySlug: string, sectorSlug?: string) {
  await dbReady();
  const published = db().missions.filter(m => (m.status ?? "publiée") === "publiée");
  const m = published.find(x => slugify(x.city) === citySlug && (!sectorSlug || slugify(x.sector) === sectorSlug));
  const city = m?.city ?? citySlug.replace(/-/g, " ");
  const sector = sectorSlug ? (m?.sector ?? sectorSlug.replace(/-/g, " ")) : null;
  return {
    title: `Missions commerciales à ${city}${sector ? ` — ${sector}` : ""}`,
    description: `Missions de vente en indépendant à ${city}${sector ? ` dans le secteur ${sector}` : ""} : inscription gratuite, votre part de commission après vente confirmée sur Sellink.`,
    alternates: { canonical: `/missions/ville/${citySlug}${sectorSlug ? `/${sectorSlug}` : ""}` },
  };
}
