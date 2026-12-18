# CLAUDE.md: KrishiHaat Client

Working context for AI assistants and contributors. Read this first, then `docs/PROGRESS.md`.

## What this is
The Next.js frontend for **KrishiHaat**, a farm-to-home harvest pre-order platform (Programming Hero Assignment 10). The API is a separate repo (`krishihaat_server`). **Never put server code or server docs here.** The API contract is the server's `docs/API.md`.

## Read before changing anything
| Doc | Use it for |
|---|---|
| `docs/PRD.md` | Pages, acceptance criteria, UX rules |
| `docs/ARCHITECTURE.md` | Folders, server communication, auth/token flow, route protection, rendering |
| `docs/CONVENTIONS.md` | Naming, component rules, styling, commits |
| `docs/DECISIONS.md` | ADRs + open decisions |
| `docs/PROGRESS.md` | Segment log, commit count, next step |
| `../KrishiHaat-UI-v2/` | The design source of truth (previews, theme, logo, mascot, photos) |

## Hard rules
- Design follows the KrishiHaat UI v2 kit, except where the assignment requires otherwise (see ADR-C07).
- No secrets in the client. Only `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `API_URL` (+ maybe an ImgBB key).
- Auth requests go to the client's own `/api/auth/*` (rewritten). API requests go through `lib/api/http.ts` with a Bearer JWT.
- Never compute totals for the server; the live price summary is display-only.
- Toasts (sonner) instead of alerts; ConfirmDialog before destructive actions; status colours only via `StatusBadge`.
- Don't delete existing code without the owner's approval.

## Commands (after scaffolding)
```
npm run dev        # http://localhost:3000 (expects the API on :5000)
npm run build
npm run lint
npm run typecheck
```

## Update protocol (every segment)
1. Update `docs/PROGRESS.md` (row + commit count + next).
2. Update `docs/ARCHITECTURE.md` if structure or flows changed; add ADRs to `docs/DECISIONS.md`.
3. Tick items in the workspace `REQUIREMENTS-CHECKLIST.md` (not committed).
