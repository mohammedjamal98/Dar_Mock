# دار الأعرجي — Mobile Mock (Phase 1 store + Phase 2 learning)

A **clickable web mock of the mobile app**, rendered inside a phone frame. It covers **both**:
- **Phase 1 — the e-commerce store** (like `site/`): products/booklets, categories, cart, coupon,
  checkout (cash on delivery), orders + tracking.
- **Phase 2 — the learning app**: courses, lessons/player, access cards & subscriptions, assessments,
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

Every screen is a port of the Flutter app (`Dar_Mobile/dar_al_araji`): same layout, spacing,
Arabic copy (from its `ar.json`) and states. Where the two disagree, the app wins.

**Shell & home**

| Route | Screen |
|---|---|
| `/splash` | Splash over Home (logo zoom → Home) |
| `/` | Home — top bar (greeting, wishlist, cart, bell, search) over a CMS-rendered page (`src/lib/data/cms.ts`, renderers in `src/components/cms/`) |

**Store & catalog**

| Route | Screen |
|---|---|
| `/store` | Store — search, filter/sort/teacher sheets, category/subject/stage chips, results grid |
| `/product/[id]` · `/product/[id]/pdf` | Product detail (gallery, variants, PDF sample, related) · fullscreen sample |
| `/wishlist` · `/cart` | Saved products · cart (qty, free-delivery hint, totals) |
| `/subjects` · `/subject/[id]` | Subjects grid · subject (booklets + courses) |
| `/stages` · `/stage/[id]` | Stages by level · stage products |
| `/teachers` · `/teacher/[slug]` | Teachers grid · teacher profile + products |
| `/category/[id]` · `/products` | Category grid · filtered product list |

**Checkout, orders, agents**

| Route | Screen |
|---|---|
| `/checkout` | Address picker, cash on delivery, coupon, summary → order placed |
| `/addresses` · `/addresses/new` | Saved addresses · add/edit (`?edit=<id>`) |
| `/orders` · `/orders/[id]` | Order history · detail + tracking timeline |
| `/agents` · `/agent/[slug]` | Sales agents (search, governorate) · agent detail |

**Learning**

| Route | Screen |
|---|---|
| `/learn` | Learn tab — «أكمل القراءة» (the digital booklet read last), «اليوم» card (today's sessions + work due, across courses) and «كورساتي» |
| `/courses` · `/course/[id]` | Catalog (subject/access/stage filters) · course with tabs الدروس · الواجبات · بنك الأسئلة · الجدول (`?tab=lessons\|assessments\|bank\|schedule`) |
| `/course/[id]/access` · `/subscribe` | Access status · plans (access is by scratch code — no online payment) |
| `/redeem` · `/subscriptions` | Redeem a card code · my subscriptions |
| `/booklet/[id]` | Digital booklet reader — opens on the saved page (`?page=`), account watermark |
| `/lesson/[id]` | Lesson player |
| `/scan` | QR scanner (tap the viewfinder to simulate) |
| `/assessments/[id]` · `/assessments/[id]/result` | Take (quiz / photo homework) · result |
| `/bank/[id]` · `/bank/doc/[id]` | Ministry paper · document viewer |
| `/plans/[id]` | Study plan preview/adopt (adopting opens the course's الجدول tab) |

Each course page leads with its «الملزمة الرقمية» card, above the tabs: it opens with the same code as the
course, and shows reading progress. Question banks, assessments and the schedule live inside each course. The old cross-course lists
(`/assessments`, `/bank`, `/schedule`, `/plans`, `/plans/catalog`) redirect to `/learn`.

**Account**

| Route | Screen |
|---|---|
| `/login` · `/otp` · `/register` · `/forgot-password` | Sign-in (OTP or password mode), sign-up, reset |
| `/devices` · `/device-limit` | My devices · device-limit challenge |
| `/profile` · `/profile/edit` | Profile tab (with a mock-only demo panel at the bottom) · edit |
| `/about` · `/contact` | About · contact |
| `/notifications` · `/notifications/preferences` | Inbox + announcements · per-type toggles |
| `/conversations` · `/chat` | Support threads · chat |

Bottom tab bar: **الرئيسية · المتجر · [مسح الرمز] · تعلّم · حسابي**. Cart and wishlist live in the
top bars. Demo state (guest / new / active) and backend-setting toggles are in the demo panel at the
bottom of `/profile`.

## Access codes (demo)

Each original copy carries a QR (identifies the copy) and a scratch code (unlocks courses):
`MATH2025` · `PHYS2025` · `CHEM2025` · `BIO2025`, or `ARAJI2025` for the whole 6th-science bundle.
Codes are redeemed on `/redeem` or on the course page; both go through
`useEntitlement()`. Unlocking a course also opens its ministry question bank.

## Notes

- Everything is mock/local state; refreshing resets it.
- To change the data, edit `src/lib/mock.ts`.
- The phone frame lives in `src/app/layout.tsx` + `src/app/globals.css` (`.phone` / `.viewport`).
