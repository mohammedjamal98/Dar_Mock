# دار الأعرجي — Mobile Mock (Phase 1 store + Phase 2 learning)

A **clickable web mock of the mobile app**, rendered inside a phone frame. It covers **both**:
- **Phase 1 — the e-commerce store** (like `site/`): products/booklets, categories, cart, coupon,
  checkout (cash-on-delivery / agent / online), orders + tracking.
- **Phase 2 — the learning app**: courses, lessons/player, subscription paywall, assessments,
  study schedule, notifications, support chat.

UI prototype only — **no backend, all data is fake** (`src/lib/mock.ts`), Arabic-first (RTL),
brand red `#BA2027`.

> Teachers are catalog-only (no login) per `docs/phase2/adr/ADR-0004`. This app is the **learner /
> shopper** experience; teacher content is managed by staff in `admin/`.

## Run

```bash
cd mobile-mock
npm install
npm run dev      # http://localhost:3000
```

On desktop it shows a centered phone; on a real phone it goes full-bleed.

## Stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · lucide-react. No API.

## Screens

**Store (Phase 1)**

| Route | Screen |
|---|---|
| `/store` | Store — search, categories, deals, product grid |
| `/product/[id]` | Product detail — price/discount, qty, add to cart, related |
| `/cart` | Cart — qty/remove, coupon, delivery, totals |
| `/checkout` | Address + payment (COD / agent / online) → order placed |
| `/orders` | My orders (status badges) |
| `/orders/[id]` | Order detail + delivery tracking timeline |

**Learning (Phase 2)**

| Route | Screen |
|---|---|
| `/learn` | Learning hub — continue, courses/assessments/schedule shortcuts |
| `/courses` | Browse + search + subject filter |
| `/course/[id]` | Course detail — modules/lessons, progress, subscribe CTA |
| `/lesson/[id]` | Lesson + (fake) video player, attachments, up-next |
| `/subscribe` | Paywall — plans + payment methods → success |
| `/assessments` · `/assessments/[id]` | Assessments list · submit photos → grade |
| `/schedule` | Study schedule (toggle done) |
| `/bank` · `/bank/[id]` | Ministry exam question bank — papers by year + model answers + PDFs |

**Original-copy QR (anti-counterfeit)**

| Route | Screen |
|---|---|
| `/scan` | Viewfinder — tap the framed code to simulate reading a cover QR |
| `/scan/verified` | «شكراً لشرائك النسخة الاصلية» + scanned copy · coupon field → unlocks courses |

**Shared**

| Route | Screen |
|---|---|
| `/onboarding` | Phone + OTP login |
| `/` | Home — hybrid hub (store + learning) |
| `/notifications` · `/chat` · `/profile` | Notifications · support chat · profile |

Bottom tab bar: **الرئيسية · المتجر · [مسح الرمز] · تعلّم · حسابي** (Home · Store · **Scan** · Learn ·
Profile). The raised centre button opens the QR scanner. The cart moved out of the bar to make room
and now sits — badge and all — in the top bar of every screen that sells something (`CartButton`).
Notifications open from the Home top bar; Assessments, Schedule & the question bank live under the
Learn hub.

## Access codes (demo)

Each original copy carries a QR (identifies the copy) and a scratch code (unlocks courses):
`MATH2025` · `PHYS2025` · `CHEM2025` · `BIO2025`, or `ARAJI2025` for the whole 6th-science bundle.
Codes are redeemed on `/scan/verified` or on the course page; both go through
`useEntitlement().redeem()`. Unlocking a course also opens its ministry question bank.

## Notes

- Everything is mock/local state; refreshing resets it.
- To change the data, edit `src/lib/mock.ts`.
- The phone frame lives in `src/app/layout.tsx` + `src/app/globals.css` (`.phone` / `.viewport`).
