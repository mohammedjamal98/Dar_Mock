"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

/** Pushed-screen top app bar with an RTL back button (points right). */
export default function Header({
  title,
  subtitle,
  right,
  onBack,
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line/5 bg-surface/95 px-3 py-3 backdrop-blur">
      <button
        aria-label="رجوع"
        onClick={() => (onBack ? onBack() : router.back())}
        className="tap flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-muted"
      >
        <ChevronRight className="h-6 w-6" strokeWidth={2.4} />
      </button>
      <div className="min-w-0 flex-1">
        {title && <h1 className="truncate text-[16px] font-extrabold text-ink">{title}</h1>}
        {subtitle && <p className="truncate text-[12px] font-medium text-ink-soft">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}
