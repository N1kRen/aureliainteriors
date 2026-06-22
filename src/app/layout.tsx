import type { Metadata } from "next";
// @ts-ignore
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aureliainteriors.pl"),
  title: { default: "Aurelia Interiors Studio | Projektowanie i remonty wnętrz Poznań", template: "%s | Aurelia Interiors Studio" },
  description: "Kompleksowe remonty kuchni, meble na wymiar i projektowanie wnętrz w Poznaniu. Od pierwszego pomiaru po gotowe wnętrze.",
  keywords: ["projektowanie wnętrz Poznań", "remont kuchni", "meble kuchenne na wymiar", "architekt wnętrz Poznań"],
  openGraph: { locale: "pl_PL", type: "website", images: ["/images/aurelia-hero.png"] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const schema = { "@context": "https://schema.org", "@type": "InteriorDesignBusiness", name: "Aurelia Interiors Studio", address: { "@type": "PostalAddress", addressLocality: "Poznań", addressCountry: "PL" }, telephone: "+48600120320", email: "studio@aurelia-interiors.pl", url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aureliainteriors.pl" };
  return <html lang="pl"><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}/></body></html>;
}
