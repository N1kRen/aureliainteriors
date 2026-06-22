import Link from "next/link";

export function Footer() {
  return <footer className="site-footer">
    <div className="container">
      <div className="footer-grid">
        <div><div className="brand"><span className="brand-mark">A</span><span className="brand-name">Aurelia Interiors<small>Studio projektowe</small></span></div><h2 className="display footer-title">Wnętrza, które dojrzewają razem z Tobą.</h2></div>
        <div className="footer-col"><h3>Studio</h3><Link href="/o-nas">O nas</Link><Link href="/uslugi">Usługi</Link><Link href="/realizacje">Realizacje</Link><Link href="/cennik">Cennik</Link></div>
        <div className="footer-col"><h3>Kontakt</h3><a href="tel:+48600120320">+48 600 120 320</a><a href="mailto:studio@aurelia-interiors.pl">studio@aurelia-interiors.pl</a><p>ul. Przykładowa 18<br/>60-101 Poznań</p></div>
        <div className="footer-col"><h3>Godziny</h3><p>Pon.–Pt. 9:00–17:00</p><p>Spotkania w studio<br/>po wcześniejszym umówieniu</p><a href="#">Instagram</a><a href="#">Pinterest</a></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Aurelia Interiors Studio</span><Link href="/polityka-prywatnosci">Polityka prywatności</Link><span>Poznań, Polska</span></div>
    </div>
  </footer>;
}
