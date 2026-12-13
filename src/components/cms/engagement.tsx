"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BadgePercent,
  Bell,
  Book,
  BookOpen,
  Calendar,
  ChevronLeft,
  Circle,
  Clock,
  Flame,
  Folder,
  Gift,
  GraduationCap,
  Headset,
  Heart,
  Home,
  Layers,
  Library,
  Link2,
  MapPin,
  Megaphone,
  MessageCircle,
  Notebook,
  Percent,
  Phone,
  Pin,
  School,
  Send,
  ShoppingBag,
  ShoppingCart,
  Sparkle,
  Sparkles,
  Star,
  Tag,
  Tags,
  Truck,
  User,
  Users,
  Backpack,
  X,
  Zap,
  Globe,
  Youtube,
  Instagram,
  Facebook,
  type LucideIcon,
} from "lucide-react";
import { useSession } from "@/lib/session";
import { publicAnnouncements } from "@/lib/data/cms";
import { SectionHeader } from "@/components/ui";
import { CmsConfig, headingFrom, subjectGradient, type CmsRaw } from "./config";
import { CmsHeadingBlock, CmsTap } from "./shared";

/** `tabler:megaphone` → `megaphone`; bare names pass through. */
const iconName = (raw?: string) => {
  const v = raw?.trim().toLowerCase();
  if (!v) return undefined;
  return v.replace(/^tabler[:\-]/, "").split(":").pop();
};
const isGlyph = (raw?: string) => !!raw && !raw.includes(":") && !/^[a-z-]+$/i.test(raw.trim());

// ── AnnouncementCard (`engagement/announcement_card_widget.dart`) ────────────

interface AnnItem {
  title: string;
  body: string;
  timeLabel?: string;
  unread?: boolean;
  pinned?: boolean;
  link?: string;
  glyph?: string;
}

const ANN_ICONS: Record<string, LucideIcon> = { megaphone: Megaphone, bell: Bell, sparkles: Sparkles, gift: Gift, star: Star, party: Sparkles };

