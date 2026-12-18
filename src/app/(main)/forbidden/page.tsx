import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <Image src="/moyna/moyna-sorry.svg" alt="" width={140} height={140} />
      <h1 className="mt-6 font-display text-4xl font-bold text-ink">This page isn&apos;t for your account</h1>
      <p className="mt-3 text-muted-foreground">You&apos;re logged in, but your role can&apos;t open this page.</p>
      <Button asChild size="xl" className="mt-8">
        <Link href="/dashboard">Go to my dashboard</Link>
      </Button>
    </section>
  );
}
