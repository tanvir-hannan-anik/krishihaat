# KrishiHaat Client: Architecture

> Status: **implemented through Segment 11** (auth, route protection, frontend foundation). Designed in Segment 2. The API contract lives in the server repo (`krishihaat_server/docs/API.md`). This repo only consumes it.

## 1. Stack
| Concern | Choice | Notes |
|---|---|---|
| Framework | **Next.js 16 App Router**, React 19 | `proxy.ts` replaces `middleware.ts` in Next 16 (confirmed in the BetterAuth Next docs) |
| Language | TypeScript | Version pinned at scaffold. If `create-next-app` brings TS 7 and the tooling breaks, pin 5.9 |
| Styling | Tailwind CSS v4 + the kit theme (`KrishiHaat-UI-v2/Theme`) | Tokens: paddy, turmeric, khata, river, plum, neutral |
| Components | **shadcn/ui** (Radix primitives, code copied into `components/ui`) | Restyled to the kit; no competing theme system |
| Motion | `motion` (framer-motion) | Hero, batch cards (entrance + hover), scroll reveal |
| Auth | `better-auth/react` `createAuthClient` + `jwtClient` + `inferAdditionalFields` | Talks to its **own origin**; a rewrite proxies to the server |
| Server state | `@tanstack/react-query` + `axios` | Dashboards: caching, invalidation after mutations |
| Forms | `react-hook-form` + `zod` | Same rules as the server (duplicated on purpose; separate repos) |
| Toasts | `sonner` | No `alert()` anywhere |
| Charts | `recharts` | Admin overview |
| Icons | `lucide-react` + a custom X (Twitter) logo SVG | |
| Fonts | `next/font/google`: Anek Bangla (display), Hind Siliguri (body) | From the kit `fonts.ts` |

