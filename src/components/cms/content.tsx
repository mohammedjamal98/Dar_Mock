"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Image as ImageIcon, Play, Pause } from "lucide-react";
import { CmsConfig, type CmsRaw } from "./config";
import { CmsTap } from "./shared";

// ── HeroSlider (`hero_slider_widget.dart`) ───────────────────────────────────

const MOCK_ASPECT = 358 / 142;
const MIN_ASPECT = 1.9;
const MAX_ASPECT = 3.4;
const SWIPE_PX = 40;

const cssPx = (raw?: string) => {
  if (!raw) return undefined;
  const m = /^(\d+(?:\.\d+)?)(?:px)?$/.exec(raw.trim());
  return m ? parseFloat(m[1]) : undefined;
};

export function CmsHeroSlider({ config }: { config: CmsConfig }) {
  const slides = config.mapList(["images", "slides"]);
  const autoplay = config.boolOr(["autoplay"], true);
  const interval = config.intOr(["interval"], 5000);
  const showDots = config.boolOr(["showDots"], true);
  const [index, setIndex] = useState(0);
  const [artAspect, setArtAspect] = useState<number | null>(null);
  const [width, setWidth] = useState(358);
  const box = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = slides.length;

  useEffect(() => {
    if (box.current) setWidth(box.current.clientWidth);
  }, []);

  // Restarts on every page change, so a manual swipe also resets the timer.
  useEffect(() => {
    if (!autoplay || count < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearTimeout(t);
  }, [index, count, autoplay, interval]);

  if (!count) return null;

  // The first slide's artwork sizes the card (clamped), so a wide banner is
  // never letterboxed; until it decodes, the mock's 358×142 frame holds.
  const mobile = cssPx(config.str(["heightMobile"]));
  const authored = cssPx(config.str(["height"]));
  const height =
    mobile ??
    (artAspect != null
      ? width / Math.min(MAX_ASPECT, Math.max(MIN_ASPECT, artAspect))
      : authored != null
        ? Math.min(authored, (width * 400) / 750)
        : width / MOCK_ASPECT);

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);

  return (
    <div className="px-4">
      <div
        ref={box}
        className="overflow-hidden rounded-[20px] bg-surface-sunken shadow-card transition-[height] duration-200"
        style={{ height }}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          // RTL: dragging the track to the right brings the next slide in.
          swiped.current = Math.abs(dx) > SWIPE_PX;
          if (dx > SWIPE_PX) go(1);
          else if (dx < -SWIPE_PX) go(-1);
        }}
        onClickCapture={(e) => {
          // A swipe is not a tap on the slide's link.
          if (swiped.current) {
            e.preventDefault();
            e.stopPropagation();
            swiped.current = false;
          }
        }}
        onPointerCancel={() => (startX.current = null)}
      >
        <div className="flex h-full transition-transform duration-[450ms] ease-in-out" style={{ transform: `translateX(${index * 100}%)` }}>
          {slides.map((raw, i) => (
            <HeroSlide key={i} raw={raw} onArt={i === 0 ? setArtAspect : undefined} />
          ))}
        </div>
      </div>

      {showDots && count > 1 && (
        <div className="mt-2.5 flex items-center justify-center">
          {slides.map((_, i) => (
            <button
              key={i}
              aria-label={`${i + 1}`}
              onClick={() => setIndex(i)}
              className={`mx-[3px] h-1.5 rounded-full transition-all duration-200 ${i === index ? "w-5 bg-brand-500" : "w-1.5 bg-line/15"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HeroSlide({ raw, onArt }: { raw: CmsRaw; onArt?: (aspect: number) => void }) {
  const s = new CmsConfig(raw);
  const image = s.str(["imageUrlMobile", "imageUrl"]);
  const title = s.localized(["title"]) ?? "";
  const subtitle = s.localized(["subtitle"]) ?? "";
  const button = s.str(["buttonTextAr", "buttonText"]) ?? "";
  const pos = s.str(["textPosition", "textAlign"]);
  const items = pos === "left" ? "items-start text-start" : pos === "right" ? "items-end text-end" : "items-center text-center";
  const shadow = { textShadow: "0 2px 8px rgba(0,0,0,0.35)" };

  return (
    <CmsTap href={s.str(["link", "buttonLink"])} className="relative h-full w-full shrink-0">
      {image ? (
        <img
          src={image}
          alt=""
          draggable={false}
          onLoad={(e) => onArt?.(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-surface-sunken" />
      )}
      {(title || subtitle || button) && (
        <div className={`relative flex h-full flex-col justify-center p-4 ${items}`}>
          {title && (
            <p className="line-clamp-2 text-[17px] font-extrabold leading-[1.2] text-white" style={shadow}>
              {title}
            </p>
          )}
          {subtitle && (
            <p className="mt-0.5 line-clamp-2 text-[12.5px] font-medium leading-[1.35] text-white/90" style={shadow}>
              {subtitle}
            </p>
          )}
          {button && (
            <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-[12px] font-extrabold text-ink">
              {button}
              <ChevronLeft className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      )}
    </CmsTap>
  );
}

// ── Banner / Hero (`banner_widget.dart`) ─────────────────────────────────────

const radiusPx = (v?: string) => {
  const m = v ? /^(\d+(?:\.\d+)?)/.exec(v) : null;
  return m ? parseFloat(m[1]) : 8;
};

export function CmsBanner({ config, isSquare }: { config: CmsConfig; isSquare: boolean }) {
  const image = config.str(["imageUrlMobile", "imageUrl"]);
  const hasMobile = !!config.str(["imageUrlMobile", "mediaIdMobile"]);
  const title = config.str(["titleAr", "overlayTextAr", "titleEn", "title", "overlayText"]) ?? "";
  const subtitle = config.str(["subtitleAr", "subtitleEn"]) ?? "";
  const button = config.str(["buttonTextAr", "buttonText"]) ?? "";
  const hasText = !!(title || subtitle || button);
  const hasOverlay = hasText && (!!config.str(["titleEn", "titleAr", "title"]) || config.boolOr(["showOverlay"], false));
  const radius = radiusPx(config.str(["borderRadius"]));
  const heightPx = { small: 120, large: 240, full: 300 }[config.str(["height"]) ?? ""] ?? 180;

  let body: React.ReactNode;
  if (isSquare) {
    body = (
      <div className="relative aspect-square">
        <Overlaid config={config} image={image} hasOverlay={hasOverlay} title={title} subtitle={subtitle} button={button} sizes={[16, 12, 12]} />
      </div>
    );
  } else if (hasOverlay) {
    body = (
      <div className="relative" style={{ aspectRatio: hasMobile ? "750 / 400" : "1920 / 600" }}>
        <Overlaid config={config} image={image} hasOverlay title={title} subtitle={subtitle} button={button} sizes={[20, 14.4, 13.6]} />
      </div>
    );
  } else if (image) {
    body = <img src={image} alt="" className="block h-auto w-full" />;
  } else {
    body = (
      <div className="flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700" style={{ minHeight: heightPx }}>
        <ImageIcon className="h-8 w-8 text-white/70" />
      </div>
    );
  }

  return (
    <div className="px-3 py-1.5">
      <CmsTap href={config.str(["link", "buttonLink"])} className="overflow-hidden" style={{ borderRadius: radius }}>
        {body}
      </CmsTap>
    </div>
  );
}

function Overlaid({
  config,
  image,
  hasOverlay,
  title,
  subtitle,
  button,
  sizes,
}: {
  config: CmsConfig;
  image?: string;
  hasOverlay: boolean;
  title: string;
  subtitle: string;
  button: string;
  sizes: [number, number, number];
}) {
  const overlayPos = config.str(["overlayPosition"]);
  const textPos = config.str(["textPosition"]);
  const opacity = Math.min(1, Math.max(0, config.dbl(["overlayOpacity"]) ?? 0.5));
  const color = config.str(["textColor"]) ?? "#ffffff";
  const justify = overlayPos === "top" ? "justify-start pt-8" : overlayPos === "bottom" ? "justify-end pb-8" : "justify-center";
  const items = textPos === "left" ? "items-start text-start" : textPos === "right" ? "items-end text-end" : "items-center text-center";

  return (
    <>
      {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 bg-surface-sunken" />}
      {hasOverlay && (
        <>
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(to bottom, rgba(0,0,0,${Math.max(0, opacity - 0.3)}), rgba(0,0,0,${opacity}))` }}
          />
          <div className={`absolute inset-0 flex flex-col p-4 ${justify} ${items}`} style={{ color }}>
            {title && (
              <p className="line-clamp-2 font-semibold" style={{ fontSize: sizes[0], textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>
                {title}
              </p>
            )}
            {subtitle && (
              <p className="mt-2 line-clamp-2 opacity-90" style={{ fontSize: sizes[1], textShadow: "0 1px 3px rgba(0,0,0,0.3)" }}>
                {subtitle}
              </p>
            )}
            {button && (
              <span className="mt-2 rounded-md border-2 px-4 py-1.5 font-semibold" style={{ fontSize: sizes[2], borderColor: color }}>
                {button}
              </span>
            )}
          </div>
        </>
      )}
    </>
  );
}

// ── Image / ImageGallery ─────────────────────────────────────────────────────

export function CmsImage({ config }: { config: CmsConfig }) {
  const image = config.str(["imageUrlMobile", "imageUrl"]);
  if (!image) return null;
  const caption = config.localized(["caption"]) ?? "";
  const radius = config.dbl(["borderRadius"]) ?? 12;
  const fit = config.str(["objectFit"]) ?? "contain";
  const w = cssPx(config.str(["width"]));
  const h = cssPx(config.str(["height"]));
  const align = config.str(["alignment"]);
  return (
    <div className="px-3 py-1.5">
      <div className={`flex ${align === "left" ? "justify-end" : align === "right" ? "justify-start" : "justify-center"}`}>
        <CmsTap href={config.str(["link", "linkUrl"])}>
          <img
            src={image}
            alt={caption}
            style={{ borderRadius: radius, objectFit: fit as React.CSSProperties["objectFit"], width: w, height: h, maxHeight: h ?? 500 }}
          />
        </CmsTap>
      </div>
      {caption && <p className="mt-1.5 text-center text-[12px] text-ink-soft">{caption}</p>}
    </div>
  );
}

export function CmsImageGallery({ config }: { config: CmsConfig }) {
  const raw = config.raw.images;
  const urls = (Array.isArray(raw) ? raw : [])
    .map((e) => (typeof e === "string" ? e : new CmsConfig(e as CmsRaw).str(["imageUrl"])))
    .filter((u): u is string => !!u);
  if (!urls.length) return null;
  const cols = Math.min(4, Math.max(2, config.intOr(["columns"], 3)));
  return (
    <div className="grid gap-2 px-3 py-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {urls.map((u, i) => (
        <img key={i} src={u} alt="" className="aspect-square w-full rounded-[10px] object-cover" />
      ))}
    </div>
  );
}

