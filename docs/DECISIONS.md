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

## Open decisions
- **D5** Image upload path (client → ImgBB vs a server proxy).
- **D8** Optional features: suggested second AI feature (Moyna storage tips), Bangla/English toggle, rating & review, invoice PDF.
