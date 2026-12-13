"use client";

import Link from "next/link";
import { Bell, Search, User as UserIcon } from "lucide-react";
import { useSession } from "@/lib/session";
import CartButton from "@/components/CartButton";
import WishlistButton from "@/components/WishlistButton";
import { Avatar } from "@/components/ui";

/**
 * `HomeTopBar` (main/presentation/widgets/home_top_bar.dart) — app chrome, not
 * CMS content: avatar + greeting, wishlist · cart · bell, over a search pill
 * that is a shortcut into the store tab. It sits above the scrolling document
 * (it does not scroll away).
 */
export default function HomeTopBar() {
  const { profile } = useSession();
  const signedIn = !!profile;

  return (
    <div className="sticky top-0 z-20 bg-surface-muted px-4 pb-2 pt-3">
      <div className="flex items-center">
        {/* The avatar is not a tap target in the app. */}
        {signedIn ? (
          <Avatar initial={profile.name.trim().charAt(0) || "؟"} className="h-11 w-11 text-[17px] ring-2 ring-surface" />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-surface bg-surface-sunken text-ink-faint">
            <UserIcon className="h-[22px] w-[22px]" />
          </span>
        )}
        <div className="ms-3 min-w-0 flex-1">
          <p className="text-[12px] font-medium leading-[1.3] text-ink-soft">{signedIn ? "مساء الخير 👋" : "أهلاً بك 👋"}</p>
          <p className="truncate text-[15px] font-extrabold leading-[1.3] text-ink">{signedIn && profile.name ? profile.name : "زائر"}</p>
        </div>
        <WishlistButton />
        <span className="w-1.5" />
        <CartButton />
        <span className="w-1.5" />
        <NotificationBellButton />
      </div>

      <Link href="/store" className="tap mt-3 flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 shadow-card">
        <Search className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
        <span className="truncate text-[13.5px] font-medium text-ink-faint">ابحث عن منتج، ملزمة أو كورس...</span>
      </Link>
    </div>
  );
}

/**
 * `NotificationBellButton` — a 40px bell in a 46px box; the badge rides the
 * bell's physical top-right in both directions. A guest sees the bell with no
 * badge; tapping it lands on the sign-in gate.
 */
function NotificationBellButton() {
  const { signedIn, unreadCount } = useSession();
  const unread = signedIn ? unreadCount : 0;
  return (
    <Link href="/notifications" aria-label="الإشعارات" className="tap relative flex h-[46px] w-[46px] items-center justify-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink shadow-card">
        <Bell className="h-[19px] w-[19px]" />
      </span>
      {unread > 0 && (
        <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-surface bg-brand-500 px-1 text-[10px] font-extrabold leading-none text-white">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
