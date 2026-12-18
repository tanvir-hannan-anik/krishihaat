import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Temporary home: the full landing page (hero, featured batches, sections) is built in a later segment. */
export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-24 sm:px-6">
      <p className="stamp w-fit">Pre-order season</p>
      <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold tracking-tight text-ink sm:text-6xl">
        Reserve your share of this season&apos;s harvest.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        Mangoes, lychees, rice and more, straight from verified farmer groups across Bangladesh.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="xl" variant="reserve">
          <Link href="/batches">Browse harvest batches</Link>
        </Button>
        <Button asChild size="xl" variant="outline-brand">
          <Link href="/register">Create an account</Link>
        </Button>
      </div>
    </section>
  );
}
