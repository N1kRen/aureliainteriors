import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/motion";
import { getServices } from "@/lib/repository";

export const revalidate = 300;
export const metadata: Metadata = { title: "Usługi", description: "Projektowanie wnętrz, remonty kuchni, meble na wymiar i kompleksowe realizacje w Poznaniu." };
export default async function ServicesPage(){const services=await getServices();return <PublicShell><PageHero eyebrow="Zakres współpracy" title="Usługi skrojone do wnętrza.">Współpracę dopasowujemy do etapu, na którym jesteś — od jednego spotkania po kompleksową realizację pod klucz.</PageHero><section className="section"><div className="container"><Reveal className="services-grid">{services.map((s,i)=><article id={s.slug} className="service-card" key={s.slug}><span className="service-number">0{i+1}</span><h3>{s.title}</h3><p>{s.description}</p><span className="service-price">{s.price}</span></article>)}</Reveal><Reveal className="cta-panel cta-spaced" delay={0.1}><h2 className="display">Nie wiesz, jaki zakres będzie najlepszy?</h2><Link className="button button-light" href="/kontakt">Porozmawiajmy <ArrowRight size={16}/></Link></Reveal></div></section></PublicShell>}
