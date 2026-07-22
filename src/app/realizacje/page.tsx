import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PublicShell } from "@/components/site/public-shell";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/motion";
import { getProjects } from "@/lib/repository";

export const revalidate = 300;
export const metadata: Metadata = { title: "Realizacje", description: "Wybrane projekty kuchni i wnętrz zrealizowane przez Aurelia Interiors Studio." };
export default async function ProjectsPage(){const projects=await getProjects();return <PublicShell><PageHero eyebrow="Portfolio" title="Przestrzenie z charakterem.">Nie projektujemy pod chwilową modę. Szukamy proporcji, materiałów i funkcji, które dobrze znoszą codzienność.</PageHero><section className="section"><div className="container"><Reveal className="project-grid">{projects.map((p,i)=><Link className="project-card" href={`/realizacje/${p.slug}`} key={p.slug} style={i===2?{gridColumn:"1 / -1"}:undefined}><Image src={p.image} alt={p.title} fill sizes="(max-width: 900px) 100vw, 60vw"/><div className="project-overlay"><p>{p.category} · {p.year}</p><h3>{p.title}</h3></div></Link>)}</Reveal></div></section></PublicShell>}
