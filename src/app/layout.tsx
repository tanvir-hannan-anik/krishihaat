import type { Metadata, Viewport } from "next";
import { Providers } from "@/providers/Providers";
import { anek, hind } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KrishiHaat: Pre-order the harvest, straight from the farm", template: "%s · KrishiHaat" },
  description:
    "Pre-order this season's harvest by the kilo from verified farmer groups across Bangladesh. Pay once, receive it after harvest day.",
  applicationName: "KrishiHaat",
};

export const viewport: Viewport = { themeColor: "#1A4530" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anek.variable} ${hind.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
