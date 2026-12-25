import type { MetadataRoute } from "next";
import { db, dbReady } from "@/lib/server";

// Sitemap généré à la requête : les fiches publiées (missions, agents, entreprises)
// y entrent automatiquement, sans intervention manuelle.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await dbReady();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sellink-platform.vercel.app";
  const pages = ["", "/missions", "/agents", "/entreprises", "/comment-ca-marche", "/a-propos", "/faq",
    "/contact", "/tarifs", "/aide", "/paiement", "/inscription", "/conditions", "/confidentialite", "/cookies",
    "/mentions-legales", "/remboursement"];
  const entries: MetadataRoute.Sitemap = pages.map(p => ({
    url: base + p,
    changeFrequency: (p === "" ? "daily" : "weekly") as "daily" | "weekly",
    priority: p === "" ? 1 : 0.8,
  }));

  let d: ReturnType<typeof db> | null = null;
  try { d = db(); } catch { d = null; }
  if (d) {
    for (const m of d.missions) {
      if ((m.status ?? "publiée") !== "publiée" || m.demo) continue; // démo jamais indexée
      entries.push({ url: `${base}/missions/${m.id}`, lastModified: new Date(m.createdAt), changeFrequency: "daily", priority: 0.9 });
    }
    for (const u of d.users) {
      if (u.demo) continue; // profils démo jamais indexés
      if (u.role === "rep") entries.push({ url: `${base}/agents/${u.id}`, changeFrequency: "weekly", priority: 0.6 });
      if (u.role === "company") entries.push({ url: `${base}/entreprises/${u.id}`, changeFrequency: "weekly", priority: 0.6 });
    }
  }
  return entries;
}
