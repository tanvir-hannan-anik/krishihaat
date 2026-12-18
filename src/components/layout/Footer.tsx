import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { Logo } from "@/components/brand/Logo";
import { FacebookIcon, InstagramIcon, XLogo, YoutubeIcon } from "@/components/brand/SocialIcons";
import { categoryHref, CROP_CATEGORIES } from "@/constants/categories";
import { SITE } from "@/constants/site";
import { Place, T } from "@/i18n/t";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Buy",
    links: [
      { href: "/batches", label: "Harvest batches" },
      { href: "/ask-moyna", label: "Ask Moyna" },
      { href: "/about", label: "How pre-orders work" },
      { href: "/dashboard", label: "My dashboard" },
    ],
  },
  {
    title: "Sell",
    links: [
      { href: "/register?as=operator", label: "Register as operator" },
      { href: "/about", label: "Operator guide" },
      { href: "/about", label: "Verification" },
    ],
  },
];

const SOCIALS: { href: string; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { href: SITE.socials.facebook, label: "Facebook", Icon: FacebookIcon },
  { href: SITE.socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: SITE.socials.youtube, label: "YouTube", Icon: YoutubeIcon },
  { href: SITE.socials.x, label: "X (formerly Twitter)", Icon: XLogo },
];

/** Prerendered with the shell; the cached year refreshes daily (Cache Components forbid a bare `new Date()`). */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Site footer (L3), kit footer: logo, tagline, socials incl. the X logo, link columns, contact, ©. */
export function Footer() {
  return (
    <footer className="mt-auto bg-paddy-950 text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-16 pb-10 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr]">
        <div className="max-w-sm">
          <Logo variant="white" />
          <p className="mt-5 leading-relaxed"><T>{SITE.tagline}</T></p>
          <ul className="mt-6 flex gap-3" aria-label="KrishiHaat on social media">
            {SOCIALS.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-md border border-white/20 text-white transition-colors hover:border-turmeric-300 hover:text-turmeric-300"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <FooterColumn key={col.title} title={col.title}>
            {col.links.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-white">
                  <T>{l.label}</T>
                </Link>
              </li>
            ))}
          </FooterColumn>
        ))}

        <FooterColumn title="Crop categories">
          {CROP_CATEGORIES.map((c) => (
            <li key={c}>
              <Link href={categoryHref(c)} className="hover:text-white">
                <Place>{c}</Place>
              </Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Contact">
          <li>
            <a href={`mailto:${SITE.contact.email}`} className="hover:text-white">
              {SITE.contact.email}
            </a>
          </li>
          <li>
            <a href={`tel:${SITE.contact.phone.replace(/[^+\d]/g, "")}`} className="hover:text-white">
              {SITE.contact.phone}
            </a>
          </li>
          <li>{SITE.contact.address}</li>
        </FooterColumn>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 border-t border-white/15 py-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> <T>KrishiHaat. All rights reserved.</T>
          </p>
          <p className="flex gap-4">
            <Link href="/about" className="hover:text-white"><T>Privacy</T></Link>
            <Link href="/about" className="hover:text-white"><T>Terms</T></Link>
            <Link href="/about" className="hover:text-white"><T>Refund policy</T></Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-base font-semibold tracking-normal text-white"><T>{title}</T></h2>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}
