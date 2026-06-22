import Link from "next/link";
import { Menu } from "lucide-react";

const links = [["/uslugi","Usługi"],["/realizacje","Realizacje"],["/cennik","Cennik"],["/o-nas","O nas"],["/kontakt","Kontakt"]];

export function Header({ solid = false }: { solid?: boolean }) {
  return <header className={`site-header${solid ? " is-solid" : ""}`}>
    <div className="container nav">
      <Link className="brand" href="/" aria-label="Aurelia Interiors Studio — strona główna">
        <span className="brand-mark">A</span><span className="brand-name">Aurelia Interiors<small>Studio projektowe</small></span>
      </Link>
      <nav className="nav-links" aria-label="Główna nawigacja">
        {links.map(([href,label]) => <Link href={href} key={href}>{label}</Link>)}
        <Link className={solid ? "button button-dark" : "button button-light"} href="/kontakt">Umów konsultację</Link>
      </nav>
      <details className="mobile-nav">
        <summary aria-label="Otwórz menu"><Menu size={20}/></summary>
        <nav className="mobile-menu" aria-label="Nawigacja mobilna">
          {links.map(([href,label]) => <Link href={href} key={href}>{label}</Link>)}
        </nav>
      </details>
    </div>
  </header>;
}
