import { Logo } from "@/components/brand/Logo";

/** Placeholder footer; the full footer (links, contact, socials) lands with the public pages. */
export function Footer() {
  return (
    <footer className="mt-auto bg-paddy-950 text-white/80">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <Logo variant="white" />
        <p className="text-sm">Harvest pre-orders straight from Bangladeshi farmer groups.</p>
        <p className="text-sm text-white/60">© 2026 KrishiHaat</p>
      </div>
    </footer>
  );
}
