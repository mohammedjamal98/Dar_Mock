"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui";

/**
 * Slice C helpers — the Flutter app's `showAppToast`, its destructive-confirm
 * `AlertDialog`, the sticky footer bar every form/checkout screen uses, and the
 * skeleton the screens show while loading.
 */

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; error: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const show = useCallback((msg: string, error = false) => {
    setToast({ msg, error });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const node = toast ? (
    <div className="pointer-events-none absolute inset-x-4 top-16 z-50 flex justify-center">
      <div
        className={`pop-in flex items-start gap-2 rounded-2xl px-4 py-3 text-[13px] font-bold shadow-card ${
          toast.error ? "bg-brand-500 text-white" : "bg-surface-raised text-white"
        }`}
      >
        {toast.error ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" />}
        <span>{toast.msg}</span>
      </div>
    </div>
  ) : null;
  return { show, node };
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel = "إلغاء",
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
      <button aria-label="إغلاق" onClick={onCancel} className="fade-in absolute inset-0 bg-black/50" />
      <div className="pop-in relative w-full rounded-2xl bg-surface p-5 shadow-card">
        <p className="text-[15px] font-extrabold text-ink">{title}</p>
        <p className="mt-2 text-[13px] font-medium leading-[1.6] text-ink-soft">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** The pinned bottom bar: `fromLTRB(16, 10, 16, 12)` over a hairline. */
export function FooterBar({ children, tight = false }: { children: React.ReactNode; tight?: boolean }) {
  return (
    <div className={`shrink-0 border-t border-line/5 bg-surface ${tight ? "p-3" : "px-4 pb-3 pt-2.5"}`}>{children}</div>
  );
}

/** `SkeletonList` — shimmering rows while the fake fetch resolves. */
export function SkeletonList({ count = 3, itemHeight = 96 }: { count?: number; itemHeight?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-xl2 bg-surface-sunken" style={{ height: itemHeight }} />
      ))}
    </div>
  );
}

/** A short fake latency so loading states are visible in the demo. */
export function useFakeLoad(ms = 450) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return ready;
}
