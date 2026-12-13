"use client";

/**
 * Slice F building blocks — ports of the Flutter widgets the account, auth,
 * notification and chat screens share (OnboardingHero, AuthTextField,
 * AuthPhoneField, AppPickerField, otpWidget, showAppToast, _MenuRow, the stage
 * picker sheet, pickFromList, the bell). Sizes are the Flutter values 1:1.
 */

import { Children, Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Phone,
  SearchX,
  Lock,
  Eye,
  EyeOff,
  X,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import Header from "@/components/Header";
import { useSession } from "@/lib/session";
import { stageOptions, PHONE_PREFIX } from "@/lib/data/account";

// ── Screen chrome ────────────────────────────────────────────────────────────

/** `AppScreen` — header, scrolling body on surface-muted, optional pinned footer. */
export function AppScreen({
  title,
  subtitle,
  right,
  onBack,
  footer,
  children,
  scroll = true,
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** false when the body manages its own scroller (chat). */
  scroll?: boolean;
}) {
  return (
    <div className="relative flex h-full flex-col bg-surface-muted">
      <Header title={title} subtitle={subtitle} right={right} onBack={onBack} />
      {scroll ? <div className="scroll-area flex flex-col">{children}</div> : children}
      {footer}
    </div>
  );
}

/** `OnboardingHero` — the gradient header shared by every auth step. */
export function OnboardingHero({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle: string;
  onBack?: () => void;
}) {
  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-b from-brand-500 to-brand-700 px-6 pb-9 pt-2 text-white">
      <div className="relative">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-6 -left-[30px] h-32 w-32 rounded-full bg-white/10" />
        <div className="relative flex flex-col items-center">
          {onBack && (
            <div className="flex w-full justify-start">
              <button
                aria-label="رجوع"
                onClick={onBack}
                className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/15"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
          <div className={onBack ? "h-2" : "h-1"} />
          <div className="h-20 w-20 overflow-hidden rounded-3xl bg-white/15 p-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/logo.png" alt="" className="h-full w-full object-contain" />
          </div>
          <h1 className="mt-4 text-[24px] font-extrabold">{title}</h1>
          <p className="mt-1.5 text-center text-[13px] font-medium text-white/85">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-[12.5px] font-bold text-ink-soft">{children}</p>;
}

const fieldShell =
  "flex items-center rounded-2xl border-2 border-surface-sunken bg-surface-muted transition-colors focus-within:border-brand";

/** `AuthTextField` — the pill both auth fields sit in. */
export function AuthTextField({
  icon: Icon,
  placeholder,
  value,
  onChange,
  type = "text",
  trailing,
  onSubmit,
  inputMode,
  ltr = false,
}: {
  icon?: LucideIcon;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "password" | "email";
  trailing?: React.ReactNode;
  onSubmit?: () => void;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  ltr?: boolean;
}) {
  return (
    <div className={`${fieldShell} ps-3.5 ${trailing ? "pe-1.5" : "pe-3.5"}`}>
      {Icon && <Icon className="me-2 h-[18px] w-[18px] shrink-0 text-ink-faint" />}
      <input
        type={type}
        value={value}
        inputMode={inputMode}
        dir={ltr ? "ltr" : undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent py-3.5 text-[15px] font-semibold text-ink outline-none placeholder:text-[14px] placeholder:font-medium placeholder:text-ink-faint"
      />
      {trailing}
    </div>
  );
}

/** The eye toggle `AuthTextField` carries for passwords. */
export function PasswordField({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
}) {
  const [obscure, setObscure] = useState(true);
  return (
    <AuthTextField
      icon={Lock}
      placeholder="••••••••"
      type={obscure ? "password" : "text"}
      value={value}
      onChange={onChange}
      onSubmit={onSubmit}
      ltr
      trailing={
        <button type="button" onClick={() => setObscure((o) => !o)} className="tap p-2 text-ink-faint">
          {obscure ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px]" />}
        </button>
      }
    />
  );
}


/** `AuthPhoneField` — fixed +964, a divider, then the subscriber number. Forced LTR. */
export function AuthPhoneField({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
}) {
  return (
    <div dir="ltr" className={`${fieldShell} px-3.5`}>
      <Phone className="me-2 h-[18px] w-[18px] shrink-0 text-ink-faint" />
      <span className="text-[15px] font-bold text-ink">{PHONE_PREFIX}</span>
      <span className="mx-2.5 h-6 w-px bg-surface-sunken" />
      <input
        type="tel"
        inputMode="tel"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d\s]/g, ""))}
        onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
        placeholder="7XX XXX XXXX"
        className="min-w-0 flex-1 bg-transparent py-3.5 text-[15px] font-semibold text-ink outline-none placeholder:text-[14px] placeholder:font-medium placeholder:text-ink-faint"
      />
    </div>
  );
}

