import { Cormorant_Garamond, Manrope } from "next/font/google";

// Шрифты подключаются ТОЛЬКО через PublicShell (класс на обёртке .public-site),
// чтобы админ-панель осталась на прежнем системном стеке.
export const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

export const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
