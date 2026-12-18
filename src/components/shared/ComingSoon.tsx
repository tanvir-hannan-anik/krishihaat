import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Temporary page body for navbar routes whose real page is built in a later segment. */
export function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <section className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <Image src="/moyna/moyna-sleep.svg" alt="" width={140} height={140} />
      <h1 className="mt-6 font-display text-4xl font-bold text-ink">{title}</h1>
      <p className="mt-3 text-muted-foreground">{body}</p>
      <Button asChild size="xl" className="mt-8">
        <Link href="/">Back to home</Link>
      </Button>
    </section>
  );
}
