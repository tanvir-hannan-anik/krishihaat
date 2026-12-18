import Link from "next/link";
import { Fragment } from "react";
import { T } from "@/i18n/t";

/** Kit breadcrumb: "Home / Harvest batches / Rajshahi / Himsagar mango". Last item is the current page. */
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <Fragment key={`${item.label}-${i}`}>
            {i > 0 && <li aria-hidden>/</li>}
            <li className="min-w-0">
              {item.href && i < items.length - 1 ? (
                <Link href={item.href} className="hover:text-ink hover:underline">
                  <T>{item.label}</T>
                </Link>
              ) : (
                <span aria-current={i === items.length - 1 ? "page" : undefined} className="line-clamp-1">
                  <T>{item.label}</T>
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
