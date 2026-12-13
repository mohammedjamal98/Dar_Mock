/**
 * Slice C — the agent directory (وكلاء الأعرجي).
 *
 * Mirrors the Flutter app's `lib/features/agents/**`: `AgentListModel` /
 * `AgentDetailModel` (AgentPublicDto). Built on the shared `agents` seed, with the
 * fields the app reads that the seed lacks (description, socials, provinceId).
 *
 * Every field except id is optional on the real DTO — each control on the agent
 * screens is guarded on its own field, never on the agent existing.
 */

import { agents as seedAgents, type Agent } from "@/lib/mock";
import { provinces } from "./provinces";

export { provinces as agentProvinces };

export interface DirectoryAgent extends Agent {
  provinceId?: string;
  description?: string;
  facebook?: string;
  instagram?: string;
  telegram?: string;
}

const aliases: Record<string, string> = { الموصل: "نينوى" };

const provinceIdOf = (name: string) => provinces.find((p) => p.name === (aliases[name] ?? name))?.id;

const extras: Record<string, Partial<DirectoryAgent>> = {
  "aljawhara-mansour": {
    description:
      "الوكيل الرئيسي لدار الأعرجي في جانب الكرخ. تتوفر لدينا كل ملازم وكتب الدار للمراحل المتوسطة والإعدادية، وبطاقات الوصول للكورسات.",
    facebook: "https://facebook.com/aljawhara.library",
    instagram: "https://instagram.com/aljawhara.library",
    telegram: "https://t.me/aljawhara_library",
  },
};

export const directoryAgents: DirectoryAgent[] = seedAgents
  .map((a) => ({ ...a, provinceId: provinceIdOf(a.province), ...extras[a.slug] }))
  // The endpoint orders featured shops first, then by sortOrder (seed order).
  .sort((x, y) => Number(y.isFeatured) - Number(x.isFeatured));

export const getDirectoryAgent = (slug: string) => directoryAgents.find((a) => a.slug === slug);

/** `agentLocationLine` — "بغداد — المنصور" (province — city; empty parts dropped). */
export const locationLine = (a: Agent) => [a.province, a.area].map((e) => (e ?? "").trim()).filter(Boolean).join(" — ");

/** `AgentActions.call` — keep a leading "+", strip everything else non-digit. */
export const telHref = (phone?: string) => {
  const raw = (phone ?? "").trim();
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, "");
  return digits ? `tel:${raw.startsWith("+") ? "+" : ""}${digits}` : undefined;
};

/** `AgentActions.whatsApp` — wa.me with digits only, no country code guessed. */
export const waHref = (n?: string) => {
  const digits = (n ?? "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : undefined;
};

/** `AgentActions.maps` — the universal Google Maps search URL. */
export const mapsHref = (a: Agent) =>
  a.latitude != null && a.longitude != null
    ? `https://www.google.com/maps/search/?api=1&query=${a.latitude},${a.longitude}`
    : undefined;

/** Only handles that parse as a URL with a host are offered. */
export const isOpenableUrl = (raw?: string) => {
  try {
    const u = new URL((raw ?? "").trim());
    return !!u.host;
  } catch {
    return false;
  }
};
