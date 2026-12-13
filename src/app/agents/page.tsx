"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X, MapPinOff, Navigation, LocateFixed, ListRestart, MapPin, Check } from "lucide-react";
import { agentProvinces, directoryAgents, locationLine } from "@/lib/data/agents";
import Header from "@/components/Header";
import AgentCard from "@/components/AgentCard";
import { Button, Chip, EmptyState } from "@/components/ui";
import { SkeletonList, useFakeLoad } from "@/components/commerce/kit";

/**
 * Port of Flutter `agents_screen.dart` — «وكلاء الأعرجي».
 *
 * The app ships no geolocation plugin, so «الأقرب إليّ» opens a governorate
 * picker sheet instead of sorting by distance. Search (debounced) and the
 * province filter both narrow the list; the count line counts what is shown.
 */
export default function AgentsScreen() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [provinceId, setProvinceId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const ready = useFakeLoad();

  // 400ms debounce, like the app.
  useEffect(() => {
    const t = setTimeout(() => setQuery(input), 400);
    return () => clearTimeout(t);
  }, [input]);

  const selected = agentProvinces.find((p) => p.id === provinceId);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return directoryAgents.filter((a) => {
      if (provinceId && a.provinceId !== provinceId) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        locationLine(a).toLowerCase().includes(q) ||
        a.agentCode.toLowerCase().includes(q)
      );
    });
  }, [query, provinceId]);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="وكلاء الأعرجي" subtitle="اعثر على أقرب وكيل إليك" />

      {/* Filters */}
      <div className="shrink-0 border-b border-line/5 bg-surface pb-2.5 pt-3">
        <div className="px-4">
          <label className="flex h-11 items-center gap-2 rounded-2xl border border-line/10 bg-surface px-3 focus-within:border-brand">
            <Search className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setQuery(input)}
              placeholder="ابحث بالاسم أو المدينة أو الرمز..."
              className="min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
            />
            {input && (
              <button aria-label="مسح" onClick={() => setInput("")} className="tap text-ink-faint">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
        </div>

        <div className="mt-2.5 px-4">
          {selected ? (
            <Button variant="ghost" full onClick={() => setProvinceId(null)}>
              <Navigation className="h-5 w-5" /> وكلاء {selected.name} — عرض الكل
            </Button>
          ) : (
            <Button variant="primary" full onClick={() => setSheetOpen(true)}>
              <LocateFixed className="h-5 w-5" /> الأقرب إليّ
            </Button>
          )}
        </div>

        <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-4">
          <Chip as="button" active={provinceId == null} onClick={() => setProvinceId(null)}>
            كل المحافظات
          </Chip>
          {agentProvinces.map((p) => (
            <Chip key={p.id} as="button" active={provinceId === p.id} onClick={() => setProvinceId(provinceId === p.id ? null : p.id)}>
              {p.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="scroll-area flex-1">
        {!ready ? (
          <SkeletonList count={4} itemHeight={128} />
        ) : list.length === 0 ? (
          <div>
            <EmptyState
              icon={<MapPinOff className="h-7 w-7" />}
              title={provinceId == null ? "لا يوجد وكلاء" : "لا يوجد وكلاء في هذه المحافظة بعد"}
              body="جرّب كلمات أخرى أو أزل الفلتر."
            />
            {provinceId != null && (
              <div className="px-10">
                <Button variant="soft" full onClick={() => setProvinceId(null)}>
                  <ListRestart className="h-5 w-5" /> عرض كل المحافظات
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 px-4 pb-6 pt-3">
            <p className="ps-1 pb-0.5 text-[12px] font-semibold text-ink-faint">{list.length} وكيل</p>
            {list.map((a) => (
              <AgentCard key={a.id} agent={a} />
            ))}
          </div>
        )}
      </div>

      {sheetOpen && (
        <ProvinceSheet
          selectedId={provinceId}
          onClose={() => setSheetOpen(false)}
          onPick={(id) => {
            setProvinceId(id);
            setSheetOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** `province_picker_sheet.dart` — all eighteen governorates at once. */
function ProvinceSheet({
  selectedId,
  onPick,
  onClose,
}: {
  selectedId: string | null;
  onPick: (id: string | null) => void;
  onClose: () => void;
}) {
  const rows = [{ id: null as string | null, name: "كل المحافظات" }, ...agentProvinces];
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label="إغلاق" onClick={onClose} className="fade-in absolute inset-0 bg-black/50" />
      <div className="sheet-in relative flex max-h-[78%] flex-col rounded-t-[28px] bg-surface px-4 pb-2 pt-2.5">
        <div className="mx-auto h-1 w-10 rounded-full bg-line/10" />
        <p className="mt-3.5 text-[16px] font-extrabold leading-[1.4] text-ink">اختر محافظتك</p>
        <p className="mt-1 text-[12.5px] font-medium leading-[1.6] text-ink-soft">نعرض لك وكلاء المحافظة التي تختارها.</p>
        <div className="no-scrollbar mt-3 flex-1 space-y-1.5 overflow-y-auto pb-3">
          {rows.map((r) => {
            const on = selectedId === r.id;
            return (
              <button
                key={r.id ?? "all"}
                onClick={() => onPick(r.id)}
                className={`tap flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-3 text-start ${
                  on ? "border border-brand/35 bg-brand-50" : "bg-surface-muted"
                }`}
              >
                <MapPin className={`h-4 w-4 shrink-0 ${on ? "text-brand" : "text-ink-faint"}`} />
                <span className={`min-w-0 flex-1 truncate text-[13.5px] ${on ? "font-extrabold text-brand" : "font-semibold text-ink"}`}>
                  {r.name}
                </span>
                {on && <Check className="h-[17px] w-[17px] text-brand" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