## 2. Folder structure
```
krishihaat/
├─ public/
│  ├─ brand/         # logo SVGs/PNGs from the kit
│  ├─ moyna/         # mascot poses
│  ├─ photos/        # optimised kit photos (hero, sections, seed fallbacks)
│  └─ favicon.ico, icon-*.png, site.webmanifest
├─ src/
│  ├─ proxy.ts                       # optimistic cookie gate (see §4)
│  ├─ app/
│  │  ├─ layout.tsx                  # <html> fonts, <Providers>, <Toaster>
│  │  ├─ globals.css                 # @import "tailwindcss" + kit theme + khata/stamp/tally
│  │  ├─ not-found.tsx               # farm-themed 404 + Back to Home
│  │  ├─ global-error.tsx            # own <html>; (main)/error.tsx and dashboard/error.tsx keep their chrome
│  │  ├─ (main)/                     # Navbar + Footer layout
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx                 # Home
│  │  │  ├─ loading.tsx
│  │  │  ├─ batches/page.tsx         # RSC: reads searchParams → GET /api/batches
│  │  │  ├─ batches/loading.tsx
│  │  │  ├─ batches/[id]/page.tsx    # RSC details; notFound() on 404
│  │  │  ├─ about/page.tsx
│  │  │  ├─ ask-moyna/page.tsx       # AI assistant page (navbar item)
│  │  │  ├─ login/page.tsx · register/page.tsx
│  │  │  ├─ payment/{success,fail,cancel}/page.tsx
│  │  │  └─ forbidden/page.tsx       # 403
│  │  └─ dashboard/                  # Dashboard layout (sidebar + top bar)
│  │     ├─ layout.tsx               # server: session required → <DashboardShell role>
│  │     ├─ page.tsx                 # redirects to the role's home
│  │     ├─ loading.tsx
│  │     ├─ profile/page.tsx
│  │     ├─ user/      layout.tsx (role guard) · page · orders/ · payments/
│  │     ├─ operator/  layout.tsx · page · add-batch/ · my-batches/ · my-batches/[id]/
│  │     └─ admin/     layout.tsx · page · crops/ · users/ · batches/ · transactions/
│  ├─ components/
│  │  ├─ ui/          # shadcn generated (button*, input, alert-dialog, sheet, tooltip, dropdown-menu, select, skeleton, badge…) *kit variants
│  │  ├─ brand/       # Logo (color | white | mark), SocialIcons (XLogo, Facebook, Instagram, YouTube)
│  │  ├─ layout/      # Navbar (+ full-screen mobile menu), Footer
│  │  │  └─ dashboard/ # ShellProvider, SidebarContainer, SidebarNav, Topbar, SessionParts (server)
│  │  └─ shared/      # StatusBadge, EmptyState, ErrorState, RouteError, PageHeader, StatStrip, ConfirmDialog,
│  │                  # Moyna, MoynaLoader, KgTally, Stamp, UserAvatar, ComingSoon (later: DataTable, Pagination)
│  ├─ features/                      # one folder per domain: api + hooks + components + schemas
│  │  ├─ auth/        # LoginForm, RegisterForm, GoogleButton, schemas, useCurrentUser
│  │  ├─ batches/     # api.ts, queries.ts, BatchCard, BatchGrid, BatchFilters, BatchForm, PreOrderPanel, BatchStatusActions
│  │  ├─ crops/       # api.ts, CropForm, CropTable
│  │  ├─ orders/      # api.ts, OrdersTable, OrderCardMobile
│  │  ├─ payments/    # api.ts, PaymentsTable, PaymentResult
│  │  ├─ admin/       # api.ts, UsersTable, RevenueChart
│  │  ├─ ai/          # api.ts, MoynaChat, DescriptionWriter
│  │  └─ profile/     # ProfileForm, ImageUpload
│  ├─ hooks/                         # useCurrentUser (session → user/role/isVerified), usePersistentFlag
│  ├─ lib/
│  │  ├─ format.ts                   # formatBDT (৳), formatKg, formatDate(Time), daysUntil, initials
│  │  ├─ api/errors.ts               # ApiError + errorMessage (shared by server and client code)
│  │  ├─ auth-client.ts              # createAuthClient({ baseURL: APP_URL, plugins:[jwtClient(), inferAdditionalFields(...)] })
│  │  ├─ api/http.ts                 # axios instance: baseURL=NEXT_PUBLIC_API_URL, Bearer interceptor, error normaliser
│  │  ├─ api/token.ts                # JWT cache: authClient.token(), refresh ~60 s before exp
│  │  ├─ api/server-fetch.ts         # RSC fetch for PUBLIC endpoints (revalidate / no-store)
│  │  ├─ session.server.ts           # getServerSession(): forwards request cookies to API_URL/api/auth/get-session
│  │  ├─ query-client.ts
│  │  ├─ env.ts                      # zod-validated env
│  │  └─ utils.ts                    # cn, formatBDT (৳), formatDate, daysUntil
│  ├─ constants/
│  │  ├─ districts.ts · categories.ts
│  │  ├─ status.ts                   # from the kit status-badges.ts, the single badge colour source
│  │  ├─ routes.ts                   # ROLE_HOME = { user:"/dashboard/user", operator:…, admin:… }
│  │  ├─ nav.ts                      # PUBLIC_NAV, DASHBOARD_NAV per role, DASHBOARD_EYEBROW, isNavActive
│  │  └─ site.ts                     # tagline, contact, socials (kit placeholders, ADR-C16)
│  ├─ providers/Providers.tsx        # QueryClientProvider (+ ThemeProvider if dark mode is picked)
│  └─ types/                         # ApiResponse<T>, ApiError, Batch, Crop, Order, Payment, SessionUser
├─ docs/ · CLAUDE.md · README.md · .env.example · next.config.ts · components.json
```

**Placement rule:** a component used by one feature lives in `features/<x>/`. Once a second feature needs it, it moves to `components/shared/`. Pages stay thin: data loading plus composition.

## 3. Communication with the server

| Traffic | Path | Transport | Auth |
|---|---|---|---|
| Auth (sign-in/up, session, update-user, token, OAuth) | `/api/auth/*` on the **client origin** | Next rewrite → `${API_URL}/api/auth/*` | First-party httpOnly cookie |
| Public reads in RSC (home, /batches, details) | `${API_URL}/api/...` | `fetch` on the server | none |
| Protected calls (orders, dashboards, AI, admin) | `${NEXT_PUBLIC_API_URL}/api/...` | axios (browser) via CORS | `Authorization: Bearer <BetterAuth JWT>` |
| Payment | browser → `gatewayUrl` (SSLCommerz) → server callback → 303 to `/payment/*` | | |