export function CmsAnnouncementCard({ config }: { config: CmsConfig }) {
  const { signedIn, notifications } = useSession();
  const source = config.str(["source"]) ?? "feed";
  const max = config.intOr(["maxItems"], 3);

  const staticItem = (): AnnItem | null => {
    const title = config.localized(["staticTitle"])?.trim() ?? "";
    const body = config.localized(["staticBody"])?.trim() ?? "";
    if (!title && !body) return null;
    return { title, body, link: config.str(["staticLink"]), glyph: config.str(["staticIcon"]) };
  };

  let items: AnnItem[] = [];
  if (source === "static") {
    const s = staticItem();
    if (s) items = [s];
  } else {
    // Signed in: the learner's own feed. A guest: the public announcements.
    let feed: AnnItem[] = signedIn
      ? notifications.filter((n) => n.kind === "announcement").map((n) => ({ title: n.title, body: n.body, timeLabel: n.timeLabel, unread: n.unread }))
      : publicAnnouncements.map((a) => ({ title: a.title, body: a.body, timeLabel: a.timeLabel, pinned: a.isPinned }));
    if (config.boolOr(["onlyPinned"], false)) feed = feed.filter((a) => a.pinned);
    items = feed.slice(0, max);
    if (!items.length && config.boolOr(["fallbackToStatic"], true)) {
      const s = staticItem();
      if (s) items = [s];
    }
  }
  if (!items.length) return null;

  const heading = headingFrom(config);
  const layout = config.str(["layout"]) ?? "card";
  const style = config.str(["style"]) ?? "soft";
  const showIcon = config.boolOr(["showIcon"], true);
  const showDate = config.boolOr(["showDate"], true);
  const showUnread = config.boolOr(["showUnreadBadge"], true) && signedIn;
  const solid = style === "solid";

  const row = (item: AnnItem, i: number, width?: number) => {
    const Glyph = ANN_ICONS[iconName(item.glyph) ?? ""] ?? (item.pinned ? Pin : Megaphone);
    const box =
      style === "solid"
        ? "bg-gradient-to-br from-brand-500 to-brand-500/80"
        : style === "outlined"
          ? "border border-brand/25"
          : "border border-brand/15 bg-brand/[0.08]";
    return (
      <Link
        key={i}
        href={item.link || "/notifications"}
        className={`tap flex shrink-0 items-start gap-3 rounded-[20px] p-4 ${box}`}
        style={width ? { width } : undefined}
      >
        {showIcon && (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${solid ? "bg-white/20 text-white" : "bg-brand/[0.12] text-brand"}`}>
            {isGlyph(item.glyph) ? <span className="text-[16px]">{item.glyph}</span> : <Glyph className="h-4 w-4" />}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={`min-w-0 flex-1 truncate text-[14px] font-bold ${solid ? "text-white" : "text-ink"}`}>{item.title}</p>
            {showUnread && item.unread && <span className={`h-2 w-2 shrink-0 rounded-full ${solid ? "bg-white" : "bg-brand-500"}`} />}
          </div>
          {item.body && <p className={`mt-0.5 line-clamp-2 text-[12px] font-medium ${solid ? "text-white/90" : "text-ink-soft"}`}>{item.body}</p>}
          {showDate && item.timeLabel && <p className={`mt-1 text-[11px] font-medium ${solid ? "text-white/75" : "text-ink-soft"}`}>{item.timeLabel}</p>}
        </div>
      </Link>
    );
  };

  return (
    <div>
      <CmsHeadingBlock heading={heading} onViewAllHref={heading.showViewAll ? heading.viewAllLink ?? "/notifications" : undefined} />
      {layout === "carousel" && items.length > 1 ? (
        <div className="flex h-[132px] gap-3 overflow-x-auto px-4 no-scrollbar">{items.map((it, i) => row(it, i, 260))}</div>
      ) : (
        <div className="flex flex-col gap-2 px-4">{items.map((it, i) => row(it, i))}</div>
      )}
      <div className="h-2" />
    </div>
  );
}

/**
 * `PublicAnnouncementBanner` — the platform-wide notice above the CMS document,
 * so it never competes with the merchandising order the CMS controls.
 */
export function PublicAnnouncementBanner() {
  const a = [...publicAnnouncements].sort((x, y) => Number(y.isPinned) - Number(x.isPinned))[0];
  if (!a) return null;
  return (
    <div className="px-4 pt-2">
      <Link href="/notifications" className="tap flex items-start gap-3 rounded-[20px] border border-line/5 bg-surface p-4 shadow-card">
        <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
        <div className="min-w-0">
          <p className="line-clamp-2 text-[13.5px] font-extrabold text-ink">{a.title}</p>
          {a.body && <p className="mt-0.5 line-clamp-2 text-[12px] font-medium leading-[1.6] text-ink-soft">{a.body}</p>}
        </div>
      </Link>
    </div>
  );
}

// ── PromoStrip (`engagement/promo_strip_widget.dart`) ────────────────────────

const PROMO_ICONS: Record<string, LucideIcon> = {
  flame: Flame,
  tag: Tag,
  tags: Tags,
  gift: Gift,
  percent: Percent,
  "badge-percent": BadgePercent,
  badgepercent: BadgePercent,
  megaphone: Megaphone,
  bell: Bell,
  clock: Clock,
  star: Star,
  sparkle: Sparkle,
  sparkles: Sparkles,
  zap: Zap,
};

export function CmsPromoStrip({ config }: { config: CmsConfig }) {
  const [dismissed, setDismissed] = useState(false);
  const text = config.localized(["text"])?.trim() ?? "";
  if (dismissed || !text) return null;

  const link = config.str(["link"]);
  const button = config.localized(["buttonText"])?.trim() ?? "";
  const showButton = !!button && !!link;
  const style = config.str(["style"]) ?? "soft";
  const align = config.str(["align"]) ?? "start";
  const solid = style === "solid";

  const icon = (raw: string | undefined, isDefaultTag: boolean) => {
    const v = raw?.trim();
    if (!v) return isDefaultTag ? <Tag className="h-4 w-4 shrink-0" /> : null;
    if (v.includes(":")) {
      const Cmp = PROMO_ICONS[iconName(v) ?? ""];
      return Cmp ? <Cmp className="h-4 w-4 shrink-0" /> : null;
    }
    return <span className="text-[16px] leading-none">{v}</span>;
  };

  const box =
    style === "solid"
      ? "border border-brand-500 bg-gradient-to-br from-brand-500 to-brand-500/80 text-white"
      : style === "outlined"
        ? "border border-brand-500 bg-surface text-brand"
        : "border border-brand-200 bg-brand-50";
  const textColor = style === "solid" ? "text-white" : style === "outlined" ? "text-brand" : "text-ink";
  const iconColor = solid ? "text-white" : "text-brand";

  return (
    <div className="px-4 py-1.5">
      <div className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 ${box}`}>
        <CmsTap
          href={link}
          className={`flex min-w-0 flex-1 items-center gap-2 ${align === "center" ? "justify-center" : align === "end" ? "justify-end" : "justify-start"}`}
        >
          <span className={iconColor}>{icon(config.str(["icon"]), true)}</span>
          <span className={`line-clamp-2 text-[14px] font-medium ${textColor}`}>{text}</span>
          <span className={iconColor}>{icon(config.str(["trailingIcon"]), false)}</span>
          {showButton && (
            <span
              className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                solid ? "bg-white/[0.18] text-white" : "bg-surface text-brand"
              }`}
            >
              {button}
              <ChevronLeft className="h-[13px] w-[13px]" />
            </span>
          )}
        </CmsTap>
        {config.boolOr(["dismissible"], false) && (
          <button onClick={() => setDismissed(true)} aria-label="إغلاق" className={`tap shrink-0 ${iconColor}`}>
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ── SectionHeader (`engagement/section_header_widget.dart`) ──────────────────

const HEADER_ICONS: Record<string, LucideIcon> = {
  flame: Flame,
  star: Star,
  sparkle: Sparkle,
  sparkles: Sparkles,
  megaphone: Megaphone,
  gift: Gift,
  "graduation-cap": GraduationCap,
  graduationcap: GraduationCap,
  "book-open": BookOpen,
  bookopen: BookOpen,
  tag: Tag,
  bell: Bell,
};

export function CmsSectionHeaderWidget({ config }: { config: CmsConfig }) {
  const raw = headingFrom(config);
  const title = raw.title?.trim() ?? "";
  if (!raw.showTitle || !title) return null;
  const link = raw.viewAllLink;
  const heading = { ...raw, headingSize: config.str(["headingSize"]) ?? "lg", showViewAll: raw.showViewAll || !!link };
  const align = config.str(["align"]) ?? "start";
  const Ico = HEADER_ICONS[iconName(config.str(["icon"])) ?? ""];
  return (
    <div>
      <div className="flex items-center">
        {/* The app puts the chip outside the block's own 16px inset — kept as shipped. */}
        {Ico && (
          <span className="me-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand">
            <Ico className="h-3.5 w-3.5" />
          </span>
        )}
        <div className={`flex-1 ${align === "center" ? "flex justify-center" : align === "end" ? "flex justify-end" : ""}`}>
          <CmsHeadingBlock heading={heading} onViewAllHref={link} />
        </div>
      </div>
      {config.boolOr(["showDivider"], false) && <div className="mx-4 mb-1 h-px bg-line/5" />}
    </div>
  );
}

// ── IconLinks (`navigation/icon_links_widget.dart`) ──────────────────────────

const LINK_ICONS: Record<string, LucideIcon> = {
  school: School,
  book: Book,
  "book-2": Book,
  books: Library,
  library: Library,
  "book-open": BookOpen,
  bookopen: BookOpen,
  "shopping-cart": ShoppingCart,
  shoppingcart: ShoppingCart,
  "shopping-bag": ShoppingBag,
  shoppingbag: ShoppingBag,
  users: Users,
  user: User,
  award: Award,
  calendar: Calendar,
  gift: Gift,
  star: Star,
  heart: Heart,
  phone: Phone,
  "map-pin": MapPin,
  mappin: MapPin,
  home: Home,
  house: Home,
  "graduation-cap": GraduationCap,
  graduationcap: GraduationCap,
  percent: Percent,
  tag: Tag,
  headset: Headset,
  "message-circle": MessageCircle,
  messagecircle: MessageCircle,
  backpack: Backpack,
  notebook: Notebook,
  layers: Layers,
  folder: Folder,
  truck: Truck,
};

export function CmsIconLinks({ config }: { config: CmsConfig }) {
  const items = config.mapList(["items"]);
  if (!items.length) return null;
  const title = config.localized(["title"])?.trim() ?? "";
  const showTitle = config.boolOr(["showTitle"], true);
  const columns = Math.min(6, Math.max(1, config.intOr(["columns"], 4)));
  const shape = config.str(["iconShape"]) ?? "rounded";
  const alignment = config.str(["alignment"]) ?? "center";
  const justify =
    { start: "justify-start", end: "justify-end", "space-between": "justify-between", "space-around": "justify-around", "space-evenly": "justify-evenly" }[
      alignment
    ] ?? "justify-center";
  const radius = shape === "circle" ? 32 : shape === "square" ? 0 : 20;

  return (
    <div>
      {showTitle && title && (
        <div className="mb-6 px-4">
          <SectionHeader title={title} />
        </div>
      )}
      <div className="px-4">
        <div className={`mx-auto flex flex-wrap gap-4 ${justify}`} style={{ maxWidth: columns * 112 }}>
          {items.map((raw: CmsRaw, i) => {
            const item = new CmsConfig(raw);
            const label = item.localized(["label"])?.trim() ?? "";
            const Ico = LINK_ICONS[iconName(item.str(["icon"])) ?? ""] ?? Circle;
            const image = item.str(["iconType"]) === "image" ? item.str(["imageUrl"]) : undefined;
            const color = item.str(["color"]) ?? config.str(["iconColor"]);
            return (
              <CmsTap key={i} href={item.str(["link"])} className="flex w-20 flex-col items-center">
                {image ? (
                  <img src={image} alt={label} className="h-16 w-16 object-cover" style={{ borderRadius: radius }} />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center text-white" style={{ background: subjectGradient(color), borderRadius: radius }}>
                    <Ico className="h-7 w-7" />
                  </span>
                )}
                {label && <span className="mt-2 line-clamp-2 text-center text-[14px] font-medium text-ink">{label}</span>}
              </CmsTap>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Legacy engagement (`engagement_widgets.dart`) ────────────────────────────

export function CmsNewsletter({ config }: { config: CmsConfig }) {
  const [done, setDone] = useState(false);
  const title = config.localized(["title"]) ?? "اشترك في نشرتنا البريدية";
  const subtitle = config.localized(["subtitle"]) ?? "";
  const placeholder = config.localized(["placeholder"]) ?? "البريد الإلكتروني";
  const button = config.localized(["buttonText"]) ?? "اشتراك";
  const inline = config.str(["layout"]) === "inline";
  const field = (
    <input
      placeholder={placeholder}
      className="h-12 w-full min-w-0 rounded-xl border border-line/5 bg-surface px-4 text-[13px] font-medium text-ink outline-none placeholder:text-ink-faint"
    />
  );
  const btn = (
    <button onClick={() => setDone(true)} className="tap h-12 shrink-0 rounded-xl bg-brand-500 px-6 text-[13px] font-semibold text-white">
      {done ? "✓" : button}
    </button>
  );
  return (
    <div className="mx-3 my-2 rounded-xl p-6" style={{ background: config.str(["backgroundColor"]) ?? "rgb(var(--surface-muted))" }}>
      <div className={`flex flex-col ${inline ? "items-start text-start" : "items-center text-center"}`}>
        <p className="text-[20px] font-bold text-ink">{title}</p>
        {subtitle && <p className="mt-2 text-[16px] font-medium text-ink-soft">{subtitle}</p>}
      </div>
      <div className={`mt-4 ${inline ? "flex gap-2" : "flex flex-col gap-3"}`}>
        {field}
        {btn}
      </div>
    </div>
  );
}

const SOCIAL: Record<string, LucideIcon> = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  whatsapp: MessageCircle,
  telegram: Send,
  website: Globe,
};

export function CmsSocialLinks({ config }: { config: CmsConfig }) {
  const links: { Icon: LucideIcon; url: string }[] = [];
  for (const raw of config.mapList(["links"])) {
    const c = new CmsConfig(raw);
    const url = c.str(["url"]);
    if (url) links.push({ Icon: SOCIAL[(c.str(["platform", "type"]) ?? "").toLowerCase()] ?? Link2, url });
  }
  for (const [k, Icon] of Object.entries(SOCIAL)) {
    const url = config.str([k]);
    if (url) links.push({ Icon, url });
  }
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-2.5 px-3 py-2.5">
      {links.map(({ Icon, url }, i) => (
        <a key={i} href={url} target="_blank" rel="noreferrer" className="tap flex h-11 w-11 items-center justify-center rounded-full bg-[#FEF9F9] text-brand-500">
          <Icon className="h-[22px] w-[22px]" />
        </a>
      ))}
    </div>
  );
}

export function CmsTestimonials({ config }: { config: CmsConfig }) {
  const items = config.mapList(["items", "testimonials"]);
  if (!items.length) return null;
  const title = config.localized(["title"]) ?? "";
  return (
    <div>
      {/* `CmsSectionHeader` carries no inset of its own — kept as shipped. */}
      {title && <p className="truncate text-[18px] font-bold text-ink">{title}</p>}
      <div className="flex h-[150px] gap-2.5 overflow-x-auto px-3 py-1.5 no-scrollbar">
        {items.map((raw, i) => {
          const t = new CmsConfig(raw);
          const rating = t.intOr(["rating"], 5);
          return (
            <div key={i} className="flex w-[240px] shrink-0 flex-col rounded-[14px] border border-[#E8E8E8] bg-white p-3.5">
              <div className="flex">
                {Array.from({ length: 5 }, (_, s) => (
                  <Star key={s} className={`h-[15px] w-[15px] text-[#FF9800] ${s < rating ? "fill-[#FF9800]" : ""}`} />
                ))}
              </div>
              <p className="mt-2 line-clamp-3 flex-1 text-[12px] leading-[1.4] text-[#4D4D4D]">{t.str(["text", "quote", "content"])}</p>
              <p className="mt-1.5 text-[13px] font-semibold text-[#1A1A1A]">{t.str(["name", "author"])}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CmsCountdown({ config }: { config: CmsConfig }) {
  // `targetInDays` is a mock convenience so the demo never runs out; an
  // authored `targetDate` wins when present.
  const [target, setTarget] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const raw = config.str(["targetDate", "endDate", "date"]);
    const t = raw ? Date.parse(raw) : Date.now() + config.intOr(["targetInDays"], 0) * 86400000 + 5 * 3600000;
    setTarget(Number.isNaN(t) ? null : t);
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (target == null) return null;
  const left = Math.max(0, Math.floor((target - now) / 1000));
  const units: [number, string][] = [
    [Math.floor(left / 86400), "يوم"],
    [Math.floor(left / 3600) % 24, "ساعة"],
    [Math.floor(left / 60) % 60, "دقيقة"],
    [left % 60, "ثانية"],
  ];
  const title = config.localized(["title"]) ?? "";

  return (
    <div className="mx-3 my-2 rounded-2xl bg-[#1A1A1A] py-4">
      {title && <p className="mb-3 text-center text-[15px] font-semibold text-white">{title}</p>}
      <div className="flex items-start justify-center">
        {units.map(([v, label], i) => (
          <div key={label} className="flex items-start">
            {i > 0 && <span className="mx-1.5 text-[22px] font-bold text-white">:</span>}
            <div className="flex flex-col items-center">
              <span className="text-[24px] font-bold tabular-nums text-white">{String(v).padStart(2, "0")}</span>
              <span className="text-[10px] text-white/70">{label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
