"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Heart, ShoppingCart, User } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSession } from "@/lib/session";
import { useWishlist } from "@/lib/wishlist";

function IconBadge({ href, label, count, children }: { href: string; label: string; count: number; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} className="tap relative p-1 text-ink">
      {children}
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-[5px] text-[9px] font-bold leading-none text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

/**
 * The app's `TopActions` — profile (or sign-in for a guest), wishlist and cart
 * as plain 24px glyphs with red count badges. Sits in the older grid headers
 * and on the stages screen.
 */
export function TopActions() {
  const { signedIn } = useSession();
  const { count: saved } = useWishlist();
  const { count } = useCart();
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Link href={signedIn ? "/profile" : "/login"} aria-label="حسابي" className="tap p-1 text-ink">
        <User className="h-6 w-6" strokeWidth={2} />
      </Link>
      <IconBadge href="/wishlist" label="المفضلة" count={saved}>
        <Heart className="h-6 w-6" strokeWidth={2} />
      </IconBadge>
      <IconBadge href="/cart" label="السلة" count={count}>
        <ShoppingCart className="h-6 w-6" strokeWidth={2} />
      </IconBadge>
    </div>
  );
}

function BackArrow() {
  const router = useRouter();
  return (
    <button aria-label="رجوع" onClick={() => router.back()} className="tap shrink-0 text-ink">
      <ArrowRight className="h-6 w-6" strokeWidth={2.2} />
    </button>
  );
}

/**
 * The header of the app's `EntityGridScreen` / `CategoryProductsScreen`: back
 * arrow, the brand accent bar, a 20px title and `TopActions`. No bar surface —
 * it sits on the page.
 */
export function GridHeader({ title, showBack = true }: { title: string; showBack?: boolean }) {
  return (
    <div className="flex shrink-0 items-center px-4 pb-3 pt-3.5">
      {showBack && (
        <>
          <BackArrow />
          <span className="w-2.5" />
        </>
      )}
      <span className="h-6 w-[5px] shrink-0 rounded bg-gradient-to-br from-brand-500 to-brand-700" />
      <h1 className="ms-2.5 min-w-0 flex-1 truncate text-[20px] font-bold text-ink">{title}</h1>
      <TopActions />
    </div>
  );
}

/** The app's `DetailTopBar` — back arrow and an 18px title (the wishlist screen). */
export function DetailTopBar({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-3 px-4 py-3">
      <BackArrow />
      <h1 className="min-w-0 flex-1 truncate text-[18px] font-bold text-ink">{title}</h1>
      {trailing}
    </div>
  );
}