`next.config.ts`:
```ts
async rewrites() { return [{ source: "/api/auth/:path*", destination: `${process.env.API_URL}/api/auth/:path*` }]; }
```

### Token lifecycle (Challenge 2)
1. After login, `useSession()` holds the user (name, image, role).
2. `http.ts` request interceptor → `getToken()` returns the cached JWT or calls `authClient.token()`, then sets the Bearer header.
3. On 401 → clear the cache, refetch the token once, retry once. If it still fails the error is surfaced (the session itself is gone, so the next navigation hits the route gates).
5. The token lives in memory only (`lib/api/token.ts`), never in localStorage; one in-flight request is shared; refreshed 60 s before `exp` (15-minute tokens).
4. On sign-out → clear the token cache and `queryClient.clear()`.

### Error handling
- `http.ts` turns every failure into `ApiError { status, code, message, fieldErrors? }` (the server envelope: `errorCode`, `errors[]`).
- Mutations: `onError → toast.error(err.message)`; field errors are mapped onto react-hook-form via `setError`.
- Queries: an inline error state with Retry. A 403 inside the dashboard sends the user to `/forbidden`.
- AI: 429 `AI_RATE_LIMITED` → Moyna "sorry" pose + a friendly retry message.
- Route-level crashes → `error.tsx`; unknown routes or batches → `not-found.tsx`.

## 4. Route protection (fixes the reload-redirect risk)
Three layers, from cheapest to authoritative:
1. **`proxy.ts`** (optimistic): matcher `/dashboard/:path*`, `/payment/:path*`, `/login`, `/register`. Uses `getSessionCookie(request)`:
   - No cookie on a protected route → `/login?redirect=<path>`.
   - On /login or /register the session is **validated** (one `get-session` call), not just the cookie, so a stale cookie never causes a loop. Valid → `safeRedirect(?redirect)` or `/dashboard` (which redirects to the role home).
2. **`dashboard/layout.tsx`** (server): `RoleGate` → `getServerSession()` (React `cache`, one lookup per request) forwards cookies to the API. No session → `redirect("/login?redirect=<x-pathname>")`. With Cache Components this runs inside `<Suspense>`: the shell is prerendered and the redirect is streamed.
3. **`dashboard/<role>/layout.tsx`** (server): `<RoleGate role="…">`; wrong role → `redirect(ROLE_HOME[role])` (the spec allows "own dashboard"). `/forbidden` is used for API 403s.

**Post-login redirect:** `?redirect=` is accepted only via `safeRedirect` (relative, not `//`, not /login or /register). Email login goes to it or straight to the role home (role comes back in the sign-in response); Google uses `callbackURL = origin + (redirect ?? "/dashboard")`.

**Prefetches:** Next strips `next-router-prefetch` from `request.headers` inside the proxy, so `/login` and `/register` are matched with `missing: [{ type: "header", key: "next-router-prefetch" }]`. A redirected prefetch is unusable. A page that still comes from the prefetch cache is handled by `GuestOnly`, which redirects a signed-in user on the client.

The cookie is first-party and both checks run on the server, so **reloading any private route keeps the user in place with no flash** (G9, G10).
The API still enforces everything again; the client guards are UX only.

## 5. Rendering strategy
| Page | Rendering | Reason |
|---|---|---|
| Home, /batches, /batches/[id], /about | Server Components; availability reads are `no-store` and stream inside `<Suspense>` (frame prerendered) | SEO; reload-safe; Challenge 1 filters come from `searchParams` |
| Filters / search / sort / pagination | Client component that writes URL params (`router.push`, page reset to 1) | State lives in the URL |
| Pre-order panel, Moyna chat, all dashboards, profile | Client Components + React Query | Need a token and interactivity |
| Payment result pages | Client (reads `?tranId`, fetches the order with the token) | |

