"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowLeft, BookOpen, ChevronRight, Map, UserCircle2, Users } from "lucide-react";
import {
  agents,
  categories,
  products,
  productsOfTeacher,
  stages,
  teachers,
  type Product,
  type Stage,
  type Teacher,
} from "@/lib/mock";
import AgentCard from "@/components/AgentCard";
import Icon from "@/components/Icon";
import { Avatar, Badge } from "@/components/ui";
import { CmsConfig, arabicPlural, headingFrom, layoutFrom } from "./config";
import { CmsProductCard, type CardShape, type CardStyle } from "./CmsProductCard";
import { CmsHeadingBlock, RailHeader } from "./shared";

// ── Products (`product_widget.dart`) ─────────────────────────────────────────

export type ProductLayout = "grid" | "carousel" | "list";
/** `preset`: 4 Featured · 2 NewArrivals · 1 TopSales (BestSellers). */
export type ProductPreset = 1 | 2 | 4;

function queryProducts(cfg: CmsConfig, preset?: ProductPreset): Product[] {
  const source = cfg.str(["source"]);
  const max = cfg.intOr(["maxProducts"], 12);
  const sortBy = preset === 1 ? "popular" : preset === 2 ? "newest" : cfg.str(["sortBy"]);
  let list: Product[];

  const picked = cfg.strList(["productIds"]);
  if (source === "products" && picked.length) {
    list = picked.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
    return list;
  }
  if (source === "teacher") {
    const ids = [cfg.str(["teacherId"]), ...cfg.strList(["teacherIds"])].filter(Boolean);
    list = products.filter((p) => p.teacherId && ids.includes(p.teacherId));
  } else {
    const ids = [cfg.str(["categoryId"]), ...cfg.strList(["categoryIds"])].filter(Boolean) as string[];
    list = ids.length ? products.filter((p) => ids.includes(p.categoryId)) : [...products];
  }
  if (preset === 4) list = list.filter((p) => p.featured);
  if (sortBy === "newest") list = [...list].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
  if (sortBy === "popular") list = [...list].sort((a, b) => b.reviews - a.reviews);
  return list.slice(0, max);
}

