"use client";

import { anek, hind } from "./fonts";
import "./globals.css";

/** Last-resort boundary (root layout failed). Renders its own document, so styles are imported here. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${anek.variable} ${hind.variable}`}>
      <body className="flex min-h-dvh flex-col items-center justify-center bg-page px-4 text-center text-ink">
        <title>Something went wrong · KrishiHaat</title>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image needs the app shell that just failed */}
        <img src="/moyna/moyna-sorry.svg" alt="" width={132} height={132} />
        <h1 className="mt-6 font-display text-3xl font-bold">KrishiHaat hit a problem</h1>
        <p className="mt-2 max-w-md text-muted-foreground">Please try again. If it keeps happening, come back in a few minutes.</p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => retry()} className="h-12 rounded-lg bg-paddy-800 px-5 font-semibold text-white hover:bg-paddy-900">
            Try again
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload on purpose */}
          <a href="/" className="flex h-12 items-center rounded-lg border border-paddy-800 bg-white px-5 font-semibold text-paddy-800">
            Back to home
          </a>
        </div>
      </body>
    </html>
  );
}
