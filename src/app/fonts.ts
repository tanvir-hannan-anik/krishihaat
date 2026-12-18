import { Anek_Bangla, Hind_Siliguri } from "next/font/google";

/** Display (headings) and body fonts from the KrishiHaat kit; both support Bangla and render ৳ correctly. */
export const anek = Anek_Bangla({
  subsets: ["latin", "bengali"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-anek",
  display: "swap",
});

export const hind = Hind_Siliguri({
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});
