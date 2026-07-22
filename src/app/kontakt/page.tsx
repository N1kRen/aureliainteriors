import type { Metadata } from "next";
import { PublicShell } from "@/components/site/public-shell";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/motion";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = { title: "Kontakt", description: "Umów konsultację dotyczącą projektu lub remontu wnętrza w Poznaniu." };
export default function ContactPage(){return <PublicShell><PageHero eyebrow="Kontakt" title="Zacznijmy od dobrej rozmowy.">Napisz kilka słów o swoim wnętrzu. Odpowiemy w ciągu jednego dnia roboczego i zaproponujemy najlepszy kolejny krok.</PageHero><section className="section"><div className="container contact-layout"><Reveal className="contact-details"><span className="eyebrow">Studio w Poznaniu</span><div className="contact-detail"><span>Telefon</span><strong>+48 600 120 320</strong></div><div className="contact-detail"><span>E-mail</span><strong>studio@aurelia-interiors.pl</strong></div><div className="contact-detail"><span>Adres</span><strong>ul. Przykładowa 18, Poznań</strong></div><div className="contact-detail"><span>Spotkania</span><strong>Pon.–Pt. 9:00–17:00</strong></div></Reveal><Reveal delay={0.12}><ContactForm/></Reveal></div></section></PublicShell>}
