"use client";

import { useState } from "react";
import { Check, Clock, LogOut, Monitor, Smartphone } from "lucide-react";
import { useSession } from "@/lib/session";
import { seedDevices, relativeTimeLabel, type DeviceSession } from "@/lib/data/account";
import SignInGate from "@/components/SignInGate";
import { AppButton, AppScreen, useToast } from "@/components/account/kit";

/** MyDevicesScreen — signed-in sessions, current first, with "end session" on the others. */
export default function MyDevicesScreen() {
  const { signedIn, isNew } = useSession();
  const { show, node } = useToast();
  const [devices, setDevices] = useState<DeviceSession[]>(seedDevices);
  const [ending, setEnding] = useState<string | null>(null);

  // A first-login account has only this device.
  const list = isNew ? devices.filter((d) => d.isCurrent) : devices;
  const sorted = [...list].sort((a, b) =>
    a.isCurrent !== b.isCurrent ? (a.isCurrent ? -1 : 1) : a.lastSeenMinutesAgo - b.lastSeenMinutesAgo
  );

  const end = (id: string) => {
    if (ending) return;
    setEnding(id);
    setTimeout(() => {
      setEnding(null);
      setDevices((d) => d.filter((x) => x.id !== id));
      show("تم إنهاء الجلسة على ذلك الجهاز");
    }, 700);
  };

  return (
    <AppScreen title="أجهزتي" subtitle="الأجهزة المسجَّل دخولها إلى حسابك">
      {!signedIn ? (
        <SignInGate
          title="سجّل الدخول لعرض أجهزتك"
          body="بعد تسجيل الدخول ستتمكن من رؤية الأجهزة المتصلة بحسابك وإنهاء أي جلسة لا تعرفها."
        />
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-16 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
            <Smartphone className="h-7 w-7" />
          </div>
          <p className="text-[15px] font-extrabold text-ink">لا توجد أجهزة</p>
          <p className="mt-1 text-[13px] font-medium text-ink-soft">لا توجد جلسات نشطة على حسابك حالياً.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-4 pb-8 pt-4">
          {sorted.map((s) => {
            const mobile = s.deviceClass === "mobile";
            const subtitle = [
              mobile ? "التطبيق" : "المتصفح",
              s.platform?.trim() || null,
              s.appVersion?.trim() ? `v${s.appVersion.trim()}` : null,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <div key={s.id} className="rounded-xl2 bg-surface p-3.5 shadow-card">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      s.isCurrent ? "bg-brand-50 text-brand" : "bg-surface-muted text-ink-soft"
                    }`}
                  >
                    {mobile ? <Smartphone className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-extrabold text-ink">{s.deviceLabel?.trim() || "جهاز غير معروف"}</p>
                    <p className="mt-1 truncate text-[12px] font-medium text-ink-soft">{subtitle}</p>
                  </div>
                  {s.isCurrent && (
                    <span className="ms-2 inline-flex shrink-0 items-center gap-1 rounded-full bg-success-50 px-2.5 py-1 text-[11px] font-bold text-success">
                      <Check className="h-3 w-3" /> هذا الجهاز
                    </span>
                  )}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-ink-soft">
                  <Clock className="h-[13px] w-[13px]" />
                  آخر ظهور {relativeTimeLabel(s.lastSeenMinutesAgo)}
                </p>
                {!s.isCurrent && (
                  <div className="mt-3">
                    <AppButton variant="ghost" icon={LogOut} loading={ending === s.id} onClick={() => end(s.id)}>
                      إنهاء الجلسة
                    </AppButton>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {node}
    </AppScreen>
  );
}