/** `AppPickerField` — looks like a field, opens a picker. */
export function PickerField({
  icon: Icon,
  value,
  placeholder,
  onClick,
  enabled = true,
}: {
  icon?: LucideIcon;
  value: string | null;
  placeholder: string;
  onClick: () => void;
  enabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      className={`tap flex w-full items-center rounded-2xl border-2 border-surface-sunken bg-surface-muted px-3.5 py-3.5 text-start ${
        enabled ? "" : "opacity-50"
      }`}
    >
      {Icon && <Icon className="me-2 h-[18px] w-[18px] shrink-0 text-ink-faint" />}
      <span
        className={`min-w-0 flex-1 truncate ${
          value ? "text-[15px] font-semibold text-ink" : "text-[14px] font-medium text-ink-faint"
        }`}
      >
        {value || placeholder}
      </span>
      <ChevronDown className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
    </button>
  );
}

/** `otpWidget` — six cells, 3 + separator + 3, centred and LTR. */
export function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const cell = (i: number) => {
    const active = focused && (value.length === i || (value.length === 6 && i === 5));
    return (
      <span
        key={i}
        className={`flex h-[50px] w-[45px] items-center justify-center border-line/15 text-[18px] font-semibold text-ink ${
          i % 3 === 0 ? "" : "border-s"
        } ${active ? "relative z-10 ring-2 ring-brand" : ""}`}
      >
        {value[i] ?? ""}
      </span>
    );
  };
  return (
    <div className="flex justify-center">
      <div dir="ltr" className="relative flex items-center gap-2" onClick={() => ref.current?.focus()}>
        <div className="flex overflow-hidden rounded-lg border border-line/15 bg-surface">{[0, 1, 2].map(cell)}</div>
        <span className="h-0.5 w-3 rounded-full bg-ink-faint" />
        <div className="flex overflow-hidden rounded-lg border border-line/15 bg-surface">{[3, 4, 5].map(cell)}</div>
        <input
          ref={ref}
          value={value}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
          aria-label="رمز التحقق"
        />
      </div>
    </div>
  );
}

/** A resend countdown, as the OTP steps keep it. */
export function useCooldown(initial: number) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, setLeft] as const;
}

export function ResendLine({ cooldown, onResend }: { cooldown: number; onResend: () => void }) {
  return cooldown > 0 ? (
    <p className="text-center text-[13px] font-medium text-ink-soft">إعادة الإرسال خلال {cooldown}</p>
  ) : (
    <button onClick={onResend} className="tap mx-auto block text-[13px] font-semibold text-brand">
      إعادة إرسال الرمز
    </button>
  );
}

// ── Toast (showAppToast) ─────────────────────────────────────────────────────

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; error: boolean; key: number } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);
  const show = useCallback((msg: string, error = false) => setToast({ msg, error, key: Date.now() }), []);
  const node = toast ? (
    <div key={toast.key} className="pointer-events-none absolute inset-x-4 bottom-6 z-[60] flex justify-center">
      <div className="pop-in flex items-start gap-2 rounded-xl border border-line/10 bg-surface px-4 py-3 shadow-card">
        {toast.error ? (
          <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-500" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" />
        )}
        <p className="text-[13px] font-medium text-ink">{toast.msg}</p>
      </div>
    </div>
  ) : null;
  return { show, node };
}

/**
 * A toast that survives navigation — `showAppToast` is an overlay above the
 * navigator, so a toast fired just before a route change still shows on the
 * next screen. Pages read it once on mount.
 */
const FLASH_KEY = "daralaraji-mock-flash";
export function flash(msg: string, error = false) {
  try {
    window.sessionStorage.setItem(FLASH_KEY, JSON.stringify({ msg, error }));
  } catch {
    /* ignore */
  }
}
export function useFlash(show: (msg: string, error?: boolean) => void) {
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(FLASH_KEY);
      if (!raw) return;
      window.sessionStorage.removeItem(FLASH_KEY);
      const { msg, error } = JSON.parse(raw);
      show(msg, error);
    } catch {
      /* ignore */
    }
  }, [show]);
}

// ── Controls ─────────────────────────────────────────────────────────────────

