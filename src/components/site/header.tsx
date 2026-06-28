import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Home, Images, Mail, Menu, Users, WalletCards, Wrench } from "lucide-react";

const links = [
  { href: "/uslugi", label: "Usługi", Icon: Wrench },
  { href: "/realizacje", label: "Realizacje", Icon: Images },
  { href: "/cennik", label: "Cennik", Icon: WalletCards },
  { href: "/o-nas", label: "O nas", Icon: Users },
  { href: "/kontakt", label: "Kontakt", Icon: Mail },
];

export function Header({ solid = false }: { solid?: boolean }) {
  return <header className={`site-header${solid ? " is-solid" : ""}`}>
    <div className="container nav">
      <Link className="brand" href="/" aria-label="Aurelia Interiors Studio — strona główna">
        <span className="brand-mark">A</span><span className="brand-name">Aurelia Interiors<small>Studio projektowe</small></span>
      </Link>
      <nav className="nav-links" aria-label="Główna nawigacja">
        {links.map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
        <Link className={solid ? "button button-dark" : "button button-light"} href="/kontakt">Umów konsultację <ArrowUpRight size={15}/></Link>
      </nav>
      <details className="mobile-nav">
        <summary aria-label="Otwórz menu"><Menu size={20}/></summary>
        <nav className="mobile-menu" aria-label="Nawigacja mobilna">
          <div className="mobile-menu-kicker"><Home size={15}/> Menu</div>
          {links.map(({ href, label, Icon }) => <Link href={href} key={href}><Icon size={17}/><span>{label}</span><ArrowUpRight className="mobile-menu-arrow" size={15}/></Link>)}
          <Link className="mobile-menu-cta" href="/kontakt"><BriefcaseBusiness size={17}/><span>Umów konsultację</span></Link>
        </nav>
      </details>
    </div>
  </header>;
}
