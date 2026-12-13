"use client";

// Slice-E building blocks: thin ports of the Flutter kit pieces these screens
// use (AppBadge / AppChip with an icon, SignInGate → /login, the AlertDialog,
// showAppToast, the pinned footer). Shared ui.tsx is left untouched.

import { useCallback, useEffect, useRef, useState } from "react";
import { LogIn, UserPlus, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import { Button } from "@/components/ui";

type Tone = "brand" | "green" | "amber" | "gray";
const tones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand",
  green: "bg-success-50 text-success",
  amber: "bg-gold-50 text-gold",
  gray: "bg-surface-sunken text-ink-soft",
};

/** AppBadge — `px-2.5 py-1 rounded-full text-[11px] font-bold`, 12px icon. */
export function StudyBadge({ tone = "brand", icon: I, children }: { tone?: Tone; icon?: LucideIcon; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold leading-tight ${tones[tone]}`}>
      {I && <I className="h-3 w-3 shrink-0" />}
      {children}
    </span>
  );
}

/** AppChip — `px-3 py-1.5 rounded-full text-[12.5px] font-bold`, 13px icon. */
export function StudyChip({
  active = false,
  icon: I,
  onClick,
  children,
}: {
  active?: boolean;
  icon?: LucideIcon;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`tap inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-bold leading-tight ${
        active ? "bg-brand-500 text-white" : "bg-surface-muted text-ink-soft"
      }`}
    >
      {I && <I className="h-[13px] w-[13px]" />}
      {children}
    </button>
  );
}

/** A horizontally scrolling chip row, 16px side padding (`_chipRow`). */
export function ChipRow({ children }: { children: React.ReactNode }) {
  return <div className="flex h-[34px] items-center gap-2 overflow-x-auto px-4 no-scrollbar">{children}</div>;
}

/** SignInGate — same as the shared one, but it opens /login like Flutter's. */
export function StudySignInGate({ title = "سجّل دخولك للمتابعة", body }: { title?: string; body: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand">
        <UserPlus className="h-[30px] w-[30px]" strokeWidth={1.9} />
      </div>
      <p className="text-[16px] font-extrabold text-ink">{title}</p>
      <p className="mt-1.5 text-[13px] font-medium leading-[1.65] text-ink-soft">{body}</p>
      <div className="mt-5 w-full max-w-[240px]">
        <Button href="/login" variant="primary" full>
          <LogIn className="h-[18px] w-[18px]" /> تسجيل الدخول
        </Button>
      </div>
    </div>
  );
}

/** AppScreen — header, a scrolling body on surface-muted, an optional pinned footer. */
export function StudyScreen({
  title,
  subtitle,
  right,
  footer,
  children,
  scroll = true,
  overlay,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** false when the body manages its own scroller (pinned filters above a list). */
  scroll?: boolean;
  /** Sheets, dialogs and toasts — positioned over the whole screen. */
  overlay?: React.ReactNode;
}) {
  return (
    <div className="relative flex h-full flex-col bg-surface-muted">
      <Header title={title} subtitle={subtitle} right={right} />
      {scroll ? <div className="scroll-area flex flex-1 flex-col">{children}</div> : <div className="flex min-h-0 flex-1 flex-col">{children}</div>}
      {footer && <div className="border-t border-line/5 bg-surface p-3">{footer}</div>}
      {overlay}
    </div>
  );
}

/** showAppToast — a short pill at the bottom of the screen. */
export function useToast() {
  const [toast, setToast] = useState<{ msg: string; error: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const show = useCallback((msg: string, error = false) => {
    setToast({ msg, error });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const node = toast ? (
    <div className="fade-in pointer-events-none absolute inset-x-0 bottom-20 z-50 flex justify-center px-6">
      <span className={`rounded-full px-4 py-2 text-center text-[12.5px] font-bold text-white shadow-card ${toast.error ? "bg-brand-500" : "bg-surface-raised"}`}>
        {toast.msg}
      </span>
    </div>
  ) : null;
  return { show, node };
}

/** The AlertDialog: title, body, ghost "إلغاء" + a primary confirm. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
      <button aria-label="إغلاق" onClick={onCancel} className="fade-in absolute inset-0 bg-black/45" />
      <div className="pop-in relative w-full max-w-[320px] rounded-[20px] bg-surface p-4 shadow-card">
        <p className="text-[15px] font-extrabold text-ink">{title}</p>
        <p className="mt-2 text-[13px] font-medium leading-[1.6] text-ink-soft">{body}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            إلغاء
          </Button>
          <Button onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

/** A bottom-sheet frame (shadcn openSheet): rounded-t-[28px], grab handle. */
export function Sheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label="إغلاق" onClick={onClose} className="fade-in absolute inset-0 bg-black/50" />
      <div className="sheet-in relative max-h-[88%] overflow-y-auto rounded-t-[28px] bg-surface px-4 pb-4 pt-2 no-scrollbar">
        <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-line/10" />
        {children}
      </div>
    </div>
  );
}

/** Loading bones while a "request" is in flight. */
export function SkeletonList({ count = 4, height = 88 }: { count?: number; height?: number }) {
  return (
    <div className="space-y-2.5 p-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-[20px] bg-surface-sunken" style={{ height }} />
      ))}
    </div>
  );
}

/** A search field in the shadcn TextField shape — rounded-2xl, leading icon, clear. */
export function SearchField({
  value,
  onChange,
  placeholder,
  icon: I,
  clearIcon: X,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  icon: LucideIcon;
  clearIcon: LucideIcon;
}) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-line/10 bg-surface px-3 py-2.5">
      <I className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
      />
      {value && (
        <button onClick={() => onChange("")} className="tap text-ink-faint" aria-label="مسح">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