## 6. Design system
- Theme tokens come straight from `KrishiHaat-UI-v2/Theme/krishihaat-v2-theme.css` (Tailwind v4 `@theme`).
- shadcn CSS variables (`--primary`, `--destructive`…) map to kit tokens (paddy-700, khata-600…), so shadcn components follow the brand without per-use overrides.
- Brand primitives: `.khata` (order panel, receipts), `.stamp` (SOLD OUT / PAID / REFUND PENDING), `.kg-tally` (availability).
- One `StatusBadge` reads `constants/status.ts`, so colours are identical in every dashboard.
- Buttons follow the kit components sheet: primary (paddy), reserve (turmeric), outline, danger (khata), disabled.
- `BatchCard` is fixed-ratio (image `aspect-[4/3]`), `h-full flex-col`, so every grid has equal-height cards.

**Where the UI kit gives way to the spec:**
- The order panel adds read-only Name/Email plus Delivery District.
- Details uses a single image (the schema has one `image`).
- There is no notification bell.

## 7. Environments
| Variable | Exposure | Dev | Prod |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | browser | `http://localhost:3000` | client Vercel URL |
| `NEXT_PUBLIC_API_URL` | browser | `http://localhost:5000` | server URL |
| `API_URL` | server only (rewrites, RSC fetch) | `http://localhost:5000` | server URL |
| `NEXT_PUBLIC_IMGBB_API_KEY` | browser | only if D5 = client upload | |

The client holds **no secrets**. BetterAuth, Google, SSLCommerz and Gemini secrets live only on the server.

## 8. Deployment
- Vercel project `krishihaat`, framework preset Next.js, env vars as above.
- After the first deploy: add the client URL to the server's `CLIENT_URL` (CORS + trustedOrigins), set the server's `BETTER_AUTH_URL` to the client URL, add the Google redirect `https://<client>/api/auth/callback/google`.
- Smoke test: hard-reload every route logged out and logged in (each role), complete the Google login, complete a sandbox payment end to end.

## 9. Frontend foundation (Segment 11)

### Layouts
| Area | Layout | Loading (L6) | Errors |
|---|---|---|---|
| Public `(main)` | `Navbar` (sticky, turmeric underline on the active link, full-screen mobile menu = kit M2) + page + `Footer` | `(main)/loading.tsx` → `MoynaLoader` (kit "Loading" screen) | `(main)/error.tsx` → `RouteError` inside navbar/footer |
| Dashboard | `ShellProvider` → `SidebarContainer` (260 px, 76 px collapsed, khata margin rule; left sheet below `lg`) + `Topbar` + page | `dashboard/loading.tsx` → `DashboardSkeleton` (title, stat strip, two panels) | `dashboard/error.tsx` → `RouteError` inside the shell |
| Root | n/a | n/a | `global-error.tsx` (own document), `not-found.tsx` |

```
dashboard/layout.tsx (static shell, prerendered)
└─ ShellProvider (mobile sheet state)
   ├─ SidebarContainer ── <Suspense SidebarSkeleton> SessionSidebar (server: getServerSession) → SidebarNav (client)
   └─ column
      ├─ <Suspense TopbarSkeleton> SessionTopbar (server) → Topbar (client; follows the live session after edits)
      └─ main → <Suspense DashboardSkeleton> RoleGate → role layout (RoleGate role) → page
```
`getServerSession` is wrapped in React `cache`, so the three session reads are one request to the API.

