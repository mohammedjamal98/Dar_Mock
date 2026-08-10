"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, GraduationCap, User, ScanLine } from "lucide-react";

/**
 * Four tabs around a raised scan button. The cart left the bar when the scanner
 * took the centre slot — it lives in the top bar of every screen that sells
 * something (see `CartButton`), badge included.
 */
const items = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/store", label: "المتجر", icon: ShoppingBag },
  { href: "/learn", label: "تعلّم", icon: GraduationCap },
  { href: "/profile", label: "حسابي", icon: User },
];

function Tab({ href, label, icon: IconCmp, active }: (typeof items)[number] & { active: boolean }) {
  return (
    <li className="flex-1">
      <Link href={href} className="tap flex flex-col items-center gap-1 py-1">
        <IconCmp
          className={active ? "h-[22px] w-[22px] text-brand" : "h-[22px] w-[22px] text-ink-faint"}
          strokeWidth={active ? 2.6 : 2}
        />
        <span className={active ? "text-[10.5px] font-bold text-brand" : "text-[10.5px] font-semibold text-ink-faint"}>
          {label}
        </span>
      </Link>
    </li>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const scanning = pathname.startsWith("/scan");

  return (
    <nav className="relative shrink-0 border-t border-line/5 bg-surface/95 pb-3 pt-2 shadow-nav backdrop-blur">
      {/* Raised scan button — sits above the bar, centred on the seam. */}
      <Link
        href="/scan"
        aria-label="امسح رمز النسخة الأصلية"
        className="tap absolute -top-6 left-1/2 z-10 flex h-[58px] w-[58px] -translate-x-1/2 flex-col items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-card ring-4 ring-surface"
      >
        <ScanLine className="h-7 w-7" strokeWidth={2.2} />
      </Link>

      <ul className="flex items-stretch justify-around px-1">
        {items.slice(0, 2).map((it) => (
          <Tab key={it.href} {...it} active={pathname === it.href} />
        ))}

        {/* Spacer under the raised button, carrying its label. */}
        <li className="w-[74px] shrink-0 self-end pb-1 text-center">
          <span className={scanning ? "text-[10.5px] font-bold text-brand" : "text-[10.5px] font-semibold text-ink-faint"}>
            مسح الرمز
          </span>
        </li>

        {items.slice(2).map((it) => (
          <Tab key={it.href} {...it} active={pathname === it.href} />
        ))}
      </ul>
    </nav>
  );
}
