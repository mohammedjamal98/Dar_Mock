"use client";

import { useState } from "react";
import { useSession } from "@/lib/session";
import { notificationTriggers, triggerLabels, type NotificationTrigger } from "@/lib/data/account";
import SignInGate from "@/components/SignInGate";
import { AppScreen, Switch } from "@/components/account/kit";

/** NotificationPreferencesScreen — one switch per trigger, saved as it flips. */
export default function NotificationPreferencesScreen() {
  const { signedIn } = useSession();
  const [enabled, setEnabled] = useState<Record<NotificationTrigger, boolean>>(
    () => Object.fromEntries(notificationTriggers.map((t) => [t, true])) as Record<NotificationTrigger, boolean>
  );
  const [pending, setPending] = useState<Set<NotificationTrigger>>(new Set());

  const toggle = (t: NotificationTrigger, v: boolean) => {
    if (pending.has(t)) return;
    setPending((p) => new Set(p).add(t));
    setTimeout(() => {
      setEnabled((e) => ({ ...e, [t]: v }));
      setPending((p) => {
        const n = new Set(p);
        n.delete(t);
        return n;
      });
    }, 350);
  };

  return (
    <AppScreen title="إعدادات الإشعارات">
      {!signedIn ? (
        <SignInGate body="إشعارات الدروس والواجبات والطلبات تظهر هنا بعد تسجيل الدخول." />
      ) : (
        <div className="flex flex-col gap-2 px-3 pb-6 pt-3">
          {notificationTriggers.map((t) => (
            <div key={t} className="flex min-h-[48px] items-center rounded-xl2 bg-surface px-4 py-1 shadow-card">
              <p className="flex-1 text-[13.5px] font-bold leading-[1.4] text-ink">{triggerLabels[t]}</p>
              <span className="ms-2">
                <Switch checked={enabled[t]} disabled={pending.has(t)} onChange={(v) => toggle(t, v)} />
              </span>
            </div>
          ))}
        </div>
      )}
    </AppScreen>
  );
}
