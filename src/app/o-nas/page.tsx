import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PublicShell } from "@/components/site/public-shell";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = { title: "O nas", description: "Poznaj filozofię Aurelia Interiors Studio — poznańskiej pracowni projektowania i realizacji wnętrz." };
export default function AboutPage(){return <PublicShell><PageHero eyebrow="Poznajmy się" title="Projektujemy uważnie. Realizujemy odpowiedzialnie.">Aurelia to kameralne studio, które łączy projektowanie wnętrz, rzemiosło i koordynację remontu w jeden czytelny proces.</PageHero><section className="section"><div className="container content-grid"><Reveal className="content-image"><Image src="/images/project-jezyce.png" alt="Wnętrze zaprojektowane przez Aurelia Interiors Studio" fill sizes="(max-width:900px) 100vw,50vw"/></Reveal><Reveal className="prose" delay={0.12}><span className="eyebrow">Nasza filozofia</span><h2 className="display">Dom nie powinien wyglądać jak katalog.</h2><p>Powinien mówić o Tobie — o porankach przy długim stole, rzeczach, które chcesz mieć pod ręką, i świetle, które zmienia się w ciągu dnia.</p><p>Dlatego zaczynamy od pytań, nie od stylu. Estetyka przychodzi później: jako konsekwencja dobrego układu, właściwych materiałów i proporcji.</p><Link className="button button-dark" href="/kontakt">Umów pierwszą rozmowę</Link></Reveal></div></section></PublicShell>}
