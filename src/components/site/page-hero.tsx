import { Reveal } from "./motion";

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return <section className="page-hero"><div className="container page-hero-grid">
    <Reveal><span className="eyebrow">{eyebrow}</span><h1 className="display">{title}</h1></Reveal>
    <Reveal className="lead" delay={0.15}>{children}</Reveal>
  </div></section>;
}
