"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Images, Mail, WalletCards, Wrench } from "lucide-react";

const dockLinks = [
  { href: "/", label: "Start", Icon: Home },
  { href: "/uslugi", label: "Usługi", Icon: Wrench },
  { href: "/realizacje", label: "Realizacje", Icon: Images },
  { href: "/cennik", label: "Cennik", Icon: WalletCards },
  { href: "/kontakt", label: "Kontakt", Icon: Mail },
];

export function FloatingDock() {
  const pathname = usePathname();

  return (
    <nav className="floating-dock" aria-label="Szybka nawigacja">
      {dockLinks.map(({ href, label, Icon }) => {
        const isActive = href === "/" ? pathname === href : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            className={isActive ? "is-active" : undefined}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon aria-hidden="true" size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
