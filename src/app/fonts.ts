import { Hind_Siliguri } from "next/font/google";
import localFont from "next/font/local";

/** The main font. Only the Latin files are loaded early. A browser gets the Bangla files when a page has Bangla text. */
const hindSiliguri = Hind_Siliguri({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});

/** Only the ৳ sign, so that English pages with prices do not load the big Bangla files (70 KB each). */
const taka = localFont({
  src: [
    { path: "./fonts/taka-400.woff2", weight: "400" },
    { path: "./fonts/taka-500.woff2", weight: "500" },
    { path: "./fonts/taka-600.woff2", weight: "600" },
    { path: "./fonts/taka-700.woff2", weight: "700" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+9F3" }],
  adjustFontFallback: false,
  display: "swap",
  preload: false,
  variable: "--font-taka",
});

/** Only the letters of "বাং" on the language button, which is on every page. */
export const banglaButtonFont = localFont({
  src: "./fonts/bangla-button-600.woff2",
  weight: "600",
  adjustFontFallback: false,
  display: "swap",
});

export const fontVariables = `${hindSiliguri.variable} ${taka.variable}`;
