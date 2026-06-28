import { Header } from "./header";
import { Footer } from "./footer";

export function PublicShell({ children, transparentHeader = false }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return <div className="public-site"><Header solid={!transparentHeader}/><main>{children}</main><Footer/></div>;
}