export function CmsProducts({
  config,
  forceLayout,
  preset,
}: {
  config: CmsConfig;
  forceLayout: ProductLayout;
  preset?: ProductPreset;
}) {
  const list = queryProducts(config, preset);
  // Empty data renders nothing — the header included.
  if (!list.length) return null;

  const variant =
    preset === 4 ? "featured" : preset === 2 ? "newArrivals" : preset === 1 ? "bestSellers" : forceLayout;
  const layout = config.str(["layout"]) ?? "grid";
  const isGrid =
    variant === "grid" ||
    variant === "bestSellers" ||
    (variant === "carousel" && layout === "grid") ||
    ((variant === "featured" || variant === "newArrivals") && layout !== "carousel" && layout !== "list");

  const showTitle = config.boolOr(["showTitle"], true);
  const title = config.str(["titleAr", "title", "titleEn"]) ?? "";
  const viewAllCategory = config.str(["categoryId"]) ?? config.strList(["categoryIds"])[0];
  const showViewAll = (variant === "carousel" || variant === "list") && !!viewAllCategory;
  const card = {
    showPrice: config.boolOr(["showPrice"], true),
    showAddToCart: config.boolOr(["showAddToCart"], true),
    style: (config.str(["itemStyle"]) ?? "card") as CardStyle,
    shape: (config.str(["itemShape"]) ?? "rounded") as CardShape,
  };

  let header: React.ReactNode = null;
  if (showTitle) {
    if (variant === "grid") {
      header = title.trim() ? <p className="px-4 pb-6 text-[24px] font-bold text-ink">{title}</p> : null;
    } else if (variant === "carousel" || variant === "list") {
      header =
        title.trim() || showViewAll ? (
          <div className="flex items-center px-4 pb-4">
            <p className="min-w-0 flex-1 truncate text-[20px] font-bold text-ink">{title}</p>
            {showViewAll && (
              <Link href={`/category/${viewAllCategory}`} className="tap text-[13px] font-medium text-brand-500">
                عرض الكل
              </Link>
            )}
          </div>
        ) : null;
    } else {
      const fallback = variant === "featured" ? "منتجات مميزة" : variant === "newArrivals" ? "وصل حديثاً" : "الأكثر مبيعاً";
      const subtitle = config.str(["subtitleAr", "subtitle"]) ?? "";
      header = (
        <div className={`px-4 text-center ${variant === "bestSellers" ? "pb-6" : "pb-8"}`}>
          <p className="text-[24px] font-bold text-ink">{title.trim() || fallback}</p>
          {subtitle.trim() && <p className="mt-2.5 text-[16px] text-ink-soft">{subtitle}</p>}
        </div>
      );
    }
  }

  const showRank = variant === "bestSellers" && config.boolOr(["showRanking"], false);

  return (
    <div>
      {header}
      {variant === "list" ? (
        <div className="space-y-4 px-4 py-1.5">
          {list.map((p) => (
            <CmsProductCard key={p.id} product={p} horizontal showPrice={card.showPrice} showDescription={config.boolOr(["showDescription"], false)} showAddToCart={false} shape={card.shape} style={card.style} />
          ))}
        </div>
      ) : isGrid ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 py-1.5">
          {list.map((p, i) =>
            showRank ? (
              <div key={p.id} className="relative grid">
                <CmsProductCard product={p} {...card} />
                <RankBadge rank={i + 1} />
              </div>
            ) : (
              <CmsProductCard key={p.id} product={p} {...card} />
            )
          )}
        </div>
      ) : (
        <div className={`flex overflow-x-auto px-4 py-1.5 no-scrollbar ${variant === "carousel" ? "gap-2.5" : "gap-2"}`}>
          {list.map((p) => (
            <CmsProductCard key={p.id} product={p} width={variant === "carousel" ? 174 : 175} {...card} />
          ))}
        </div>
      )}
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const color = rank === 1 ? "bg-gold" : rank === 2 ? "bg-ink-faint" : rank === 3 ? "bg-brand-700" : "bg-brand-500";
  return (
    <span
      className={`absolute -start-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface text-[12px] font-bold text-white shadow-card ${color}`}
    >
      {rank}
    </span>
  );
}

// ── CollectionCarousel ───────────────────────────────────────────────────────

/** Mock collections — a curated product set per id. */
const collections: Record<string, string[]> = {
  "col-6sci": ["pr-phys-kalamiyat", "pr-chem-asrar", "pr-math-kanz"],
};

export function CmsCollectionCarousel({ config }: { config: CmsConfig }) {
  const id = config.str(["collectionId"]);
  const list = (id ? collections[id] ?? [] : [])
    .map((pid) => products.find((p) => p.id === pid))
    .filter((p): p is Product => !!p)
    .slice(0, config.intOr(["maxProducts"], 12));
  if (!list.length) return null;
  const title = config.localized(["title"]) ?? "";
  return (
    <div>
      {title.trim() && <p className="truncate px-4 pb-4 text-[20px] font-bold text-ink">{title}</p>}
      <div className="flex gap-[15px] overflow-x-auto px-4 py-1.5 no-scrollbar">
        {list.map((p) => (
          <CmsProductCard key={p.id} product={p} width={190} showPrice={config.boolOr(["showProductPrice"], true)} />
        ))}
      </div>
    </div>
  );
}

// ── Categories (`category_widget.dart`) ──────────────────────────────────────

/**
 * Mock categories carry an icon + gradient, not uploaded artwork; that tile
 * stands in for the category image the app would load.
 */
