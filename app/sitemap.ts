import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap { const base=process.env.NEXT_PUBLIC_SITE_URL??"https://sellink-platform.vercel.app";
 return ["","/missions","/agents","/commerciaux","/entreprises","/comment-ca-marche","/a-propos","/faq","/contact","/tarifs","/aide","/paiement","/conditions","/confidentialite","/mentions-legales","/remboursement"].map(p=>({url:base+p})); }
