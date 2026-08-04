import Link from "next/link";
import { Star } from "lucide-react";

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-line/10 ${className}`}>
      <div
        className="h-full rounded-full bg-brand-500 transition-all"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Avatar({
  initial,
  src,
  alt,
  className = "",
}: {
  initial: string;
  /** Portrait to show instead of the initial. */
  src?: string;
  alt?: string;
  className?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={alt ?? initial}
        className={`shrink-0 rounded-full bg-surface-sunken object-cover object-top ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-extrabold text-white ${className}`}
    >
      {initial}
    </div>
  );
}

export function Chip({
  children,
  active = false,
  as = "span",
  href,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  as?: "span" | "button" | "link";
  href?: string;
  onClick?: () => void;
}) {
  const cls = `inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-bold ${
    active ? "bg-brand-500 text-white" : "bg-surface-muted text-ink-soft"
  }`;
  if (as === "link" && href) return <Link href={href} className={`tap ${cls}`}>{children}</Link>;
  if (as === "button") return <button onClick={onClick} className={`tap ${cls}`}>{children}</button>;
  return <span className={cls}>{children}</span>;
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-gold">
      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
      {value.toFixed(1)}
    </span>
  );
}

export function SectionHeader({ title, actionLabel, href }: { title: string; actionLabel?: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[16px] font-extrabold text-ink">{title}</h2>
      {actionLabel && href && (
        <Link href={href} className="text-[12.5px] font-bold text-brand tap">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function Button({
  children,
  href,
  onClick,
  variant = "primary",
  full = false,
  disabled = false,
  type = "button",
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "soft" | "dark";
  full?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const base =
    "tap inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[14.5px] font-extrabold transition disabled:opacity-50";
  const variants: Record<string, string> = {
    primary: "bg-brand-500 text-white shadow-card",
    dark: "bg-surface-raised text-white",
    soft: "bg-brand-50 text-brand",
    ghost: "bg-surface-muted text-ink",
  };
  const cls = `${base} ${variants[variant]} ${full ? "w-full" : ""}`;
  if (href && !disabled) return <Link href={href} className={cls}>{children}</Link>;
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

/** Four tones only: the brand, plus success / gold / neutral for status. */
export function Badge({ children, tone = "brand" }: { children: React.ReactNode; tone?: "brand" | "green" | "amber" | "gray" }) {
  const tones: Record<string, string> = {
    brand: "bg-brand-50 text-brand",
    green: "bg-success-50 text-success",
    amber: "bg-gold-50 text-gold",
    gray: "bg-surface-sunken text-ink-soft",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function EmptyState({ icon, title, body }: { icon: React.ReactNode; title: string; body?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
        {icon}
      </div>
      <p className="text-[15px] font-extrabold text-ink">{title}</p>
      {body && <p className="mt-1 text-[13px] font-medium text-ink-soft">{body}</p>}
    </div>
  );
}
