import { Header } from "./header";
import { Footer } from "./footer";

export function PublicShell({ children, transparentHeader = false }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return <><Header solid={!transparentHeader}/><main>{children}</main><Footer/></>;
}
