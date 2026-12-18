# KrishiHaat Client: Conventions

## Naming
| Thing | Convention | Example |
|---|---|---|
| React component file | PascalCase `.tsx` | `BatchCard.tsx` |
| Hook | `useX.ts` | `useCurrentUser.ts` |
| Other modules | kebab-case `.ts` | `auth-client.ts`, `server-fetch.ts` |
| Route folders | Next conventions, lower-case | `my-batches/[id]` |
| Feature API functions | verb + noun | `getBatches`, `createOrder`, `updateBatchStatus` |
| React Query keys | arrays from a factory | `batchKeys.list(params)`, `orderKeys.my(status)` |
| Zod schemas | `<thing>Schema` | `registerSchema`, `preOrderSchema` |

## Components
- Server Components by default. Add `"use client"` only for interactivity, hooks or browser APIs, and keep the client part small.
- Pages compose. Logic lives in `features/*` hooks and api files.
- No direct `axios` or `fetch` in components; use `features/<x>/api.ts`.
- Every list has a loading skeleton, an empty state (`EmptyState` with the right Moyna pose) and an error state.
- Every destructive action goes through `ConfirmDialog`. Every mutation shows a sonner toast for success and failure.
- Status colours only come from `constants/status.ts` via `StatusBadge`.
- Money: `formatBDT(n)` → `৳2,520`. Dates: `formatDate(d)` → `28 May 2027`.

## Styling
- Tailwind utilities with kit tokens (`bg-paddy-700`, `text-muted`). No raw hex in components.
- `cn()` for conditional classes. Headings use `font-display`; body uses the default `font-sans`.
- Breakpoints: mobile-first. Batch grid `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- Accessibility: visible focus rings, labels on every input, `alt` on every image, contrast ≥ 4.5:1 (kit colours checked).

## API contract
The server envelope is `{ success, message, data, meta? }`, with errors `{ success:false, message, errorCode, errors? }`.
`http.ts` unwraps `data` and returns `{ data, meta }`; it throws `ApiError`. Never read `response.data.data` in components.

## Git
- Conventional Commits: `feat(batches): server-driven filters in URL`, `fix(auth): keep session on reload`, `style: …`, `docs: …`, `chore: …`.
- One logical change per commit. These count toward the ≥ 20 meaningful client commits; never squash-merge.
- Never commit `.env.local`.
