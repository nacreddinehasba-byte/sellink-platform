import type { Metadata } from "next";
import { db, dbReady } from "@/lib/server";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { await dbReady();
  const { id } = await params;
  const m = db().missions.find(x => x.id === id);
  if (!m) return { title: "Mission introuvable", robots: { index: false, follow: false } };
  const description = `${m.companyName} recrute un commercial indépendant à ${m.city} (${m.sector}) : ${m.description.slice(0, 140)}…`;
  return {
    title: `${m.title} — ${m.city}`,
    description,
    alternates: { canonical: `/missions/${m.id}` },
    openGraph: { title: `${m.title} — ${m.city}`, description, type: "article", url: `/missions/${m.id}` },
    twitter: { card: "summary", title: m.title, description },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
