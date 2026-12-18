# KrishiHaat: Product Requirements (Client scope)

Source: *Assignment-10_CAT_0008*. Business rules and data are enforced by the server (see the server repo `docs/PRD.md`). This file covers **what users see and do**.

## 1. Product in one line
Pre-order this season's harvest by the kilo, straight from verified Bangladeshi farmer groups. Pay online now, receive it after harvest.

## 2. Personas
- **Buyer** (city household): finds a trusted batch, reserves kg, pays with bKash or a card, tracks delivery.
- **Operator** (farmer cooperative): lists upcoming harvests, sees demand and the buyer list, dispatches.
- **Admin**: curates crops, verifies operators, watches revenue.

## 3. Navigation
- **Navbar** (sticky, active route highlighted, hamburger on mobile): Logo · Home · Harvest Batches · Ask Moyna (AI) · About.
  - Logged out: Login + Register.
  - Logged in: avatar → dropdown (name, role badge, Dashboard → role home, Logout).
- **Footer:** logo + tagline, quick links, crop categories, contact (email, phone, address), © current year, socials with the **X** logo.
- **Layouts:** main (navbar + footer) for public pages; dashboard (collapsible sidebar + top bar with photo, name, role and a Home link) for `/dashboard/*`.

## 4. Pages and acceptance criteria
| Route | Must show / do |
|---|---|
| `/` | Hero (headline, subtitle, **Browse Harvests** → /batches, **Sell Your Harvest** → /register) with Motion; **6 latest open batches with availableKg > 0** in equal cards; **How KrishiHaat Works** (4 steps); ≥ 1 extra themed section (harvest calendar, testimonials, operator CTA per the kit) |
| `/batches` | Open batches; grid 3/2/1; Sold Out stamp + disabled button at 0 kg; empty state; **search + category + district + sort in the URL** (C1); **9 per page, Prev/Next + numbers, reset to page 1 on change** (C3) |
| `/batches/[id]` | Large image, title, crop + category, description, district, harvest date, price/kg, min order, delivery charge, **available of total kg** (kilo tally), operator summary; 404 if missing |
| Pre-order panel | Logged out → login and back. Operator/admin → disabled with "Only buyers can place orders." Sold out / not open / harvest passed → disabled with the reason. Form: Name + Email (read-only), Phone, Delivery District, Delivery Address, Quantity; live `kg × price + delivery = total`; integer, ≥ min, ≤ available validation; submit → redirect to SSLCommerz |
| `/about` | How it works / mission |
| `/ask-moyna` | AI chat with a loading state and friendly errors |
| `/login` | Email + password, Google; error toast; back to the intended page or the role dashboard |
| `/register` | Name, Email, Password (≥ 6, upper + lower, errors under the field), Phone, District (64), Account type; Farm name if operator; success → toast + dashboard |
| `/payment/success` | Batch, kg, amount, tranId, My Orders button; **sold-out refund variant** |
| `/payment/fail`, `/payment/cancel` | "Nothing was charged" + back to the batch |
| `/dashboard/user` | Total Orders, Active (confirmed + dispatched), Total Kg, Total Spent |
| `/dashboard/user/orders` | Table/cards: image, title, farm, kg, amount, harvest date, status + payment badges; status filter |
| `/dashboard/user/payments` | batch/crop, amount, tranId, method, status, date |
| `/dashboard/operator` | Verification banner if unverified; stats (aggregation) |
| `/dashboard/operator/add-batch` | Verified only; active-crop dropdown, title, description, image, district, future harvest date, positive numbers; operator info read-only; success toast |
| `/dashboard/operator/my-batches` | Table with sold/total; Edit (open), Delete (modal), Mark Dispatched / Mark Delivered / Cancel (modal with refund warning), View Orders |
| `/dashboard/operator/my-batches/[id]` | Summary (orders, kg sold, kg left, revenue) + buyer list |
| `/dashboard/admin` | Users, Operators (+ pending), Batches, Revenue + 1 chart |
| `/dashboard/admin/crops` | CRUD in a modal, activate/deactivate, delete guard → error toast |
| `/dashboard/admin/users` | Role filter, verify/unverify operators |
| `/dashboard/admin/batches` | Read-only with a status filter |
| `/dashboard/admin/transactions` | Status filter, total valid revenue |
| `/dashboard/profile` | Edit name, photo, phone, district, address (+ farm name); email/role read-only; navbar and top bar update immediately |
| `/forbidden`, 404 | Farm-themed, Back to Home |

## 5. Cross-cutting UX
- Loading skeletons on public and dashboard routes; toasts for every auth action, mutation, payment and error; confirmation modals before delete/cancel; friendly empty states.
- Consistent headings, buttons, image sizes, equal-height cards; responsive on mobile, tablet and desktop; full-width dashboard; consistent status badge colours.
- Original design (KrishiHaat UI v2 "lal khata"): no copied templates.

## 6. Success criteria for marking
- Reloading any route works and logged-in users are never bounced to /login.
- ≥ 20 meaningful commits; README with the live URL, credentials, features, packages and the AI description.
- `.env.local` for config; no secrets in the client.
