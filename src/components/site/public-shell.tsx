import { Header } from "./header";
import { Footer } from "./footer";
import { FloatingDock } from "./floating-dock";

export function PublicShell({ children, transparentHeader = false }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return <div className="public-site"><a className="skip-link" href="#main-content">Przejdź do treści</a><Header solid={!transparentHeader}/><main id="main-content">{children}</main><FloatingDock/><Footer/></div>;
}
