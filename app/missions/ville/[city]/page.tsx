import type { Metadata } from "next";
import { SeoMissions, seoMeta } from "@/components/seo-missions";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  return seoMeta(city);
}
export default async function Page({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  return <SeoMissions citySlug={city} />;
}
