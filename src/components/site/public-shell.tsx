import { Header } from "./header";
import { Footer } from "./footer";
import { MotionProvider } from "./motion";
import { cormorant, manrope } from "./fonts";

export function PublicShell({ children, transparentHeader = false }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return <div className={`public-site ${manrope.variable} ${cormorant.variable}`}>
    <MotionProvider><Header solid={!transparentHeader}/><main>{children}</main><Footer/></MotionProvider>
  </div>;
}
