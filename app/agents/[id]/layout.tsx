import type { Metadata } from "next";
import { db, dbReady } from "@/lib/server";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { await dbReady();
  const { id } = await params;
  const u = db().users.find(x => x.id === id && x.role === "rep");
  if (!u) return { title: "Profil introuvable", robots: { index: false, follow: false } };
  const description = `${u.title || "Agent commercial indépendant"} à ${u.city} — ${u.sector}. ${u.experience ? `Expérience : ${u.experience}. ` : ""}Email et téléphone jamais publics.`;
  return {
    title: `${u.name} · ${u.city}`.slice(0, 65),
    description,
    alternates: { canonical: `/agents/${u.id}` },
    openGraph: { title: u.name, description, type: "profile", url: `/agents/${u.id}` },
    robots: { index: u.demo ? false : true, follow: true },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
