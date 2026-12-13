/**
 * Port of the app's CMS config readers — `CmsConfig`, `CmsHeading`, `CmsLayout`
 * (lib/features/cms/data/models/configs/cms_config.dart). Widget configs are
 * loose JSON maps authored in the admin, so every read is defensive: a missing
 * or blank key falls through to the next alias, then to the default.
 *
 * The mock is Arabic-first, so `localized()` prefers `<key>Ar` and falls back to
 * the English key — the same order the app uses under the `ar` locale.
 */

export type CmsRaw = Record<string, unknown>;

export class CmsConfig {
  constructor(readonly raw: CmsRaw = {}) {}

  str(keys: string[]): string | undefined {
    for (const k of keys) {
      const v = this.raw[k];
      if (v == null) continue;
      if (typeof v === "string") {
        if (v.trim()) return v;
        continue;
      }
      return String(v);
    }
    return undefined;
  }

  intOr(keys: string[], fallback: number): number {
    for (const k of keys) {
      const v = this.raw[k];
      if (typeof v === "number") return Math.trunc(v);
      if (typeof v === "string" && v.trim() && !Number.isNaN(parseInt(v, 10))) return parseInt(v, 10);
    }
    return fallback;
  }

  dbl(keys: string[]): number | undefined {
    for (const k of keys) {
      const v = this.raw[k];
      if (typeof v === "number") return v;
      if (typeof v === "string" && v.trim() && !Number.isNaN(parseFloat(v))) return parseFloat(v);
    }
    return undefined;
  }

  boolOr(keys: string[], fallback: boolean): boolean {
    for (const k of keys) {
      const v = this.raw[k];
      if (typeof v === "boolean") return v;
      if (typeof v === "string") {
        if (v.trim().toLowerCase() === "true") return true;
        if (v.trim().toLowerCase() === "false") return false;
      }
    }
    return fallback;
  }

  strList(keys: string[]): string[] {
    for (const k of keys) {
      const v = this.raw[k];
      if (Array.isArray(v)) {
        const list = v.map((e) => (e == null ? "" : String(e))).filter(Boolean);
        if (list.length) return list;
      }
    }
    return [];
  }

  mapList(keys: string[]): CmsRaw[] {
    for (const k of keys) {
      const v = this.raw[k];
      if (Array.isArray(v)) return v.filter((e): e is CmsRaw => !!e && typeof e === "object");
    }
    return [];
  }

  /** `title` → `titleAr ?? title`, across several base keys. */
  localized(baseKeys: string[]): string | undefined {
    for (const base of baseKeys) {
      const value = this.str([`${base}Ar`]) ?? this.str([base]);
      if (value && value.trim()) return value;
    }
    return undefined;
  }
}

/**
 * The mock's stand-in for `LinkConfig`: a resolved in-app route. The app's
 * `LinkConfigNavigator` turns category/product/teacher links into a pushed
 * screen; here that is simply the route of the slice that owns the screen.
 * An empty link means "not tappable", exactly as `canNavigate == false`.
 */
export type CmsLink = string | undefined;

export interface CmsHeading {
  title?: string;
  subtitle?: string;
  showTitle: boolean;
  headingSize: string;
  showViewAll: boolean;
  viewAllText?: string;
  viewAllLink: CmsLink;
}

export function headingFrom(cfg: CmsConfig): CmsHeading {
  return {
    title: cfg.localized(["title", "heading"]),
    subtitle: cfg.localized(["subtitle"]),
    showTitle: cfg.boolOr(["showTitle"], true),
    headingSize: cfg.str(["headingSize"]) ?? "md",
    showViewAll: cfg.boolOr(["showViewAll"], false),
    viewAllText: cfg.localized(["viewAllText", "actionText"]),
    viewAllLink: cfg.str(["viewAllLink", "actionLink"]),
  };
}

export interface CmsLayout {
  isCarousel: boolean;
  columns: number;
  spaceBetween: number;
}

export function layoutFrom(cfg: CmsConfig, mobileFallback = 2, columnsFallbackMax?: number): CmsLayout {
  const layout = cfg.str(["layout"])?.toLowerCase();
  let columns = cfg.intOr(["mobileColumns"], -1);
  if (columns < 1) {
    columns =
      columnsFallbackMax == null
        ? mobileFallback
        : Math.min(Math.max(cfg.intOr(["columns"], mobileFallback), 1), columnsFallbackMax);
  }
  return { isCarousel: layout === "carousel", columns, spaceBetween: cfg.dbl(["spaceBetween"]) ?? 16 };
}

/** `SubjectColor.gradient` — the hex lightened 10% / darkened 12% in HSL, top-left → bottom-right. */
export function subjectGradient(hex?: string): string {
  const base = parseHex(hex) ?? [186, 32, 39];
  const [h, s, l] = rgbToHsl(base);
  const a = hslToRgb(h, s, Math.min(1, l + 0.1));
  const b = hslToRgb(h, s, Math.max(0, l - 0.12));
  return `linear-gradient(135deg, rgb(${a.join(",")}), rgb(${b.join(",")}))`;
}

export function parseHex(hex?: string): [number, number, number] | undefined {
  if (!hex) return undefined;
  const v = hex.trim().replace("#", "");
  if (v.length !== 6) return undefined;
  const n = parseInt(v, 16);
  if (Number.isNaN(n)) return undefined;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl([r, g, b]: [number, number, number]): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)].map((x) => Math.round(x * 255)) as [
    number,
    number,
    number,
  ];
}

/** Arabic CLDR plural category, for easy_localization `.plural()` keys. */
export function arabicPlural(n: number, forms: { zero: string; one: string; two: string; few: string; many: string; other: string }): string {
  const mod = n % 100;
  const form =
    n === 0 ? forms.zero : n === 1 ? forms.one : n === 2 ? forms.two : mod >= 3 && mod <= 10 ? forms.few : mod >= 11 ? forms.many : forms.other;
  return form.replace("{}", String(n));
}
