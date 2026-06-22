import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL??"https://www.aureliainteriors.pl";const routes=["","/uslugi","/realizacje","/cennik","/o-nas","/kontakt"];return [...routes.map(url=>({url:`${base}${url}`,lastModified:new Date(),changeFrequency:"monthly" as const,priority:url===""?1:.8})),...projects.map(p=>({url:`${base}/realizacje/${p.slug}`,lastModified:new Date(),changeFrequency:"yearly" as const,priority:.6}))]}
