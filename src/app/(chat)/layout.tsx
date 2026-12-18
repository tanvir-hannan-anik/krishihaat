import { Suspense, type ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { NavbarFallback } from "@/components/layout/NavbarFallback";

/**
 * Full-screen chat pages (/ask-moyna): the public navbar, then the page fills the rest of the screen,
 * with no site footer, so the message box sits at the very bottom like a chat app.
 * (The floating Moyna launcher is not needed here: the page is the chat.)
 */
export default function ChatLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
    </>
  );
}
