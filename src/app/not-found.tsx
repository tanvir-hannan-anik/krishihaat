import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <Logo />
      <Image src="/moyna/moyna-think.svg" alt="" width={140} height={140} className="mt-10" />
      <h1 className="mt-6 font-display text-4xl font-bold text-ink">We couldn&apos;t find that page</h1>
      <p className="mt-3 text-muted-foreground">It may have moved, or the harvest is already gone.</p>
      <Button asChild size="xl" className="mt-8">
        <Link href="/">Back to home</Link>
      </Button>
    </main>
  );
}
