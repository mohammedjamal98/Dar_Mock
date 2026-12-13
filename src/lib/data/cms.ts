// ─────────────────────────────────────────────────────────────────────────────
// Slice A — the backend-driven Home.
//
// In the app the Home tab is `CmsPageScreen(pageKey: 'homepage')`: whatever the
// admin's page builder says, rendered by `SectionRenderer` → `WidgetRenderer`.
// This file is that document, faked: the same shape as `PageConfigModel` /
// `SectionModel` / `WidgetModel`, with `configurationJson` already decoded.
//
// Copy authored in the CMS is not in the app's translation files, so it is
// reused from the earlier mock home (which carried the product copy).
// ─────────────────────────────────────────────────────────────────────────────

import type { CmsRaw } from "@/components/cms/config";

/** `SectionModel.sectionType` — 100 FullWidth · 200/300/400 Two/Three/FourColumn · 500 Sidebar · 600 Hero · 700 Grid · 800 Flexible. */
export type SectionType = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800;

export interface CmsWidgetModel {
  id: string;
  /** Dispatch key — the PascalCase `widgetKey` the admin writes. */
  widgetKey: string;
  displayOrder: number;
  isVisible?: boolean;
  config: CmsRaw;
}

export interface CmsSectionModel {
  id: string;
  sectionType: SectionType;
  displayOrder: number;
  isVisible?: boolean;
  columns?: number;
  gap?: "none" | "small" | "medium" | "large" | "xlarge";
  height?: string;
  widgets: CmsWidgetModel[];
}

export interface CmsPageModel {
  pageKey: string;
  name: string;
  sections: CmsSectionModel[];
}

const section = (
  id: string,
  displayOrder: number,
  widgets: CmsWidgetModel[],
  extra: Partial<CmsSectionModel> = {}
): CmsSectionModel => ({ id, sectionType: 100, displayOrder, widgets, ...extra });

const widget = (id: string, widgetKey: string, config: CmsRaw, displayOrder = 0): CmsWidgetModel => ({
  id,
  widgetKey,
  displayOrder,
  config,
});

