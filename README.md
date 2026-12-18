<div align="center">

<img src="public/brand/krishihaat-logo-horizontal.svg" alt="KrishiHaat" height="56" />

# KrishiHaat

**Farm-to-Home Harvest Pre-Order Platform**

Pre-order this season's harvest by the kilo, straight from verified farmer groups across Bangladesh. Pay once, receive it after harvest day.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-animations-FF4D8D)
![BetterAuth](https://img.shields.io/badge/Auth-BetterAuth-20583C)

[Live site](#-links) · [Server repo](https://github.com/tanvir-hannan-anik/krishihaat_server) · [Architecture](docs/ARCHITECTURE.md) · [Product spec](docs/PRD.md)

</div>

> **Status:** 🚧 In active development. The live link, screenshots and test credentials will be added after deployment.

---

## 📌 Purpose
Mangoes, lychees, aromatic rice, honey and river fish usually pass through 3–4 middlemen before reaching a city buyer. Farmers earn less, and buyers pay more for produce they can't trace.

**KrishiHaat** connects them directly through harvest **pre-orders**:
- An operator (a farmer group) lists an upcoming harvest batch.
- Buyers reserve the kilos they want and pay securely with SSLCommerz.
- The farm dispatches after harvest.

## 🔗 Links
| | |
|---|---|
| Live site | _to be added after deployment_ |
| Client repository | https://github.com/tanvir-hannan-anik/krishihaat |
| Server repository | https://github.com/tanvir-hannan-anik/krishihaat_server |

## 🔐 Test accounts
| Role | Email | Password |
|---|---|---|
| Admin | _to be added_ | _to be added_ |
| Operator (verified) | _to be added_ | _to be added_ |
| User (buyer) | _to be added_ | _to be added_ |

## ✨ Key features
**For buyers**
- Browse open harvest batches with **server-side search, filters (category, district), sort and pagination**. Filters live in the URL, so a reload keeps them.
- Batch details with a kilo tally of what is left, operator info and harvest countdown.
- **Pre-order in kg** with a live price summary, then pay with bKash, Nagad, Rocket or a card via **SSLCommerz**.
- Dashboard: order tracking with status and payment badges, and payment history.

**For operators (farmer groups)**
- Admin verification banner; add, edit and delete harvest batches.
- Move a batch through `open → dispatched → delivered`, or cancel it (paid orders become *refund pending*).
- Buyer list per batch and sales statistics.

**For admins**
- Crop master data (CRUD, activate/deactivate), operator verification, all batches and transactions.
- Platform analytics with a revenue chart.

**🤖 AI: "Ask Moyna"**
Moyna, KrishiHaat's talking myna bird, is a Google Gemini-powered harvest assistant. Ask _"I need 10 kg of good mango in Dhaka this month"_ and Moyna recommends **real open batches from the platform**. The Gemini key stays on the server; the app only calls KrishiHaat's own API. _(Final AI feature list will be confirmed here.)_

**Everywhere**
- Role-aware navbar and dashboards, protected routes that survive reloads, toasts for every action, skeleton loaders, friendly empty states, confirmation dialogs, a custom 404.
- Responsive from mobile to desktop, in an original "lal khata" design: paddy green, turmeric and ledger-red, with rubber-stamp status marks.

## 🧱 Tech stack
| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui, Motion (framer-motion), lucide-react |
| Auth | BetterAuth client (email/password, Google) + JWT for the API |
| Data | TanStack Query, axios, react-hook-form + zod |
| Feedback | sonner toasts, Recharts |
| Backend | [krishihaat_server](https://github.com/tanvir-hannan-anik/krishihaat_server): Express, MongoDB, SSLCommerz, Gemini |

## 🚀 Getting started
```bash
git clone https://github.com/tanvir-hannan-anik/krishihaat.git
cd krishihaat
npm install
cp .env.example .env.local   # point it at your running API
npm run dev                  # http://localhost:3000
```
The [server](https://github.com/tanvir-hannan-anik/krishihaat_server) must be running (default `http://localhost:5000`).

### Environment variables
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public URL of this app |
| `NEXT_PUBLIC_API_URL` | API base URL used by the browser |
| `API_URL` | API base URL used on the server (auth rewrite, server rendering) |

The client stores **no secrets**; all credentials live on the server.

## 📁 Project structure
```
src/
├─ app/          routes: (main) public pages, dashboard/{user,operator,admin,profile}
├─ components/   ui (shadcn), brand, layout, shared
├─ features/     auth, batches, crops, orders, payments, admin, ai, profile
├─ lib/          auth client, API client, server session, utils
└─ constants/    districts, categories, status badges, navigation
```

## 📦 Packages
_The final list will be filled in from `package.json` as dependencies are added._

## 🙏 Credits
Photos from [Pexels](https://www.pexels.com) (free licence). Fonts: Anek Bangla and Hind Siliguri (Google Fonts). Logo and mascot: KrishiHaat UI v2.
