# Progress Log (client)

Update at the end of every segment. Master checklist: workspace `../REQUIREMENTS-CHECKLIST.md` (not committed).

**Meaningful commits: 54 / 20** (pushed through Segment 13; Segment 14 in progress)

| Segment | Date | Scope | Client outcome | Commits |
|---|---|---|---|---|
| 1 | 2026-12-18 | Audit | Repo found empty (no commits) | 0 |
| 2 | 2026-12-18 | Architecture | Docs: ARCHITECTURE, CONVENTIONS, DECISIONS, PRD, CLAUDE.md, README, `.env.example`, `.gitignore`. **No code yet.** Awaiting approval | see below |
| 3–4 | 2026-12-18 | Scaffold + authentication | Next 16.5 (Cache Components, React Compiler), Tailwind 4 with kit tokens, Anek Bangla + Hind Siliguri, shadcn (radix-nova) + kit button variants, brand/Moyna/photo assets. Auth: BetterAuth client (jwtClient + additional fields), `/api/auth` rewrite, in-memory JWT cache + axios Bearer client, `proxy.ts`, cached `getServerSession`, `RoleGate` (session + role, inside Suspense). UI: auth-aware Navbar (skeleton, avatar menu, role badge, logout, mobile menu), footer, `/login` + `/register` (kit split screen, zod + RHF, errors under fields, toasts, live password checklist, 64-district grouped select, farm name for operators, Google button), dashboards with role gates + `/users/me` welcome card + operator verification banner, `/forbidden`, `not-found`. **Verified:** typecheck, lint, production build (dashboards PPR), 30/30 e2e checks against the real API | see below |
| 4 (fixes) | 2026-12-18 | Auth bug pass | Real-browser test (Edge via playwright-core): (1) the `/login` and `/register` proxy redirect broke router prefetches right after sign-in (failed RSC requests); fixed with a matcher `missing: next-router-prefetch` rule plus a `GuestOnly` client guard; (2) the district Select switched from uncontrolled to controlled; now always controlled; (3) navbar links 404'd; added placeholder pages for /batches, /ask-moyna, /about. Verified in the browser on dev and production builds with no console errors; 30/30 API e2e | – |

| 5 | 2026-12-18 | Role-based route protection | `/dashboard/profile` (any role, read-only view from `/users/me`; email, role and verification shown as locked) + "My profile" in the avatar menu. Existing guards confirmed: proxy (logged out → `/login?redirect=`), `RoleGate` (wrong role → own dashboard), return to the requested page after login. **Verified:** typecheck, lint, production build; 21/21 route checks on `next start` against the real API (4 protected areas logged out, 3 roles × 3 dashboards, profile for every role, redirect-back, forged cookie, role change applied on next load) | 3 |