export function Spinner({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

/** shadcn `Switch` (preferences) and the edit-profile 46×26 toggle. */
export function Switch({
  checked,
  onChange,
  disabled = false,
  large = false,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  large?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`flex shrink-0 items-center rounded-full transition-colors ${
        large ? "h-[26px] w-[46px] p-[3px]" : "h-5 w-9 p-0.5"
      } ${checked ? "justify-end bg-brand-500" : "justify-start bg-line/10"} ${disabled ? "opacity-50" : ""}`}
    >
      <span className={`rounded-full bg-surface shadow-card ${large ? "h-5 w-5" : "h-4 w-4"}`} />
    </button>
  );
}

/** The small red count pill (`CountBadge`). */
export function CountBadge({ count, ring = false }: { count: number; ring?: boolean }) {
  return (
    <span
      className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold leading-none text-white ${
        ring ? "ring-2 ring-surface" : ""
      }`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

/** `NotificationBellButton` — 40px surface circle, unread badge, opens the inbox. */
export function NotificationBell({ size = 40 }: { size?: number }) {
  const { signedIn, unreadCount } = useSession();
  const unread = signedIn ? unreadCount : 0;
  return (
    <Link
      href="/notifications"
      aria-label="الإشعارات"
      className="tap relative flex items-center justify-center"
      style={{ width: size + 6, height: size + 6 }}
    >
      <span
        className="flex items-center justify-center rounded-full bg-surface text-ink shadow-card"
        style={{ width: size, height: size }}
      >
        <Bell className="h-[19px] w-[19px]" />
      </span>
      {unread > 0 && (
        <span className="absolute right-0 top-0">
          <CountBadge count={unread} ring />
        </span>
      )}
    </Link>
  );
}

// ── Menu (profile) ───────────────────────────────────────────────────────────

export function MenuCard({ children }: { children: React.ReactNode }) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      {rows.map((row, i) => (
        <Fragment key={i}>
          {row}
          {i !== rows.length - 1 && <div className="mx-4 h-px bg-line/5" />}
        </Fragment>
      ))}
    </div>
  );
}

export function MenuRow({
  icon: Icon,
  label,
  trailingText,
  trailing,
  href,
  onClick,
  danger = false,
}: {
  icon: LucideIcon;
  label: string;
  trailingText?: string | null;
  trailing?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  const body = (
    <>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          danger ? "bg-brand-50 text-brand" : "bg-surface-muted text-ink-soft"
        }`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className={`flex-1 text-[14px] font-bold ${danger ? "text-brand" : "text-ink"}`}>{label}</span>
      {trailing && <span className="me-2">{trailing}</span>}
      {trailingText && (
        <span className="me-1 max-w-[45%] truncate text-end text-[12.5px] font-semibold text-brand">{trailingText}</span>
      )}
      {!danger && <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ink-faint" />}
    </>
  );
  const cls = "tap flex w-full items-center gap-3 px-4 py-3.5 text-start";
  if (href) {
    return (
      <Link href={href} className={cls}>
        {body}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={!onClick} className={cls}>
      {body}
    </button>
  );
}

// ── Sheets & pickers ─────────────────────────────────────────────────────────

/** Bottom sheet chrome — 28px top corners, drag handle, inside the phone frame. */
export function BottomSheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button aria-label="إغلاق" onClick={onClose} className="fade-in absolute inset-0 bg-black/50" />
      <div className="sheet-in relative flex max-h-[85%] flex-col rounded-t-[28px] bg-surface px-4 pb-4 pt-2">
        <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line/10" />
        {children}
      </div>
    </div>
  );
}

/** `StagePickerSheet` — the radio list of educational stages. */
export function StagePickerSheet({
  selectedId,
  onPick,
  onClose,
}: {
  selectedId: string | null;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet onClose={onClose}>
      <div className="mt-3.5 flex items-center">
        <h2 className="flex-1 text-[16px] font-extrabold text-ink">اختر مرحلتك الدراسية</h2>
        <button onClick={onClose} className="tap flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-ink-soft">
          <X className="h-[15px] w-[15px]" />
        </button>
      </div>
      <p className="mt-1 text-[12px] font-medium leading-normal text-ink-soft">نعرض لك الكورسات والملازم المناسبة لمرحلتك.</p>
      <div className="no-scrollbar mt-3 flex flex-col gap-1.5 overflow-y-auto pb-2">
        {stageOptions.length === 0 ? (
          <div className="flex flex-col items-center px-8 py-16 text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
              <GraduationCap className="h-7 w-7" />
            </div>
            <p className="text-[15px] font-extrabold text-ink">ما توجد مراحل متاحة حالياً</p>
          </div>
        ) : (
          stageOptions.map((s) => {
            const selected = s.id === selectedId;
            return (
              <button
                key={s.id}
                onClick={() => onPick(s.id)}
                className={`tap flex items-center gap-3 rounded-2xl px-3 py-3 text-start ${selected ? "bg-brand-50" : "bg-surface-muted"}`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    selected ? "border-brand-500 bg-brand-500 text-white" : "border-line/20"
                  }`}
                >
                  {selected && <Check className="h-[11px] w-[11px]" strokeWidth={3} />}
                </span>
                <span className={`flex-1 text-[13.5px] font-extrabold ${selected ? "text-brand" : "text-ink"}`}>{s.name}</span>
              </button>
            );
          })
        )}
      </div>
    </BottomSheet>
  );
}

/** `pickFromList` — a pushed single-choice list, drawn as a full-screen layer. */
export function ListPicker<T>({
  title,
  items,
  label,
  selected,
  onPick,
  onClose,
}: {
  title: string;
  items: T[];
  label: (item: T) => string;
  selected: T | null;
  onPick: (item: T) => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-surface-muted">
      <Header title={title} onBack={onClose} />
      <div className="scroll-area">
        {items.length === 0 ? (
          <div className="flex flex-col items-center px-8 py-16 text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
              <SearchX className="h-7 w-7" />
            </div>
            <p className="text-[15px] font-extrabold text-ink">لا توجد خيارات</p>
            <p className="mt-1 text-[13px] font-medium text-ink-soft">تعذّر تحميل القائمة. حاول مرة ثانية.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 px-4 pb-6 pt-4">
            {items.map((item, i) => {
              const isSelected = selected !== null && label(item) === label(selected);
              return (
                <button
                  key={i}
                  onClick={() => onPick(item)}
                  className="tap flex items-center rounded-xl2 bg-surface px-4 py-3.5 text-start shadow-card"
                >
                  <span className={`flex-1 text-[14px] ${isSelected ? "font-extrabold text-brand" : "font-semibold text-ink"}`}>
                    {label(item)}
                  </span>
                  {isSelected && <Check className="h-[18px] w-[18px] text-brand" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/** shadcn `AlertDialog` with the app's two buttons. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel = "نعم",
  cancelLabel = "إلغاء",
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
      <button aria-label="إغلاق" onClick={onCancel} className="fade-in absolute inset-0 bg-black/50" />
      <div className="pop-in relative w-full rounded-xl border border-line/10 bg-surface p-5 shadow-card">
        <p className="text-[15px] font-extrabold text-ink">{title}</p>
        <p className="mt-2 text-[13px] font-medium leading-[1.6] text-ink-soft">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="tap rounded-2xl bg-surface-muted px-5 py-3.5 text-[14.5px] font-extrabold text-ink">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} className="tap rounded-2xl bg-brand-500 px-5 py-3.5 text-[14.5px] font-extrabold text-white shadow-card">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** `AppButton` with the loading slot the Flutter one has (ui.tsx's Button has none). */
export function AppButton({
  children,
  icon: Icon,
  onClick,
  href,
  variant = "primary",
  full = true,
  loading = false,
  disabled = false,
}: {
  children: React.ReactNode;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "dark" | "soft" | "ghost";
  full?: boolean;
  loading?: boolean;
  disabled?: boolean;
}) {
  const variants: Record<string, string> = {
    primary: "bg-brand-500 text-white shadow-card",
    dark: "bg-surface-raised text-white",
    soft: "bg-brand-50 text-brand",
    ghost: "bg-surface-muted text-ink",
  };
  const off = disabled || loading;
  const cls = `tap inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[14.5px] font-extrabold leading-tight ${
    variants[variant]
  } ${full ? "w-full" : ""} ${off ? "pointer-events-none opacity-50" : ""}`;
  const inner = (
    <>
      {loading ? <Spinner /> : Icon ? <Icon className="h-[18px] w-[18px]" /> : null}
      <span className="truncate">{children}</span>
    </>
  );
  if (href && !off) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={off} className={cls}>
      {inner}
    </button>
  );
}

/** Go "back to the first route" — what `popUntil((r) => r.isFirst)` does in the app. */
export function useFinishAuth() {
  const router = useRouter();
  return useCallback(() => router.push("/"), [router]);
}


/** Reads one query param after mount — avoids a Suspense boundary for `useSearchParams`. */
export function useQueryParam(name: string): string | null {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    setValue(new URLSearchParams(window.location.search).get(name));
  }, [name]);
  return value;
}
