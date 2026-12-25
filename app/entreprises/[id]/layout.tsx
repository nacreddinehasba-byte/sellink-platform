import type { Metadata } from "next";
import { db, dbReady } from "@/lib/server";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { await dbReady();
  const { id } = await params;
  const u = db().users.find(x => x.id === id && x.role === "company");
  if (!u) return { title: "Entreprise introuvable", robots: { index: false, follow: false } };
  const count = db().missions.filter(m => m.companyId === u.id && (m.status ?? "publiée") === "publiée").length;
  const description = `${u.name} (${u.sector}, ${u.city}) — ${count} mission(s) commerciale(s) ouverte(s) sur Sellink.`;
  return {
    title: `${u.name} · ${u.city}`.slice(0, 65),
    description,
    alternates: { canonical: `/entreprises/${u.id}` },
    openGraph: { title: u.name, description, type: "website", url: `/entreprises/${u.id}` },
    robots: u.demo ? { index: false, follow: true } : { index: true, follow: true },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