| 6–10 | 2026-12-18 | Server segments | Client untouched | – |
| 11 | 2026-12-18 | Frontend foundation | Audited the UI kit (theme, status map, 43 screens) against the client. **Shell:** kit dashboard layout (sidebar with khata margin rule, soft-green active item, Ask Moyna card, Back to website + Log out; collapsible to icons, remembered; left sheet below `lg`) + top bar (photo, name, role badge, Home) with role menus from `constants/nav.ts`; frame prerendered, session parts stream. **Public chrome:** navbar to the kit (turmeric active underline, Sell your harvest / Login / Create account, full-screen M2 mobile menu), full footer (categories, contact, socials with the X logo, cached year). **Building blocks:** StatusBadge (kit colours), EmptyState/ErrorState, PageHeader, StatStrip, ConfirmDialog, MoynaLoader, KgTally, Stamp, UserAvatar; `useCurrentUser`; `lib/format.ts`; shared `ApiError`, `serverFetch`, `apiPost/Patch/Put/Delete`. **Routes:** role-gated placeholders for every dashboard menu entry; `loading.tsx` + `error.tsx` for public and dashboard, `global-error.tsx`. **Fixed during testing:** hydration error #418 on reload with the sidebar collapsed (ADR-C13). **Verified:** typecheck, lint, production build; 56/56 real-browser checks (Edge, isolated API + in-memory DB): guest/buyer/operator/admin menus, active states, wrong-role redirects, reload on private routes, collapse persistence, sidebar logout + toast, mobile menu and sheet, no horizontal overflow at 390/820 px, no console errors | 10 |
| 12 | 2026-12-18 | Public pages | **Home:** kit hero (`rice_farmer.jpg`, Browse harvests / Sell your harvest → operator sign-up) with the khata *Closing soon* panel, the 6 newest open batches with kilos left + category chips, 4-step *How a pre-order works*, a **harvest calendar** built from real batches (Bangla seasons, current month), seller band. **/batches:** server search (title/crop), category + district (by division) filters, sort (newest, price ↑↓, harvest date), 9 per page; all state in the URL, filters reset to page 1, debounced search, Back/reload safe, invalid params ignored; skeletons + three empty states. **/batches/[id]:** facts (harvest date + countdown, minimum, delivery, kg left with tally), description, operator card, related batches, mobile sticky reserve bar, not-found page. **Reserve panel:** closed/sold-out/expired states; guest → login with `?redirect=` back; operator/admin see a disabled button with the reason; buyer form (read-only name/email, phone, district, address prefilled; zod min/max per batch; display-only live total) → `POST /orders` → gateway redirect; API errors → field errors or toast, stock errors refresh the page. **Payment pages** (success, sold-out, fail, cancel, pending) render from the order's real state (`/orders/by-tran`), not the URL. **About** to the kit with FAQ. **Fixed during testing:** home horizontal scroll on phones (sr-only cells escaping the calendar's scroll box). **Verified:** typecheck, lint, build; 64/64 real-browser checks (Edge, isolated API + in-memory DB), no console/HTTP errors | 10 |
| 13 | 2026-12-18 | Role dashboards | **Shared:** URL filter chips (`?status=`, reload/Back safe), `DataTable` (table from `md`, kit M5 cards below), `Panel`, `Thumb`, `DistrictSelect`, kit bar + area charts (one series, hover/focus tooltips, *Show as table*), shadcn dialog/textarea/switch. **Buyer:** overview (total/active orders, kilos, spent, recent orders, coming to you, unfinished payment → check), My orders with 7 status chips, Payment history (refund-pending shown from the order). **Operator:** overview from `/operator/stats` + kilos-per-batch chart + *Needs you* status moves; unverified → waiting banner, locked figures, no form; Add/Edit batch (zod mirror of the server rules, crop locked on edit, PATCH only changed fields, live buyer-card preview); My batches (chips, view, buyers, edit, delete when nothing sold, cancel with refund when sold, dispatch, deliver, all behind confirm dialogs; toast reports the order cascade); per-batch buyer list with server summary + CSV. **Admin:** overview from `/admin/stats` (revenue by category, orders per month, verification queue), Crops (category chips, add/edit dialog, activate/deactivate, delete with in-use toast), Users (5 tabs, verify / remove verification), All batches (read-only), Transactions (server revenue meta). **Profile:** kit 50 edit form via BetterAuth update-user; email/role locked; top bar updates without reload. **Fixed during testing:** phone overflow on chart pages (grid min-width). **Verified:** typecheck, lint, build; 110/110 real-browser checks per role (buyer, unverified + verified operator, admin), figures compared with the API, server 403s for unverified create and role change, phone/tablet overflow, no console/HTTP errors | 12 |
| 14 (in progress) | 2026-12-18 | Stripe as the payment gateway | Server now opens Stripe Checkout (owner request; SSLCommerz sandbox unreachable, server ADR-052). Client unchanged in flow (it follows `gatewayUrl`); wording no longer hard-codes SSLCommerz: the reserve button and toast name the gateway the server returned, result pages name the order's `gateway`, About/How-it-works/admin copy is gateway-neutral. Types: `PaymentGateway`, `GATEWAY_LABEL`, `gateway` on orders/payments/create result. ADR-C29. **Verified:** typecheck, lint. Real Stripe round trip waits for the owner's `sk_test_` key | 1 |
| 14 (cont.) | 2026-12-18 | Moyna chat + kit gaps | Owner request after comparing with the Figma board. **Moyna:** animated floating launcher bottom-right (greeting bubble, bob/hop, pose per state), chat panel (desktop card, full screen on phones), full `/ask-moyna` page with earlier chats (delete with confirm), suggestion chips, batch cards from the API, typing indicator, friendly 429/503/401/403 notices with the question kept; guests → log-in prompt, operators/admins → hidden / buyers-only note. **Kit gaps:** home operators band with live figures, home Ask Moyna band, batch details "Ask Moyna about this crop". Page scrollbar hidden. ADR-C30–C32. **Verified:** typecheck, lint, build; 45/45 Edge checks on an isolated stack (guest, buyer with real Gemini answers + DB batch cards, reload persistence, full page, 429, delete, batch tips, operator, mobile full-screen panel, reserve-bar offset, no sideways scroll, no console errors) | 5 |
| 14 (cont.) | 2026-12-18 | Full-body animated Moyna | Owner request: the corner launcher shows Moyna's full body on a cream disc doing a new random activity every few seconds (sunglasses, dance, sing, wink, funny face, boxing, attitude, juggle, party, spin, love, sleep → wake); hover pokes her, listens/thinks with the chat. ADR-C33. **Verified:** typecheck, lint, build; Edge on desktop and phone: 12 distinct activities seen in 75 s, hover reaction, listen when open, no horizontal overflow, no console errors | 2 |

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