function CategoryArt({ id }: { id: string }) {
  const c = categories.find((x) => x.id === id)!;
  return (
    <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${c.gradient}`}>
      <Icon name={c.icon} className="h-[42%] w-[42%] text-white" strokeWidth={1.9} />
    </div>
  );
}

export function CmsCategories({ config, isCarousel }: { config: CmsConfig; isCarousel: boolean }) {
  const ids = config.strList(["categoryIds"]);
  const max = config.intOr(["maxCategories", "maxItems"], 8);
  const list = ids.length ? categories.filter((c) => ids.includes(c.id)) : categories.slice(0, max);
  if (!list.length) return null;

  const shape = config.str(["itemShape"]);
  const isCircle = isCarousel ? shape !== "square" && shape !== "rounded" : shape === "circle";
  const radius = shape === "square" ? 0 : isCircle ? 999 : 20;
  const showTitle = config.boolOr(["showTitle"], true);
  const title = config.localized(["title"])?.trim() || "تصفح الفئات";
  const showName = config.boolOr(["showCategoryName"], true);

  if (isCarousel) {
    const showViewAll = config.boolOr(["showViewAll"], true);
    return (
      <div>
        {(showTitle || showViewAll) && (
          <RailHeader title={showTitle ? title : undefined} href={showViewAll ? "/products" : undefined} className="px-4 pb-6" />
        )}
        <div className="flex h-[136px] gap-3 overflow-x-auto px-4 no-scrollbar">
          {list.map((c) => (
            <Link key={c.id} href={`/category/${c.id}`} className="tap flex w-20 shrink-0 flex-col items-center">
              <div
                className="h-20 w-20 overflow-hidden bg-surface-muted shadow-[0_1px_3px_rgb(var(--shadow)/var(--shadow-a1))]"
                style={{ borderRadius: radius }}
              >
                <CategoryArt id={c.id} />
              </div>
              {showName && (
                <p className="mt-3 line-clamp-2 text-center text-[12px] font-semibold leading-[1.15] text-ink-faint">{c.name}</p>
              )}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const style = config.str(["itemStyle"]);
  const showCount = config.boolOr(["showProductCount"], true);
  return (
    <div>
      {showTitle && <p className="px-4 pb-8 text-center text-[24px] font-bold text-ink">{title}</p>}
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 pb-1">
        {list.map((c) => {
          const count = products.filter((p) => p.categoryId === c.id).length;
          return (
            <Link
              key={c.id}
              href={`/category/${c.id}`}
              className={`tap flex flex-col ${style === "minimal" ? "p-2" : "rounded-[20px] bg-surface p-3"} ${
                style === "bordered" ? "border border-line/5" : style === "minimal" ? "" : "shadow-card"
              }`}
            >
              <div className="aspect-square overflow-hidden bg-surface-muted" style={{ borderRadius: radius }}>
                <CategoryArt id={c.id} />
              </div>
              {showName && <p className="mt-2 line-clamp-2 text-center text-[16px] font-semibold text-ink">{c.name}</p>}
              {showCount && <p className="mt-1 truncate text-center text-[14px] text-ink-soft">{count} عناصر</p>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ── Educational stages (`educational_stage_widget.dart` + `stage_card.dart`) ─

function StageCard({ stage, style, shape }: { stage: Stage; style?: string; shape?: string }) {
  const minimal = style === "minimal";
  const panelRadius = shape === "circle" ? "rounded-full" : shape === "square" ? "" : "rounded-[14px]";
  return (
    <Link
      href={`/stage/${stage.id}`}
      className={`tap flex flex-col rounded-2xl ${minimal ? "" : "bg-surface px-1.5 pb-2.5 pt-1.5"} ${
        style === "bordered" ? "border-2 border-line/[0.14]" : !style || style === "card" ? "shadow-card" : ""
      }`}
    >
      <div className={`aspect-square overflow-hidden bg-gradient-to-br from-brand-500 to-brand-700 ${panelRadius}`}>
        <img src={stage.image} alt={stage.name} className="h-full w-full object-cover" />
      </div>
      <p className="mt-2 line-clamp-2 min-h-[33px] text-center text-[12.5px] font-extrabold leading-[1.3] text-ink">{stage.name}</p>
    </Link>
  );
}

export function CmsStages({ config, isCarousel }: { config: CmsConfig; isCarousel: boolean }) {
  const ids = config.strList(["educationalStageIds", "stageIds"]);
  const list = ids.length
    ? ids.map((id) => stages.find((s) => s.id === id)).filter((s): s is Stage => !!s)
    : stages.slice(0, config.intOr(["maxStages"], 12));
  if (!list.length) return null;

  const showTitle = config.boolOr(["showTitle"], true);
  const authored = config.localized(["title"])?.trim() ?? "";
  const showViewAll = config.boolOr(["showViewAll"], true);
  const title = showTitle && authored ? authored : isCarousel || !showTitle ? "" : "المراحل التعليمية";
  const style = config.str(["itemStyle"]);
  const shape = config.str(["itemShape"]);

  if (isCarousel) {
    return (
      <div>
        {(title || showViewAll) && (
          <RailHeader title={title} viewAllLabel="عرض جميع المراحل" href={showViewAll ? "/stages" : undefined} />
        )}
        <div className="flex gap-2.5 overflow-x-auto px-3 py-1.5 no-scrollbar">
          {list.map((s) => (
            <div key={s.id} className="w-[129px] shrink-0">
              <StageCard stage={s} style={style} shape={shape} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const columns = Math.min(2, Math.max(1, config.intOr(["mobileColumns"], 2)));
  return (
    <div>
      {title && <RailHeader title={title} />}
      <div className="grid gap-3 px-3 py-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {list.map((s) => (
          <StageCard key={s.id} stage={s} style={style} shape={shape} />
        ))}
      </div>
      {showViewAll && (
        <div className="flex justify-center pt-8">
          <Link href="/stages" className="tap inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-[16px] font-medium text-white">
            عرض جميع المراحل <ArrowLeft className="h-5 w-5" />
          </Link>
        </div>
      )}
    </div>
  );
}

// ── Teachers (`teacher_widget.dart` + `shared/teacher_card.dart`) ────────────

const editions = (n: number) =>
  arabicPlural(n, { zero: "لا إصدارات", one: "إصدار واحد", two: "{} إصدارات", few: "{} إصدارات", many: "{} إصداراً", other: "{} إصدار" });

function CmsTeacherCard({
  teacher,
  showBio,
  cfg,
}: {
  teacher: Teacher;
  showBio: boolean;
  cfg: CmsConfig;
}) {
  const style = cfg.str(["itemStyle"]);
  const plain = style === "plain" || style === "minimal";
  const circle = cfg.str(["itemShape"]) === "circle";
  const count = productsOfTeacher(teacher.id).length;
  const showImage = cfg.boolOr(["showImages"], true);
  const showEditions = cfg.raw.showEditionsCount !== false;
  const showStudents = cfg.boolOr(["showStudentCount"], false);
  const aspect = { "4:3": "4 / 3", "16:9": "16 / 9" }[cfg.str(["imageAspectRatio"]) ?? ""] ?? "1 / 1";
  const role = showBio && teacher.bio.trim() ? teacher.bio.trim() : "مدرس";

  return (
    <Link
      href={`/teacher/${teacher.slug}`}
      className={`tap flex h-full flex-col rounded-[20px] ${plain ? "" : "bg-surface p-[7px] pb-3"} ${
        style === "bordered" ? "border-2 border-line/[0.14]" : plain ? "" : "shadow-card"
      }`}
    >
      {showImage && (
        <div className="relative mb-2.5" style={{ aspectRatio: aspect }}>
          <div className={`h-full w-full overflow-hidden bg-gradient-to-br from-brand-500 to-brand-700 ${circle ? "rounded-full" : "rounded-[18px]"}`}>
            {teacher.image ? (
              <img src={teacher.image} alt={teacher.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <UserCircle2 className="h-[72px] w-[72px] text-white/35" />
              </div>
            )}
          </div>
          {/* The app draws `chevronRight` in RTL here — kept as shipped. */}
          <span className="absolute bottom-2.5 end-2 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-white/[0.18] bg-[rgb(20_21_24/0.55)]">
            <ChevronRight className="h-4 w-4 text-white/90" />
          </span>
        </div>
      )}
      {showEditions && count > 0 && (
        <div className={`mb-2 flex ${circle ? "justify-center" : "justify-end"}`}>
          <span className="truncate rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-extrabold leading-[1.4] text-white">{editions(count)}</span>
        </div>
      )}
      <p className="truncate text-center text-[14.5px] font-extrabold leading-[1.35] text-ink">{teacher.name}</p>
      <p className="mt-0.5 truncate text-center text-[11px] font-medium leading-[1.35] text-ink-soft">{role}</p>
      {showStudents && (
        <p className="mt-1.5 flex items-center justify-center gap-1 text-[10px] font-medium text-ink-soft">
          <Users className="h-3 w-3" /> {teacher.students}
        </p>
      )}
    </Link>
  );
}

export function CmsTeachers({ config, layout }: { config: CmsConfig; layout: "grid" | "carousel" | "list" }) {
  const ids = config.strList(["teacherIds"]);
  const max = ids.length || config.intOr(["maxTeachers"], 12);
  const pool = ids.length
    ? ids.map((id) => teachers.find((t) => t.id === id)).filter((t): t is Teacher => !!t)
    : config.boolOr(["useFeatured"], false)
      ? teachers.filter((t) => t.featured)
      : teachers;
  const list = pool.slice(0, max);
  if (!list.length) return null;

  const isCarousel = layout === "carousel";
  const showTitle = config.boolOr(["showTitle"], true);
  const authored = config.localized(["title"])?.trim() ?? "";
  const title = showTitle && authored ? authored : isCarousel || !showTitle ? "" : "المعلمون";
  const showViewAll = isCarousel && config.boolOr(["showViewAll"], true);

  return (
    <div>
      {(title || showViewAll) && <RailHeader title={title} viewAllLabel="عرض جميع المدرسين" href={showViewAll ? "/teachers" : undefined} />}
      {layout === "carousel" ? (
        <div className="flex gap-2.5 overflow-x-auto px-3 py-1.5 no-scrollbar">
          {list.map((t) => (
            <div key={t.id} className="w-[178px] shrink-0">
              <CmsTeacherCard teacher={t} showBio={false} cfg={config} />
            </div>
          ))}
        </div>
      ) : layout === "list" ? (
        <div className="space-y-2.5 px-3 py-1.5">
          {list.map((t) => {
            const count = productsOfTeacher(t.id).length;
            return (
              <Link key={t.id} href={`/teacher/${t.slug}`} className="tap flex items-center gap-3.5 rounded-[18px] bg-surface p-3 shadow-card">
                <Avatar initial={t.initial} src={t.image} alt={t.name} className="h-[52px] w-[52px] text-[20px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-extrabold text-ink">{t.name}</p>
                  {t.bio && <p className="mt-[3px] line-clamp-2 text-[12px] font-medium text-ink-soft">{t.bio}</p>}
                </div>
                {config.raw.showEditionsCount !== false && count > 0 && (
                  <Badge tone="brand">
                    <BookOpen className="h-3 w-3" /> {count}
                  </Badge>
                )}
              </Link>
            );
          })}
        </div>
      ) : (
        <div
          className="grid gap-3 px-3 py-1.5"
          style={{ gridTemplateColumns: `repeat(${Math.min(2, Math.max(1, config.intOr(["mobileColumns"], 2)))}, minmax(0, 1fr))` }}
        >
          {list.map((t) => (
            <CmsTeacherCard key={t.id} teacher={t} showBio={config.boolOr(["showBio"], true)} cfg={config} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── AgentGrid (`agents/agent_grid_widget.dart`) ──────────────────────────────

export function CmsAgentGrid({ config }: { config: CmsConfig }) {
  let list = agents;
  if (config.boolOr(["featuredOnly"], false)) list = list.filter((a) => a.isFeatured);
  if (config.boolOr(["mainOnly"], false)) list = list.filter((a) => a.isMain);
  const province = config.str(["provinceId"]);
  if (province) list = list.filter((a) => a.province === province);
  list = list.slice(0, config.intOr(["maxItems"], 6));
  if (!list.length) return null;

  // The app forces "view all" on — it is the way into the directory.
  const heading = { ...headingFrom(config), showViewAll: true };
  const layout = layoutFrom(config, 1, 2);

  return (
    <div>
      <CmsHeadingBlock heading={heading} onViewAllHref="/agents" />
      <div
        className="grid px-4"
        style={{ gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`, gap: layout.spaceBetween }}
      >
        {list.map((a) => (
          <AgentCard key={a.id} agent={a} />
        ))}
      </div>
      {config.boolOr(["showMap"], false) && (
        <div className="px-4 pb-2 pt-1">
          <Link href="/agents" className="tap inline-flex items-center gap-2 rounded-[14px] bg-brand-50 px-3.5 py-2.5 text-[12.5px] font-bold text-brand">
            <Map className="h-4 w-4" /> الأقرب إليّ
          </Link>
        </div>
      )}
    </div>
  );
}
