"use client";

import { useMemo, useState } from "react";
import { Search, MapPinOff, Navigation, LocateFixed, Loader2, AlertTriangle } from "lucide-react";
import { agents, agentProvinces, agentLocationLine, haversineKm } from "@/lib/mock";
import Header from "@/components/Header";
import AgentCard from "@/components/AgentCard";
import { Chip, EmptyState } from "@/components/ui";

export default function AgentsScreen() {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState<string | null>(null);
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);

  // Client-side filter over the whole set — fine for a directory of this size.
  const filtered = useMemo(() => {
    const q = query.trim();
    return agents.filter((a) => {
      if (province && a.province !== province) return false;
      if (!q) return true;
      return a.name.includes(q) || agentLocationLine(a).includes(q) || a.agentCode.toLowerCase().includes(q.toLowerCase());
    });
  }, [query, province]);

  // Each visible agent paired with its distance from the visitor. With a fix,
  // the list is re-ordered nearest-first; agents without a pin sink to the end.
  const displayed = useMemo(() => {
    const withDistance = filtered.map((agent) => ({
      agent,
      distanceKm:
        loc && agent.latitude != null && agent.longitude != null
          ? haversineKm(loc.lat, loc.lng, agent.latitude, agent.longitude)
          : null,
    }));
    if (!loc) return withDistance;
    return withDistance.sort((x, y) => {
      if (x.distanceKm == null) return 1;
      if (y.distanceKm == null) return -1;
      return x.distanceKm - y.distanceKm;
    });
  }, [filtered, loc]);

  function findNearest() {
    if (!("geolocation" in navigator)) {
      setLocError("متصفحك لا يدعم تحديد الموقع.");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? "تم رفض إذن الموقع. فعّله من إعدادات المتصفح."
            : "تعذّر تحديد موقعك. حاول مرة أخرى."
        );
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
    );
  }

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="وكلاء الأعرجي" subtitle="اعثر على أقرب وكيل إليك" />

      <div className="shrink-0 border-b border-black/5 bg-white px-4 pb-3 pt-3">
        <div className="flex items-center gap-2 rounded-2xl bg-surface-muted px-4 py-2.5">
          <Search className="h-[18px] w-[18px] text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو المدينة أو الرمز..."
            className="w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
          />
        </div>

        <button
          onClick={loc ? () => setLoc(null) : findNearest}
          disabled={locating}
          className={`tap mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-[13px] font-extrabold transition disabled:opacity-60 ${
            loc ? "bg-surface-muted text-ink" : "bg-brand text-white"
          }`}
        >
          {locating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> جارٍ تحديد موقعك…
            </>
          ) : loc ? (
            <>
              <Navigation className="h-4 w-4 text-brand" /> مرتّبة حسب المسافة — عرض الكل
            </>
          ) : (
            <>
              <LocateFixed className="h-4 w-4" /> الأقرب إليّ
            </>
          )}
        </button>

        {locError && (
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-amber-600">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {locError}
          </p>
        )}

        <div className="-mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          <Chip as="button" active={province === null} onClick={() => setProvince(null)}>
            كل المحافظات
          </Chip>
          {agentProvinces.map((p) => (
            <Chip key={p} as="button" active={province === p} onClick={() => setProvince(p)}>
              {p}
            </Chip>
          ))}
        </div>
      </div>

      <div className="scroll-area flex-1">
        {displayed.length > 0 ? (
          <div className="space-y-2.5 p-4">
            <p className="px-1 text-[12px] font-semibold text-ink-faint">{displayed.length} وكيل</p>
            {displayed.map((e) => (
              <AgentCard key={e.agent.id} agent={e.agent} distanceKm={e.distanceKm} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<MapPinOff className="h-7 w-7" />}
            title={province ? "لا يوجد وكلاء في هذه المحافظة بعد" : "لا يوجد وكلاء"}
            body="جرّب كلمات أخرى أو أزل الفلتر."
          />
        )}
      </div>
    </div>
  );
}
