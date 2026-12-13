"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CmsHeading, CmsLink } from "./config";

/** `Tappable` + `LinkConfigNavigator`: a link when the target resolves, plain content when it does not. */
export function CmsTap({
  href,
  className = "",
  children,
  style,
}: {
  href: CmsLink;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  if (!href) return <div className={className} style={style}>{children}</div>;
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={`tap block ${className}`} style={style}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={`tap block ${className}`} style={style}>
      {children}
    </Link>
  );
}

/**
 * `CmsHeadingBlock` — the shared title / subtitle / "view all" row the
 * learning + engagement widgets put above their content. Renders nothing when
 * there is nothing to say.
 */
export function CmsHeadingBlock({ heading, onViewAllHref }: { heading: CmsHeading; onViewAllHref?: CmsLink }) {
  const title = heading.showTitle ? heading.title?.trim() ?? "" : "";
  const subtitle = heading.subtitle?.trim() ?? "";
  const showViewAll = heading.showViewAll && !!onViewAllHref;
  if (!title && !subtitle && !showViewAll) return null;
  const size = heading.headingSize === "sm" ? "text-[16px]" : heading.headingSize === "lg" ? "text-[24px]" : "text-[18px]";

  return (
    <div className="flex items-start px-4 pb-3 pt-1">
      <div className="min-w-0 flex-1">
        {title && <p className={`truncate font-bold text-ink ${size}`}>{title}</p>}
        {subtitle && <p className="mt-0.5 truncate text-[12px] font-medium text-ink-soft">{subtitle}</p>}
      </div>
      {showViewAll && (
        <Link href={onViewAllHref!} className="tap ms-2 py-1 text-[14px] font-medium text-brand">
          {heading.viewAllText?.trim() || "عرض الكل"}
        </Link>
      )}
    </div>
  );
}

/** Title + optional "view all" used by the legacy catalog rails (bold 18, `pb` varies per widget). */
export function RailHeader({
  title,
  viewAllLabel = "عرض الكل",
  href,
  className = "px-4 pb-3 pt-1",
}: {
  title?: string;
  viewAllLabel?: string;
  href?: CmsLink;
  className?: string;
}) {
  if (!title && !href) return null;
  return (
    <div className={`flex items-center ${className}`}>
      <p className="min-w-0 flex-1 truncate text-[18px] font-bold text-ink">{title}</p>
      {href && (
        <Link href={href} className="tap text-[14px] font-medium text-brand">
          {viewAllLabel}
        </Link>
      )}
    </div>
  );
}

// ── `showAppToast` ───────────────────────────────────────────────────────────

const ToastContext = createContext<(message: string) => void>(() => {});

export function CmsToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 2200);
    return () => clearTimeout(t);
  }, [message, key]);

  const show = useCallback((m: string) => {
    setMessage(m);
    setKey((k) => k + 1);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {message && (
        <div key={key} className="pointer-events-none absolute inset-x-0 bottom-28 z-50 flex justify-center px-6">
          <div className="pop-in rounded-full bg-surface-raised px-4 py-2.5 text-[13px] font-bold text-white shadow-card">
            {message}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useCmsToast = () => useContext(ToastContext);
