import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { getFaqs, getPackages, getProjects, getServices, getSiteSettings, getTestimonials } from "@/lib/repository";

export const revalidate = 300;

export default async function HomePage() {
  const [packages, projects, services, settings, testimonials, faqs] = await Promise.all([getPackages(), getProjects(), getServices(), getSiteSettings(), getTestimonials(), getFaqs()]);
  return <PublicShell transparentHeader>
    <section className="hero">
      <Image className="hero-image" src={settings.hero_image_url} alt="Jasna kuchnia z zabudową z naturalnego dębu i kamienną wyspą" fill priority sizes="100vw"/>
      <div className="container hero-content">
        <Reveal>
          <span className="eyebrow on-dark">Projektujemy · remontujemy · urządzamy</span>
          <h1 className="display">{settings.hero_title}</h1>
        </Reveal>
        <Reveal delay={0.18}>
          <div className="hero-copy">
            <p>{settings.hero_subtitle}</p>
            <div className="hero-actions"><Link className="button button-light" href="/realizacje">Zobacz realizacje</Link><Link className="button button-dark" href="/kontakt">{settings.hero_cta_label} <ArrowRight size={16}/></Link></div>
          </div>
        </Reveal>
        <Reveal delay={0.34}>
          <div className="hero-note"><span>Poznań i okolice</span><span>Projekty · Meble na wymiar · Realizacje pod klucz</span><span>Est. 2018</span></div>
        </Reveal>
      </div>
    </section>

    <section className="section"><div className="container intro-grid">
      <Reveal><span className="eyebrow">Nasze podejście</span></Reveal>
      <div>
        <Reveal><h2 className="display section-title">{settings.about_title}</h2><p className="lead">{settings.about_body}</p></Reveal>
        <Stagger className="stat-row">
          <StaggerItem className="stat"><strong>8+</strong><span>lat doświadczenia</span></StaggerItem>
          <StaggerItem className="stat"><strong>94</strong><span>ukończone wnętrza</span></StaggerItem>
          <StaggerItem className="stat"><strong>1</strong><span>opiekun realizacji</span></StaggerItem>
        </Stagger>
      </div>
    </div></section>

    <section className="section section-paper"><div className="container">
      <Reveal><span className="eyebrow">Zakres współpracy</span><h2 className="display section-title">Od pomysłu do ostatniego uchwytu.</h2><p className="lead">Możesz powierzyć nam jeden etap albo całą drogę. Zawsze otrzymujesz jasny zakres, harmonogram i odpowiedzialność.</p></Reveal>
      <Reveal className="services-grid" delay={0.1}>{services.map((service,index)=><Link href={`/uslugi#${service.slug}`} className="service-card" key={service.slug}><span className="service-number">0{index+1}</span><h3>{service.title}</h3><p>{service.description}</p><span className="service-price">{service.price}</span></Link>)}</Reveal>
    </div></section>

    <section className="section dark-section"><div className="container">
      <Reveal><span className="eyebrow on-dark">Spokojny proces</span><h2 className="display section-title">Pięć etapów. Jeden odpowiedzialny zespół.</h2></Reveal>
      <Stagger className="process-list">{[
        ["01","Rozmowa","Poznajemy potrzeby, codzienne rytuały, budżet i zakres. Bez pośpiechu i sprzedażowych skrótów."],
        ["02","Pomiar","Dokumentujemy przestrzeń, instalacje i ograniczenia, zanim powstanie pierwsza linia projektu."],
        ["03","Projekt","Pracujemy nad funkcją, światłem, materiałami i detalem. Otrzymujesz czytelną dokumentację."],
        ["04","Realizacja","Koordynujemy zamówienia, ekipy i montaż. Na bieżąco wiesz, co dzieje się na budowie."],
        ["05","Odbiór","Wspólnie sprawdzamy każdy element i przekazujemy gotowe wnętrze wraz z dokumentacją."],
      ].map(([n,t,d])=><StaggerItem className="process-item" key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></StaggerItem>)}</Stagger>
    </div></section>

    <section className="section"><div className="container">
      <Reveal><span className="eyebrow">Wybrane realizacje</span><h2 className="display section-title">Domy opowiedziane materiałem i światłem.</h2></Reveal>
      <Reveal className="project-grid" delay={0.1}>{projects.slice(0,2).map(project=><Link className="project-card" href={`/realizacje/${project.slug}`} key={project.slug}><Image src={project.image} alt={project.title} fill sizes="(max-width: 900px) 100vw, 50vw"/><div className="project-overlay"><p>{project.category} · {project.year}</p><h3>{project.title}</h3></div></Link>)}</Reveal>
      <Reveal className="section-actions" delay={0.2}><Link className="button" href="/realizacje">Wszystkie realizacje <ArrowRight size={15}/></Link></Reveal>
    </div></section>

    <section className="section section-paper"><div className="container">
      <Reveal><span className="eyebrow">Przejrzyste zasady</span><h2 className="display section-title">Wybierz punkt startu.</h2></Reveal>
      <Stagger className="pricing-grid">{packages.map((item,index)=><StaggerItem className={`price-card${index===2?" featured":""}`} key={item.name}><span className="eyebrow">{item.eyebrow}</span><h3>{item.name}</h3><p>{item.description}</p><div className="price">{item.price}</div><ul>{item.features.map(f=><li key={f}>{f}</li>)}</ul><Link className="button" href="/kontakt">Zapytaj o termin</Link></StaggerItem>)}</Stagger>
    </div></section>

    <section className="section"><Reveal className="container quote"><span className="eyebrow">Głosy klientów</span><blockquote>„{testimonials[0].quote}”</blockquote><cite>{testimonials[0].author} · {testimonials[0].project}</cite></Reveal></section>

    <section className="section section-paper"><div className="container content-grid">
      <Reveal><span className="eyebrow">Przed współpracą</span><h2 className="display section-title">Najczęstsze pytania.</h2></Reveal>
      <Reveal className="faq" delay={0.1}>{faqs.map(item=><details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</Reveal>
    </div></section>

    <section className="section"><div className="container"><Reveal className="cta-panel"><span className="eyebrow on-dark">Zacznijmy od rozmowy</span><h2 className="display">Masz przestrzeń, która prosi o zmianę?</h2><Link className="button button-light" href="/kontakt">Umów konsultację <ArrowRight size={16}/></Link></Reveal></div></section>
  </PublicShell>;
}
