import { Libre_Baskerville, Source_Sans_3 } from "next/font/google";

// Fonts for /hotels only. Only app/hotels/page.tsx imports this module, so no
// other page downloads them. The page sets the two CSS variables on :root, so
// the shared contact section in the root layout can use them on /hotels too
// (Tailwind: font-hserif / font-hsans).
export const hotelSerif = Libre_Baskerville({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hotel-serif",
});

export const hotelSans = Source_Sans_3({
  weight: ["400", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hotel-sans",
});

export const hotelFontRootCss = `:root{--font-hotel-serif:${hotelSerif.style.fontFamily};--font-hotel-sans:${hotelSans.style.fontFamily}}`;
