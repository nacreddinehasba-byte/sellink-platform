import type { Metadata } from "next";
import { SeoMissions, seoMeta } from "@/components/seo-missions";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ city: string; sector: string }> }): Promise<Metadata> {
  const { city, sector } = await params;
  return seoMeta(city, sector);
}
export default async function Page({ params }: { params: Promise<{ city: string; sector: string }> }) {
  const { city, sector } = await params;
  return <SeoMissions citySlug={city} sectorSlug={sector} />;
}