/** The shared `homepage` document — the one the storefront renders too. */
export const homepage: CmsPageModel = {
  pageKey: "homepage",
  name: "الرئيسية",
  sections: [
    // Hero: tighter vertical padding (8px instead of 16px).
    section(
      "s-hero",
      1,
      [
        widget("w-hero", "HeroSlider", {
          autoplay: true,
          interval: 5000,
          showDots: true,
          slides: [
            { imageUrl: "/images/banners/inqath-delivery.png", link: "/store" },
            { imageUrl: "/images/banners/tareeqak.jpg", link: "/store" },
            { imageUrl: "/images/banners/latest-releases.jpg", link: "/products" },
            { imageUrl: "/images/banners/since-1985.png", link: "/agents" },
          ],
        }),
      ],
      { sectionType: 600 }
    ),

    section("s-promo", 2, [
      widget("w-promo", "PromoStrip", {
        textAr: "خصومات بداية السنة — لحد 30% على الملازم 🎒",
        icon: "tabler:tag",
        style: "soft",
        buttonTextAr: "تسوّق الآن",
        link: "/store",
        dismissible: true,
      }),
    ]),

    // Signed-in learning blocks. Each one hides itself for a guest / a learner
    // with no history, so a guest's home simply starts with the catalog.
    section(
      "s-learning",
      3,
      [
        widget("w-streak", "StreakBanner", { style: "solid", icon: "🔥", link: "/learn" }, 1),
        widget(
          "w-continue",
          "ContinueLearning",
          {
            titleAr: "أكمل من حيث توقفت",
            showViewAll: true,
            viewAllTextAr: "تعلّم",
            viewAllLink: "/learn",
            showLastLesson: true,
            showProgressBar: false,
            maxItems: 3,
          },
          2
        ),
      ],
      { gap: "small" }
    ),

    section("s-shortcuts", 4, [
      widget("w-links", "IconLinks", {
        showTitle: false,
        columns: 4,
        iconShape: "rounded",
        items: [
          { labelAr: "المتجر", icon: "tabler:shopping-bag", link: "/store" },
          { labelAr: "الكورسات", icon: "tabler:graduation-cap", link: "/courses" },
          { labelAr: "بنك الأسئلة", icon: "tabler:books", link: "/learn" },
          { labelAr: "الوكلاء", icon: "tabler:map-pin", link: "/agents" },
        ],
      }),
    ]),

    section("s-stages", 5, [
      widget("w-stages", "EducationalStageCarousel", {
        titleAr: "المراحل الدراسية",
        // The rail leads with the grades that actually sit exams.
        educationalStageIds: ["st-m1", "st-m2", "st-m3", "st-4s", "st-4l", "st-5s", "st-5l", "st-6s", "st-6l"],
        showViewAll: true,
      }),
    ]),

    section("s-subjects", 6, [
      widget("w-subjects", "SubjectCarousel", {
        titleAr: "المواد الدراسية",
        showViewAll: true,
        mobileColumns: 4,
      }),
    ]),

    section("s-categories", 7, [
      widget("w-cats", "CategoryCarousel", {
        titleAr: "تسوّق حسب التصنيف",
        itemShape: "rounded",
        showViewAll: true,
      }),
    ]),

    section("s-deals", 8, [
      widget("w-deals", "ProductCarousel", {
        titleAr: "عروض المتجر",
        source: "category",
        categoryId: "cat-mlz",
        maxProducts: 8,
        showAddToCart: true,
      }),
    ]),

    section("s-teachers", 9, [
      widget("w-teachers", "TeacherCarousel", {
        titleAr: "نخبة المدرسين",
        useFeatured: true,
        maxTeachers: 8,
        showViewAll: true,
      }),
    ]),

    section("s-courses", 10, [
      widget("w-courses", "FeaturedCourses", {
        layout: "carousel",
        maxCourses: 6,
        showTeacher: true,
        showAccessState: true,
      }),
    ]),

    section("s-news", 11, [
      widget("w-news", "AnnouncementCard", {
        titleAr: "آخر الأخبار",
        showViewAll: true,
        source: "feed",
        maxItems: 2,
        style: "soft",
        fallbackToStatic: true,
        staticTitleAr: "أهلاً بك في دار الأعرجي 🎉",
        staticBodyAr: "تابع هنا كل جديد الكورسات والملازم وعروض المتجر.",
      }),
    ]),

    // An explicit `columns` on a FullWidth section is the one layout that stays
    // side-by-side on a phone — banners render as squares inside it.
    section(
      "s-tiles",
      12,
      [
        widget("w-tile-1", "Banner", { imageUrl: "/images/banners/inqath-square.png", link: "/store", borderRadius: "16px" }, 1),
        widget("w-tile-2", "Banner", { imageUrl: "/images/banners/since-1985.png", link: "/agents", borderRadius: "16px" }, 2),
      ],
      { columns: 2, gap: "small" }
    ),

    section("s-bestsellers", 13, [
      widget("w-best", "BestSellers", {
        maxProducts: 4,
        showRanking: true,
        showAddToCart: false,
      }),
    ]),

    // A TwoColumn section — the site's CSS collapses it to one column under
    // 768px, so on the phone the agents and the countdown stack.
    section(
      "s-agents",
      14,
      [
        widget(
          "w-agents",
          "AgentGrid",
          { titleAr: "وكلاء الأعرجي", featuredOnly: true, maxItems: 2, showMap: true },
          1
        ),
        widget(
          "w-countdown",
          "Countdown",
          { titleAr: "ينتهي عرض بداية السنة خلال", targetInDays: 3 },
          2
        ),
      ],
      { sectionType: 200, columns: 2 }
    ),

  ],
};

/**
 * The live public announcement `PublicAnnouncementBanner` shows above the
 * document (and the `AnnouncementCard` feed falls back to for a guest).
 */
export interface PublicAnnouncement {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  isPinned: boolean;
}

export const publicAnnouncements: PublicAnnouncement[] = [
  {
    id: "pa-1",
    title: "درس جديد أُضيف 🎉",
    body: "تمت إضافة درس «تطبيقات المشتقة» إلى كورس التفاضل والتكامل.",
    timeLabel: "قبل 3 ساعات",
    isPinned: true,
  },
  {
    id: "pa-2",
    title: "ملازم 2027 وصلت",
    body: "أحدث الإصدارات من نخبة مدرسي العراق متوفرة الآن في المتجر.",
    timeLabel: "أمس",
    isPinned: false,
  },
];

/**
 * One authored in-app campaign (`AppWidgetModel`) — server-authored copy, so
 * none of it lives in the translation files. Shown on Home once per session.
 */
export const homeCampaign = {
  id: "aw-scan",
  kind: "bottomSheet" as const,
  tone: "neutral" as const,
  delayMs: 1500,
  icon: "ScanLine",
  title: "عندك ملزمة أصلية؟",
  body: "امسح رمز النسخة الأصلية على الغلاف وفعّل الكود المخدوش داخل الملزمة حتى تنفتح لك الكورسات.",
  actions: [
    { label: "امسح الرمز", style: "primary" as const, href: "/scan" },
    { label: "لاحقاً", style: "secondary" as const },
  ],
};
