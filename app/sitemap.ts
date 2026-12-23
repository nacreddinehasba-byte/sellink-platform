import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap { const base=process.env.NEXT_PUBLIC_SITE_URL??"http://localhost:3000";
 return ["","/missions","/commerciaux","/entreprises","/comment-ca-marche","/a-propos","/faq","/contact","/tarifs","/aide"].map(p=>({url:base+p})); }
