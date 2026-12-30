import localFont from "next/font/local";

// The font files live in the repo so a build never depends on reaching Google
// Fonts. They are the Latin subsets; each file is variable, and is listed once
// per weight the design uses.

export const playfair = localFont({
  src: [
    { path: "./font-files/playfair-display-latin-wght-normal.woff2", weight: "500", style: "normal" },
    { path: "./font-files/playfair-display-latin-wght-normal.woff2", weight: "700", style: "normal" },
    { path: "./font-files/playfair-display-latin-wght-normal.woff2", weight: "800", style: "normal" },
    { path: "./font-files/playfair-display-latin-wght-italic.woff2", weight: "500", style: "italic" },
    { path: "./font-files/playfair-display-latin-wght-italic.woff2", weight: "700", style: "italic" },
    { path: "./font-files/playfair-display-latin-wght-italic.woff2", weight: "800", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const inter = localFont({
  src: [
    { path: "./font-files/inter-latin-wght-normal.woff2", weight: "400", style: "normal" },
    { path: "./font-files/inter-latin-wght-normal.woff2", weight: "500", style: "normal" },
    { path: "./font-files/inter-latin-wght-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

/**
 * Quiet display: light numerals on the seasonal welcome splash, and the
 * oversized engraved-caps headline over the home hero slider.
 */
export const cormorant = localFont({
  src: [
    { path: "./font-files/cormorant-garamond-latin-wght-normal.woff2", weight: "300", style: "normal" },
    { path: "./font-files/cormorant-garamond-latin-wght-normal.woff2", weight: "400", style: "normal" },
    { path: "./font-files/cormorant-garamond-latin-wght-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-quiet",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