// ── Video / VideoEmbed ───────────────────────────────────────────────────────

export function CmsVideo({ config }: { config: CmsConfig }) {
  const url = config.str(["videoUrl", "mediaId", "embedCode"]);
  const [started, setStarted] = useState(config.boolOr(["autoPlay"], false));
  if (!url) return null;
  const title = config.localized(["title"]) ?? "";
  const ratio = { "4:3": "4 / 3", "1:1": "1 / 1", "9:16": "9 / 16" }[config.str(["aspectRatio"]) ?? ""] ?? "16 / 9";
  const yt = /(?:youtu\.be\/|[?&]v=|youtube\.com\/embed\/)([\w-]{11})/.exec(url)?.[1];
  const poster = config.str(["posterUrl"]) ?? (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : undefined);

  return (
    <div className="px-3 py-1.5">
      {title && <p className="mb-3 text-[18px] font-semibold text-ink">{title}</p>}
      <div className="relative overflow-hidden rounded-lg bg-black" style={{ aspectRatio: ratio }}>
        {poster ? <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 bg-[#1A1A2E]" />}
        {/* No network player in the mock — a started video just shows the paused-state chrome. */}
        <button
          onClick={() => setStarted((s) => !s)}
          className="tap absolute inset-0 flex items-center justify-center"
          aria-label="تشغيل"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90">
            {started ? <Pause className="h-7 w-7 text-brand-500" /> : <Play className="h-7 w-7 text-brand-500" />}
          </span>
        </button>
      </div>
    </div>
  );
}

// ── RichText / TextBlock (`rich_text_widget.dart`) ───────────────────────────

const BLOCK_RE = /<(h1|h2|h3|p|ul|ol|blockquote|pre)\b[^>]*>([\s\S]*?)<\/\1>/gi;

export function CmsRichText({ config }: { config: CmsConfig }) {
  const html = (config.localized(["content"]) ?? "").trim();
  if (!html) return null;
  // `TextAlign.left/right` are physical in Flutter, not start/end.
  const align = { center: "text-center", right: "text-right", justify: "text-justify" }[config.str(["textAlign"]) ?? ""] ?? "text-left";
  const extra = config.dbl(["padding"]) ?? 0;

  const blocks: { tag: string; inner: string }[] = [];
  let m: RegExpExecArray | null;
  BLOCK_RE.lastIndex = 0;
  while ((m = BLOCK_RE.exec(html))) blocks.push({ tag: m[1].toLowerCase(), inner: m[2] });
  if (!blocks.length) blocks.push({ tag: "p", inner: html });

  return (
    <div className={`px-4 py-5 ${align}`} style={{ padding: extra ? `${20 + extra}px ${16 + extra}px` : undefined }}>
      {blocks.map((b, i) => {
        const inner = { __html: b.inner };
        switch (b.tag) {
          case "h1":
            return <h1 key={i} className="mb-4 text-[32px] font-bold text-ink" dangerouslySetInnerHTML={inner} />;
          case "h2":
            return <h2 key={i} className="mb-3.5 text-[28px] font-bold text-ink" dangerouslySetInnerHTML={inner} />;
          case "h3":
            return <h3 key={i} className="mb-3 text-[24px] font-semibold text-ink" dangerouslySetInnerHTML={inner} />;
          case "blockquote":
            return (
              <blockquote
                key={i}
                className="mb-4 border-l-4 border-brand pl-4 text-[16px] italic leading-[1.6] text-ink-soft"
                dangerouslySetInnerHTML={inner}
              />
            );
          case "pre":
            return (
              <pre key={i} className="mb-4 overflow-x-auto rounded-lg bg-surface-raised p-4 text-[13px] text-white" dangerouslySetInnerHTML={inner} />
            );
          case "ul":
          case "ol": {
            const items = Array.from(b.inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)).map((x) => x[1]);
            return (
              <div key={i} className="mb-4 pl-6">
                {items.map((it, j) => (
                  <div key={j} className="mb-2 flex gap-2 text-[16px] leading-[1.6] text-ink">
                    <span>{b.tag === "ol" ? `${j + 1}.` : "•"}</span>
                    <span dangerouslySetInnerHTML={{ __html: it }} />
                  </div>
                ))}
              </div>
            );
          }
          default:
            return <p key={i} className="mb-4 text-[16px] leading-[1.6] text-ink [&_a]:text-brand [&_a]:underline" dangerouslySetInnerHTML={inner} />;
        }
      })}
    </div>
  );
}

// ── Spacer / Divider ─────────────────────────────────────────────────────────

const num = (v: unknown, fallback: number) => {
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const m = /^(\d+(?:\.\d+)?)/.exec(v.trim());
    if (m) return parseFloat(m[1]);
  }
  return fallback;
};

export function CmsSpacer({ config }: { config: CmsConfig }) {
  return <div style={{ height: num(config.raw.heightMobile ?? config.raw.height, 24) }} />;
}

export function CmsDivider({ config }: { config: CmsConfig }) {
  const style = config.str(["style"]) ?? "solid";
  const color = config.str(["color"]);
  return (
    <div style={{ paddingTop: num(config.raw.marginTop, 16), paddingBottom: num(config.raw.marginBottom, 16) }}>
      <div
        className={`mx-auto ${color ? "" : "border-line/10"}`}
        style={{
          width: `${Math.min(100, Math.max(0, num(config.raw.width, 100)))}%`,
          borderTopWidth: num(config.raw.thickness, 1),
          borderTopStyle: style as React.CSSProperties["borderTopStyle"],
          borderColor: color,
        }}
      />
    </div>
  );
}
