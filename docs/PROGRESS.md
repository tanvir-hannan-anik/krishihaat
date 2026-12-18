# Progress Log (client)

Update at the end of every segment. Master checklist: workspace `../REQUIREMENTS-CHECKLIST.md` (not committed).

**Meaningful commits: 13 / 20** (Segments 2–5, pushed 2026-12-18)

| Segment | Date | Scope | Client outcome | Commits |
|---|---|---|---|---|
| 1 | 2026-12-18 | Audit | Repo found empty (no commits) | 0 |
| 2 | 2026-12-18 | Architecture | Docs: ARCHITECTURE, CONVENTIONS, DECISIONS, PRD, CLAUDE.md, README, `.env.example`, `.gitignore`. **No code yet.** Awaiting approval | see below |
| 3–4 | 2026-12-18 | Scaffold + authentication | Next 16.5 (Cache Components, React Compiler), Tailwind 4 with kit tokens, Anek Bangla + Hind Siliguri, shadcn (radix-nova) + kit button variants, brand/Moyna/photo assets. Auth: BetterAuth client (jwtClient + additional fields), `/api/auth` rewrite, in-memory JWT cache + axios Bearer client, `proxy.ts`, cached `getServerSession`, `RoleGate` (session + role, inside Suspense). UI: auth-aware Navbar (skeleton, avatar menu, role badge, logout, mobile menu), footer, `/login` + `/register` (kit split screen, zod + RHF, errors under fields, toasts, live password checklist, 64-district grouped select, farm name for operators, Google button), dashboards with role gates + `/users/me` welcome card + operator verification banner, `/forbidden`, `not-found`. **Verified:** typecheck, lint, production build (dashboards PPR), 30/30 e2e checks against the real API | see below |
| 4 (fixes) | 2026-12-18 | Auth bug pass | Real-browser test (Edge via playwright-core): (1) the `/login` and `/register` proxy redirect broke router prefetches right after sign-in (failed RSC requests); fixed with a matcher `missing: next-router-prefetch` rule plus a `GuestOnly` client guard; (2) the district Select switched from uncontrolled to controlled; now always controlled; (3) navbar links 404'd; added placeholder pages for /batches, /ask-moyna, /about. Verified in the browser on dev and production builds with no console errors; 30/30 API e2e | – |

| 5 | 2026-12-18 | Role-based route protection | `/dashboard/profile` (any role, read-only view from `/users/me`; email, role and verification shown as locked) + "My profile" in the avatar menu. Existing guards confirmed: proxy (logged out → `/login?redirect=`), `RoleGate` (wrong role → own dashboard), return to the requested page after login. **Verified:** typecheck, lint, production build; 21/21 route checks on `next start` against the real API (4 protected areas logged out, 3 roles × 3 dashboards, profile for every role, redirect-back, forged cookie, role change applied on next load) | 3 |

## Suggested commits (on approval)
1. `docs: add architecture, PRD and project context`
2. `chore: scaffold Next.js 16 app with Tailwind v4 and shadcn/ui`
3. `feat(theme): apply KrishiHaat kit tokens, fonts and brand assets`
4. `feat(auth): add BetterAuth client, auth rewrite and API token client`
5. `feat(auth): add route proxy, server session and role gates`
6. `feat(auth): build login and register pages`
7. `feat(layout): add auth-aware navbar, footer and dashboard placeholders`

## Segment 5 commits
11. `feat(profile): add read-only profile page for every role`
12. `feat(layout): link the profile page from the account menu`
13. `docs: record segment 5 route protection`

## Next
- Owner: register the Google redirect URI and test Google sign-in in a browser (server `docs/AUTH-SETUP.md`).
- Segment 6 per plan (crop management UI on top of the guards).

## Known risks / spikes
- `/api/auth` rewrite: verified locally (`next start`); Vercel and the live Google round trip still to verify.
- TypeScript pinned to 5.x (resolved).