### Role-based navigation
`constants/nav.ts` is the single menu definition: `DASHBOARD_NAV[role]` (icons, `exact` for overview pages, `needsVerification` for the operator's *Add a batch*). Active state uses `isNavActive`. Every menu entry has a route; pages built in later segments currently render `DashboardPlaceholder` behind the real role gate.

### Shared building blocks (use these, don't restyle per page)
| Need | Component |
|---|---|
| Page title | `PageHeader` (eyebrow from `DASHBOARD_EYEBROW[role]`, `size="page"` on public pages) |
| Status pill | `StatusBadge status="dispatched"`, or a raw server value like `"VALID"` |
| KPI row | `StatStrip` / `StatStripSkeleton` |
| Empty / error | `EmptyState` (Moyna pose + up to 2 actions), `ErrorState` (retry) |
| Destructive action | `ConfirmDialog` (async `onConfirm`, stays open while pending, optional extra fields) |
| Brand marks | `KgTally`, `Stamp`, `Moyna`, `UserAvatar` (role-coloured initials) |
| Signed-in user in client UI | `useCurrentUser()` → `{ user, role, isLoggedIn, isPending, isVerified }` |
| Data | feature `api.ts` → `apiGet/apiPost/apiPatch/apiPut/apiDelete` (browser, Bearer) or `serverFetch` (RSC, public) |

## 10. Public pages (Segment 12)
| Route | Built from | Data |
|---|---|---|
| `/` | `features/home/components/*` (Hero + ClosingSoon, LatestBatches, HowItWorks, HarvestCalendar, SellerCta) | `getBatches` (server, `no-store`) |
| `/batches` | `BatchFilters` (client, writes the URL) + `BatchGrid` + `Pagination` (server links) | `parseBatchQuery(searchParams)` → `getBatches({...q, limit: 9})` |
| `/batches/[id]` | `BatchFacts`, `OperatorCard`, `ReservePanel` (client), `MobileReserveBar`, related batches | `getBatch` (React `cache`, shared with `generateMetadata`); 404/400 → `not-found.tsx` |
| `/payment/{success,sold-out,fail,cancel,pending}` | `PaymentResult` (client) | `useOrderByTran`, `useVerifyPayment`, `useMyPayments` |
| `/about` | static | none |

**Order flow:** `ReservePanel` decides the state (closed → sold out → expired → session loading → guest → non-buyer → buyer form). The buyer form posts `{batchId, quantityKg, deliveryAddress, buyerPhone, deliveryDistrict}` via `useCreateOrder`, then `window.location.assign(gatewayUrl)`. Totals shown are display-only; the server computes the charge.

**Server reads** live in `features/batches/api.server.ts` (`server-only`): `getBatches`, `getBatch`, `requestTime`. Client mutations and token-bound reads live in `features/*/api.ts` hooks.

**Motion:** `Reveal` (scroll-in) and `HeroIntro` use `motion`; `MotionConfig reducedMotion="user"` in `Providers`.

**Navbar** is wrapped in `<Suspense fallback={<NavbarFallback/>}>` because `usePathname` on dynamic routes needs it under Cache Components.

**Gotcha:** a horizontal scroll box (`overflow-x-auto`) must be `relative`, or `sr-only` children (absolute) escape it and widen the page on phones.

## 11. Dashboards (Segment 13)
| Route | Component | API (Bearer) |
|---|---|---|
| `/dashboard/user` | `BuyerOverview` | `GET /orders/my` |
| `/dashboard/user/orders` | `BuyerOrders` (`?status=`) | `GET /orders/my` |
| `/dashboard/user/payments` | `BuyerPayments` | `GET /payments/my` + `/orders/my` |
| `/dashboard/operator` | `OperatorOverview` | `GET /users/me`, `/operator/stats` (verified), `/batches/mine` |
| `/dashboard/operator/add-batch` | `AddBatchView` → `BatchForm` | `GET /crops`, `POST /batches` |
| `/dashboard/operator/my-batches` | `MyBatches` + `BatchActions` | `GET /batches/mine`, `PATCH /batches/:id/status`, `DELETE /batches/:id` |
| `/dashboard/operator/my-batches/[id]/edit` | `EditBatchView` → `BatchForm` | `PATCH /batches/:id` (changed fields only) |
| `/dashboard/operator/my-batches/[id]/orders` | `BatchOrdersView` | `GET /batches/:id/orders` |
| `/dashboard/admin` | `AdminOverview` | `GET /admin/stats`, `/admin/users`, `PATCH /admin/users/:id/verify` |
| `/dashboard/admin/crops` | `AdminCrops` + `CropDialog` | `GET /admin/crops`, `POST/PATCH/DELETE /crops` |
| `/dashboard/admin/users` | `AdminUsers` | `GET /admin/users`, `PATCH /admin/users/:id/verify` |
| `/dashboard/admin/batches` | `AdminBatches` (read-only) | `GET /admin/batches` |
| `/dashboard/admin/transactions` | `AdminTransactions` | `GET /admin/payments` (+ revenue `meta`) |
| `/dashboard/profile` | `ProfileView` | `GET /users/me`, BetterAuth `update-user` |

**Shared dashboard pieces:** `FilterChips` + `useChipValue` (URL filters), `DataTable` (table ≥ md, cards below; wrapper is `relative`), `Panel`, `Thumb`, `DistrictSelect`, `charts/BarChart` + `charts/AreaChart` (+ `ChartTable`), `KgTally tone="sold"`, `useNow` (minute clock for countdowns, 0 during SSR), `applyFieldErrors` (server field errors → RHF).

**Writes:** every destructive or irreversible action (delete batch, cancel/dispatch/deliver, delete crop, remove verification) goes through `ConfirmDialog`; success and failure are sonner toasts; mutations invalidate their query family (`operator`, `crops`, `admin`, `orders`).

**Gotchas:** a grid that holds charts needs `grid-cols-1` (or `min-w-0` items) on phones, or the label row widens the page. Hidden (Activity) routes keep their DOM, so duplicate element ids exist off-screen; tests use `:visible`.

## 12. Moyna, the AI helper (Segment 14)
- **One conversation, two views.** `features/moyna/store.ts` is a small external store (`useSyncExternalStore`) shared by the floating `MoynaLauncher` and the `/ask-moyna` page (`AskMoynaView`). Conversations are saved in `localStorage` under `kh-moyna-v1:<user id>` (20 chats × 60 messages max); guests keep nothing, and another account on the same browser never sees them.
- **Engine.** `useMoynaChat` sends `POST /api/ai/assistant` `{ message, history }` (last 8 turns, ≤ 1500 chars each; error notices are never sent back) through `lib/api/http.ts` (Bearer JWT). The server answers buyers only, builds the batch snapshot and returns `batches` from the database; the client renders those as cards and the reply as safe text (`MoynaText`: paragraphs, lists, **bold**; never HTML).
- **Errors.** 429 → sleep pose + "free AI limit reached", 503 → "resting", 401/403/network → friendly notices; the question is put back in the composer. Provider error text is never shown.
- **Access.** Guests see a log-in prompt (redirect back to the page); operators/admins see a "buyers only" note on `/ask-moyna`, and the launcher, the home band and the batch tips card are hidden for them.
- **Launcher.** Fixed bottom-right (above the phone "Reserve" bar on batch pages); hidden on `/ask-moyna`, `/login`, `/register`, `/payment/*` and operator/admin dashboards. Greets once per browser session, bobs and hops (motion; reduced-motion respected), Escape closes, full screen on phones. `moynaStore.ask(question)` opens it and asks at once (batch tips, home chips) in a new conversation.
- **Full-body corner Moyna** (`MoynaCharacter` + `activities.ts`, owner request): an inline SVG rig built from the kit pose shapes (head, eyes, eyelids, beak, wings, legs, gamcha as separate animated parts) on a solid cream disc. `useMoynaActivity` picks a new random activity every 2–6.5 s, never one of the last three: wave, idle, cool (gradient-rimmed black sunglasses), dance (headphones), sing (notes), wink, funny (cross-eyes, tongue), fight (boxing gloves), attitude, juggle (mangoes), party (hat, confetti), spin, love (hearts), and sleep, always followed by wake. Hover/tap pokes her (wakes her, or a reaction); `listen` while the panel is open, `think` while an answer is pending. Pupils follow the pointer. `data-moyna-activity` on the button exposes the current one for tests. Reduced motion via `MotionConfig`.
- **Poses** follow the kit rules: hello (welcome), think (waiting), talk (answer), sorry (error), sleep (limit / unavailable).
- **Page scrollbar** is hidden site-wide (`html { scrollbar-width: none }`, owner request); scroll areas inside panels use the thin themed `.kh-thin-scroll`.

