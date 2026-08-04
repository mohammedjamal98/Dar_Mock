"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, GraduationCap, ShoppingCart, User } from "lucide-react";
import { useCart } from "@/lib/cart";

const items = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/store", label: "المتجر", icon: ShoppingBag },
  { href: "/learn", label: "تعلّم", icon: GraduationCap },
  { href: "/cart", label: "السلة", icon: ShoppingCart, badge: true },
  { href: "/profile", label: "حسابي", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();

  return (
    <nav className="shrink-0 border-t border-line/5 bg-surface/95 pb-3 pt-2 shadow-nav backdrop-blur">
      <ul className="flex items-stretch justify-around px-1">
        {items.map((it) => {
          const active = pathname === it.href;
          const IconCmp = it.icon;
          return (
            <li key={it.href} className="flex-1">
              <Link href={it.href} className="tap flex flex-col items-center gap-1 py-1">
                <span className="relative">
                  <IconCmp
                    className={active ? "h-[22px] w-[22px] text-brand" : "h-[22px] w-[22px] text-ink-faint"}
                    strokeWidth={active ? 2.6 : 2}
                  />
                  {it.badge && count > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-1 text-[9px] font-extrabold text-white">
                      {count}
                    </span>
                  )}
                </span>
                <span
                  className={
                    active ? "text-[10.5px] font-bold text-brand" : "text-[10.5px] font-semibold text-ink-faint"
                  }
                >
                  {it.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
