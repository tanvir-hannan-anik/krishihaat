import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NavbarFallback } from "@/components/layout/NavbarFallback";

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
      <Footer />
    </>
  );
}
