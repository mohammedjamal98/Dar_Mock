import Link from "next/link";
import { Store, MapPin, Phone, MessageCircle, Map, Navigation, ChevronLeft } from "lucide-react";
import type { Agent } from "@/lib/mock";
import { agentLocationLine, whatsAppLink, mapsLink } from "@/lib/mock";
import { Badge } from "./ui";

/**
 * Agent card — store tile, name, province/area, and quick contact actions
 * (call + WhatsApp) plus a map link. Mirrors the storefront AgentCard.
 */
export default function AgentCard({ agent, distanceKm }: { agent: Agent; distanceKm?: number | null }) {
  const wa = whatsAppLink(agent);
  const maps = mapsLink(agent);
  const distance =
    distanceKm == null ? null : distanceKm < 1 ? distanceKm.toFixed(1) : Math.round(distanceKm).toString();

  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      <Link href={`/agent/${agent.slug}`} className="tap flex items-start gap-3 p-3.5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
          <Store className="h-7 w-7" strokeWidth={1.9} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[14.5px] font-extrabold text-ink">{agent.name}</p>
            {agent.isFeatured && <Badge tone="brand">مميز</Badge>}
            {agent.isMain && !agent.isFeatured && <Badge tone="gray">وكيل رئيسي</Badge>}
          </div>

          <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-ink-soft">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{agentLocationLine(agent)}</span>
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {distance && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand">
                <Navigation className="h-3 w-3" /> يبعد {distance} كم
              </span>
            )}
            <span className="font-mono text-[11px] font-semibold text-ink-faint">{agent.agentCode}</span>
          </div>
        </div>

        <ChevronLeft className="mt-1 h-5 w-5 shrink-0 text-ink-faint" />
      </Link>

      <div className="flex items-center gap-2 border-t border-line/5 px-3.5 py-2.5">
        <a
          href={`tel:${agent.phone}`}
          className="tap inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-[12px] font-extrabold text-brand"
        >
          <Phone className="h-3.5 w-3.5" /> اتصال
        </a>

        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="tap inline-flex items-center gap-1 rounded-full bg-success-50 px-3 py-1.5 text-[12px] font-extrabold text-success"
          >
            <MessageCircle className="h-3.5 w-3.5" /> واتساب
          </a>
        )}

        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="tap ms-auto inline-flex items-center gap-1 px-2 py-1.5 text-[12px] font-bold text-ink-soft"
          >
            <Map className="h-3.5 w-3.5" /> الخريطة
          </a>
        )}
      </div>
    </div>
  );
}
