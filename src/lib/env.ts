/**
 * Public configuration (inlined at build time). The client holds NO secrets:
 * BetterAuth, Google, Stripe, SSLCommerz and Gemini secrets live only on the Express server.
 */
const trim = (v: string | undefined, fallback: string) => (v && v.trim() ? v.trim() : fallback).replace(/\/+$/, "");

export const env = {
  /** Public origin of this app; BetterAuth client baseURL (auth goes through our /api/auth rewrite). */
  APP_URL: trim(process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"),
  /** Express API used by the browser (axios + Bearer JWT). */
  API_URL: trim(process.env.NEXT_PUBLIC_API_URL, "http://localhost:5000"),
} as const;

/** Server-only: where Next.js (rewrites, server components) reaches the Express API. */
export const serverApiUrl = () => trim(process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL, "http://localhost:5000");
