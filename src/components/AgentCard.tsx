import Link from "next/link";
import { Store, MapPin, Phone, MessageCircle, Map, Navigation, ChevronLeft } from "lucide-react";
import type { Agent } from "@/lib/mock";
import { locationLine, telHref, waHref, mapsHref } from "@/lib/data/agents";
import { Badge } from "./ui";

/**
 * One shop in the directory — identity on top, the contact strip beneath.
 * Port of Flutter `lib/features/agents/presentation/widgets/agent_card.dart`.
 *
 * Each action is present only when its field is. `compact` is the CMS AgentGrid's
 * two-up cell: thumbnail stacked above the identity, no chevron, icon-only strip.
 */
export default function AgentCard({
  agent,
  distanceKm,
  compact = false,
}: {
  agent: Agent;
  distanceKm?: number | null;
  compact?: boolean;
}) {
  const tel = telHref(agent.phone);
  const wa = waHref(agent.whatsApp);
  const maps = mapsHref(agent);
  const slug = agent.slug?.trim() ?? "";
  const code = agent.agentCode?.trim() ?? "";
  const distance =
    distanceKm == null ? null : distanceKm < 1 ? distanceKm.toFixed(1) : Math.round(distanceKm).toString();
  const hasActions = !!tel || !!wa || !!maps;

  const thumb = (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
      <Store className="h-7 w-7" strokeWidth={1.9} />
    </div>
  );

  const identity = (
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        <p className="truncate text-[14.5px] font-extrabold leading-[1.35] text-ink">{agent.name || "الوكيل"}</p>
        {/* One badge, never both. */}
        {agent.isFeatured ? <Badge tone="brand">مميز</Badge> : agent.isMain ? <Badge tone="gray">وكيل رئيسي</Badge> : null}
      </div>
      <p className="mt-1 flex items-center gap-1 text-[12px] font-medium leading-[1.4] text-ink-soft">
        <MapPin className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{locationLine(agent)}</span>
      </p>
      {(distance || code) && (
        <div className="mt-1.5 flex items-center gap-1.5">
          {distance && (
            <Badge tone="brand">
              <Navigation className="h-3 w-3" /> يبعد {distance} كم
            </Badge>
          )}
          {code && <span className="truncate text-[11px] font-semibold text-ink-faint">{code}</span>}
        </div>
      )}
    </div>
  );

  const pad = compact ? "p-3" : "p-3.5";
  const head = compact ? (
    <div className={`flex flex-col items-start gap-2.5 ${pad}`}>
      {thumb}
      {identity}
    </div>
  ) : (
    <div className={`flex items-start gap-3 ${pad}`}>
      {thumb}
      {identity}
      {slug && <ChevronLeft className="mt-1 h-5 w-5 shrink-0 text-ink-faint" />}
    </div>
  );

  const pill = compact ? "px-2 py-1.5" : "px-3 py-1.5";

  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      {/* A row with no slug cannot be opened; it stays a contact tile. */}
      {slug ? (
        <Link href={`/agent/${slug}`} className="tap block">
          {head}
        </Link>
      ) : (
        head
      )}

      {hasActions && (
        <div className={`flex items-center gap-2 border-t border-line/5 py-2.5 ${compact ? "px-3" : "px-3.5"}`}>
          {tel && (
            <a
              href={tel}
              aria-label="اتصال"
              className={`tap inline-flex items-center gap-1 rounded-full bg-brand-50 text-[12px] font-extrabold text-brand ${pill}`}
            >
              <Phone className="h-3.5 w-3.5" /> {!compact && "اتصال"}
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="واتساب"
              className={`tap inline-flex items-center gap-1 rounded-full bg-success-50 text-[12px] font-extrabold text-success ${pill}`}
            >
              <MessageCircle className="h-3.5 w-3.5" /> {!compact && "واتساب"}
            </a>
          )}
          {maps && (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="الخريطة"
              className={`tap inline-flex items-center gap-1 py-1.5 text-[12px] font-bold text-ink-soft ${
                compact ? "px-1" : "ms-auto px-2"
              }`}
            >
              <Map className="h-3.5 w-3.5" /> {!compact && "الخريطة"}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