## Segment 11 commits
14. `feat(ui): add sheet, alert dialog and tooltip primitives`
15. `refactor(api): share ApiError with server code and add mutation helpers`
16. `feat(core): add formatters, status map, categories, site and nav config`
17. `feat(shared): add status badge, empty and error states, page header, stat strip and confirm dialog`
18. `feat(layout): rebuild the navbar and mobile menu to the UI kit`
19. `feat(layout): build the full footer with categories, contact and the X logo`
20. `feat(dashboard): add sidebar and top bar shell with role-based menus`
21. `feat(dashboard): add role-gated placeholder pages for every dashboard route`
22. `feat(app): add loading states and error boundaries`
23. `docs: record segment 11 frontend foundation`

## Segment 12 commits
24. `chore(ui): add motion with reduced-motion aware scroll reveals`
25. `feat(batches): add domain types, URL query parsing and server API reads`
26. `feat(batches): add batch card, grid skeletons and URL pagination`
27. `feat(batches): build harvest list with server search, filters and sort in the URL`
28. `feat(orders): add order and payment query hooks`
29. `feat(batches): add batch details with buyer pre-order panel and role gating`
30. `feat(payments): render payment result pages from the real order state`
31. `feat(home): add hero, closing soon, latest batches, how it works and harvest calendar`
32. `feat(about): build the about page with lifecycle, account types and FAQ`
33. `feat(layout): stream the navbar behind a fallback and link sellers to operator sign-up`
34. `docs: record segment 12 public pages`

## Segment 13 commits
35. `feat(ui): add dialog, textarea and switch primitives`
36. `feat(shared): add filter chips, responsive data table, panels and kit charts`
37. `feat(api): add dashboard types and protected operator, crop, admin and order hooks`
38. `feat(buyer): build overview, order history with status filters and payment history`
39. `feat(operator): build overview with verification state, server stats and kilos chart`
40. `feat(operator): add and edit batches with live buyer preview`
41. `feat(operator): manage my batches, status moves and per-batch buyer list`
42. `feat(admin): build platform overview with stats, charts and verification queue`
43. `feat(admin): manage crops with add/edit dialog, activation and guarded delete`
44. `feat(admin): add users with operator verification, all batches and transactions`
45. `feat(profile): edit name, photo, phone, district, address and farm name`
46. `docs: record segment 13 dashboards`
47. `feat(payment): name the payment gateway the server chose`
48. `feat(moyna): add the chat engine with saved conversations`
49. `feat(moyna): add the animated floating launcher and the Ask Moyna page`
50. `feat(home): add the live operators band, the Moyna band and batch tips`
51. `style: hide the page scrollbar`
52. `docs: record the Moyna chat and kit gap work`
53. `feat(moyna): full-body animated Moyna in the corner with random activities`
54. `docs: record the full-body Moyna`
55. `feat(batches): page numbers with "Page x of y" under the pager`
56. `fix(images): load locally seeded photos from the site's own /photos folder`
57. `feat(moyna): full-screen Ask Moyna page with the input pinned at the bottom`
58. `refactor(moyna): give /ask-moyna its own footer-less layout`
59. `feat(i18n): add an English / Bangla switch to the navbar`
60. `feat(i18n): translate the public pages into Bangla`
61. `docs: record the Ask Moyna layout and the Bangla switch`
62. `feat(i18n): translate the dashboard shell and shared building blocks`
63. `feat(i18n): translate the buyer, operator and admin dashboards`
64. `docs: record the dashboard translation`

## Owner actions
- Rename the client's `.env` to `.env.local` (G4 asks for `.env.local`; both are git-ignored and Next loads either).
- Replace the kit placeholder contact details and social URLs in `src/constants/site.ts` (ADR-C16).
- Add SSLCommerz sandbox credentials to the server `.env` to test a real payment round trip (without them `POST /orders` returns 503 and the panel shows that as a toast).
- Register the Google redirect URI and test Google sign-in in a browser (server `docs/AUTH-SETUP.md`).

## Next
- Segment 14 per plan. `WelcomeCard` and `DashboardPlaceholder` are no longer used; delete them only with the owner's approval. Ask Moyna is still a placeholder until the AI segment.

## Known risks / spikes
- `/api/auth` rewrite: verified locally (`next start`); Vercel and the live Google round trip still to verify.
- TypeScript pinned to 5.x (resolved).
