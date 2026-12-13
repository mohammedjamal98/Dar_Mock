"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ScanLine, X } from "lucide-react";
import { homeCampaign } from "@/lib/data/cms";

const SEEN_KEY = "daralaraji-mock-aw-seen";

/**
 * `AppWidgetHost` + `AppWidgetSurface` (features/app_widgets) for one authored
 * campaign: a neutral-tone bottom sheet — handle, icon chip, title, body, two
 * stretched buttons, close button — shown on Home after its delay, once per
 * session (`AppWidgetFrequency.oncePerSession`). The server decides whether;
 * the device decides when.
 */
export default function AppWidgetOverlay() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem(SEEN_KEY)) return;
    const t = setTimeout(() => {
      window.sessionStorage.setItem(SEEN_KEY, "1");
      setOpen(true);
    }, homeCampaign.delayMs);
    return () => clearTimeout(t);
  }, []);

  if (!open) return null;
  const close = () => setOpen(false);

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label="إغلاق" onClick={close} className="fade-in absolute inset-0 bg-black/50" />
      <div className="sheet-in relative overflow-hidden rounded-t-[24px] border border-line/5 bg-surface shadow-card">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink/[0.18]" />
        <div className="flex flex-col items-center gap-4 p-5 pb-6 text-center">
          <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-brand-50 text-brand">
            <ScanLine className="h-6 w-6" />
          </span>
          <p className="text-[17px] font-extrabold leading-[1.35] text-ink">{homeCampaign.title}</p>
          <p className="text-[14px] font-medium leading-[1.55] text-ink-soft">{homeCampaign.body}</p>
          <div className="flex w-full gap-2.5">
            {homeCampaign.actions.map((a) => (
              <button
                key={a.label}
                onClick={() => {
                  close();
                  if ("href" in a && a.href) router.push(a.href);
                }}
                className={`tap flex-1 rounded-2xl px-4 py-3 text-[14px] font-extrabold ${
                  a.style === "primary" ? "bg-brand-500 text-white" : "bg-brand-50 text-brand"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <button onClick={close} aria-label="إغلاق" className="tap absolute end-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink/[0.08] text-ink">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
