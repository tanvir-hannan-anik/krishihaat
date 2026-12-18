# Architecture Decision Log (client)

| ID | Date | Status | Decision | Why |
|---|---|---|---|---|
| ADR-C01 | 2026-12-18 | Accepted | Next.js 16 App Router + TypeScript + Tailwind v4 | The kit theme is Tailwind v4; the spec asks for the App Router |
| ADR-C02 | 2026-12-18 | Accepted | shadcn/ui as the component base, themed with kit tokens | Tailwind v4 native; we own the code; no clash with the custom brand |
| ADR-C03 | 2026-12-18 | Accepted | `/api/auth/*` is rewritten to the Express server; authClient uses its own origin | First-party session cookie: reload-safe, Safari-safe, readable by `proxy.ts` and RSC |
| ADR-C04 | 2026-12-18 | Accepted | Protected API calls use axios + a BetterAuth JWT (`authClient.token()`) in the Bearer header | Challenge 2 |
| ADR-C05 | 2026-12-18 | Accepted | Route protection in 3 layers: `proxy.ts` cookie check → dashboard layout session → role layout | No redirect-to-login flash on reload; role redirect to own dashboard |
| ADR-C06 | 2026-12-18 | Proposed | Public pages are Server Components; dashboards are client components with React Query | SEO and reload-safe filters vs. interactive, token-bound data |
| ADR-C07 | 2026-12-18 | Proposed | UI kit deviations: add Name/Email read-only + Delivery District to the order panel; single batch image; no notification bell | The spec wins over the mock-up |
| ADR-C08 | 2026-12-18 | Proposed | Operator `isVerified` is read from `GET /api/users/me`, not from the session | The admin changes it in the DB, so the session may be stale |
| ADR-C09 | 2026-12-18 | Accepted | Cache Components on: session checks run inside `<Suspense>` (`RoleGate`), redirects stream | Dashboards get a prerendered shell; Next 16 requires runtime APIs inside Suspense |
| ADR-C10 | 2026-12-18 | Accepted | `proxy.ts` validates the session (not just the cookie) on /login and /register only | Logged-in users skip the auth pages; expired cookies can't cause redirect loops; protected routes stay cheap |
| ADR-C11 | 2026-12-18 | Accepted | Google sign-up is offered only on the buyer side of the register form | Google accounts always get the `user` role (server rule); offering it for sellers would mislead |
| ADR-C12 | 2026-12-18 | Accepted | Dashboard layout = kit sidebar + a slim top bar. The frame is prerendered; the role menu, top-bar user and page stream in their own `<Suspense>` from the server session | Instant shell, no menu flash, no extra client session request. The kit puts the user block at the sidebar bottom; DL1 requires photo/name/role in a top bar, so it moved there (sidebar bottom keeps Back to the website + Log out). Kit search box and bell omitted (no such feature in the spec, see C07) |
| ADR-C13 | 2026-12-18 | Accepted | "Sidebar collapsed" lives in localStorage and every shell component reads it through its own `useSyncExternalStore` (`useSidebarCollapsed`), not through React context | Streamed parts hydrate after the shell; reading a context value that already changed caused hydration error #418 on reload while collapsed (found in the S11 browser test) |
| ADR-C14 | 2026-12-18 | Accepted | `ApiError` lives in `lib/api/errors.ts` (no `"use client"`); `lib/api/server-fetch.ts` serves public RSC reads; `http.ts` gets `apiPost/Patch/Put/Delete` | One error type on both sides (`instanceof` works in RSC and React Query); feature `api.ts` files never touch axios or the envelope |
| ADR-C15 | 2026-12-18 | Accepted | The sidebar's "after verification" hint on *Add a batch* uses the session's `isVerified` | Hint only. Pages that gate on verification still read `/users/me` (C08) and the server enforces it |
| ADR-C16 | 2026-12-18 | Proposed | Footer contact details and social URLs are the UI kit's placeholder values, kept in `constants/site.ts` | No invented data; the owner supplies the real ones before submission |
| ADR-C17 | 2026-12-18 | Accepted | Batch list/details are Server Components reading `searchParams`/`params` inside `<Suspense>`; the result list is keyed by the query string; `connection()` before uncached reads; "now" comes from `requestTime()` | Cache Components keeps the page frame prerendered while results stream; the key shows the skeleton on every filter change; no `Date.now()` in render (lint purity) |
| ADR-C18 | 2026-12-18 | Accepted | URL is the only filter state: unknown category/district/sort and bad pages are dropped by `parseBatchQuery`; page 1 and `newest` are omitted from URLs; every filter change resets to page 1 | Shareable, reload- and Back-safe URLs; the server would 400 on bad values |
| ADR-C19 | 2026-12-18 | Accepted | Payment result pages render from `GET /orders/by-tran/:tranId`, whatever the path says; *Try again* links back to the batch's reserve panel | The gateway path can disagree with the final state; the API has no retry-payment route, so a new order is the retry |
| ADR-C20 | 2026-12-18 | Accepted | Batch images: `next/image` `unoptimized` for remote URLs with a fallback photo on error | Operators may paste any http(s) URL; no remotePatterns allow-list to maintain; a broken link never leaves an empty card |
| ADR-C21 | 2026-12-18 | Accepted | Home's extra section is a harvest calendar computed from open batches; detail pages show up to 3 related batches of the same category | Real data only, no invented content; it helps buyers plan pre-orders |
| ADR-C22 | 2026-12-18 | Accepted | Non-buyers see the reserve panel with a disabled button and the reason; guests get a Log in link with `?redirect=` | The spec forbids operator/admin orders; the server enforces it too (403) |

## Open decisions
- **D5** Image upload path (client → ImgBB vs a server proxy).
- **D8** Optional features: suggested second AI feature (Moyna storage tips), Bangla/English toggle, rating & review, invoice PDF.
