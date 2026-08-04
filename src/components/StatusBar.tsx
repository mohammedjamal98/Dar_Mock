import { Signal, Wifi, BatteryFull } from "lucide-react";

/** Fake iOS-style status bar sitting above the app content. */
export default function StatusBar() {
  return (
    <div className="relative z-40 flex h-11 shrink-0 items-center justify-between bg-surface px-6 pt-1 text-[13px] font-bold text-ink">
      <span className="tabular-nums">9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal className="h-4 w-4" strokeWidth={2.5} />
        <Wifi className="h-4 w-4" strokeWidth={2.5} />
        <BatteryFull className="h-5 w-5" strokeWidth={2} />
      </div>
    </div>
  );
}
