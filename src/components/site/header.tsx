"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [["/uslugi","Usługi"],["/realizacje","Realizacje"],["/cennik","Cennik"],["/o-nas","O nas"],["/kontakt","Kontakt"]];

const EASE = [0.22, 1, 0.36, 1] as const;

export function Header({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 90));

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);

  return <>
    <header className={`site-header ${solid ? "is-solid" : "is-overlay"}${scrolled ? " is-scrolled" : ""}`}>
      <div className="container nav">
        <Link className="brand" href="/" aria-label="Aurelia Interiors Studio — strona główna">
          <span className="brand-mark">A</span><span className="brand-name">Aurelia Interiors<small>Studio projektowe</small></span>
        </Link>
        <nav className="nav-links" aria-label="Główna nawigacja">
          {links.map(([href,label]) => <Link href={href} key={href}>{label}</Link>)}
          <Link className={solid || scrolled ? "button button-dark" : "button button-light"} href="/kontakt">Umów konsultację</Link>
        </nav>
        <button className="menu-toggle" type="button" aria-label="Otwórz menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={20}/></button>
      </div>
    </header>
    <AnimatePresence>
      {open && (
        <motion.div
          className="mobile-overlay"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <div className="container mobile-overlay-head">
            <Link className="brand" href="/" aria-label="Aurelia Interiors Studio — strona główna" onClick={() => setOpen(false)}>
              <span className="brand-mark">A</span><span className="brand-name">Aurelia Interiors<small>Studio projektowe</small></span>
            </Link>
            <button className="menu-toggle" type="button" aria-label="Zamknij menu" onClick={() => setOpen(false)}><X size={20}/></button>
          </div>
          <nav className="container mobile-overlay-nav" aria-label="Nawigacja mobilna">
            {links.map(([href,label], index) => (
              <motion.div
                key={href}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + index * 0.06, duration: 0.55, ease: EASE }}
              >
                <Link href={href} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={22}/></Link>
              </motion.div>
            ))}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + links.length * 0.06, duration: 0.55, ease: EASE }}
            >
              <Link className="button button-light" href="/kontakt" onClick={() => setOpen(false)}>Umów konsultację</Link>
            </motion.div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  </>;
}
