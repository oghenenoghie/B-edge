import { Archivo, Cormorant_Garamond, Inter, Newsreader, Playfair_Display } from "next/font/google";

/** Public site: display + UI. The width axis is what lets names open from narrow to full. */
export const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

/** Public site: reading text, and italic for artwork titles. */
export const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  display: "swap",
});

/** Admin workspace only. */
export const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

/** Admin workspace only. */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

/** Light numerals on the seasonal welcome splash. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-quiet",
  weight: ["300", "400", "500"],
  display: "swap",
  preload: false,
});
