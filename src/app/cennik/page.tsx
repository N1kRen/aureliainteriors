import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/site/public-shell";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { getPackages } from "@/lib/repository";

export const revalidate = 300;
export const metadata: Metadata = { title: "Cennik", description: "Orientacyjne ceny konsultacji, projektu kuchni i kompleksowej realizacji wnętrza." };
export default async function PricingPage(){const packages=await getPackages();return <PublicShell><PageHero eyebrow="Budżet bez niedomówień" title="Jasny zakres. Uczciwa wycena.">Każde wnętrze jest inne, dlatego pokazujemy realne punkty startowe. Szczegółową wycenę przygotowujemy po poznaniu zakresu.</PageHero><section className="section"><div className="container"><Stagger className="pricing-grid">{packages.map((p,i)=><StaggerItem className={`price-card${i===2?" featured":""}`} key={p.name}><span className="eyebrow">{p.eyebrow}</span><h3>{p.name}</h3><p>{p.description}</p><div className="price">{p.price}</div><ul>{p.features.map(x=><li key={x}>{x}</li>)}</ul><Link className="button" href="/kontakt">Zapytaj o wycenę</Link></StaggerItem>)}</Stagger><Reveal delay={0.15}><p className="lead pricing-note">Podane kwoty są cenami orientacyjnymi brutto. Finalny koszt zależy od metrażu, zakresu prac, wybranych materiałów i warunków technicznych.</p></Reveal></div></section></PublicShell>}
