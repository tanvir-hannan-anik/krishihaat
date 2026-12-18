import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { FooterGate } from "@/components/layout/FooterGate";
import { Navbar } from "@/components/layout/Navbar";
import { NavbarFallback } from "@/components/layout/NavbarFallback";
import { MoynaLauncher } from "@/features/moyna/components/MoynaLauncher";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* The navbar reads the current path (active link). On dynamic routes that is request-time data. */}
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <FooterGate>
        <Footer />
      </FooterGate>
      {/* Moyna, the floating AI helper (reads the path and session: request-time, so behind Suspense). */}
      <Suspense fallback={null}>
        <MoynaLauncher />
      </Suspense>
    </>
  );
}
