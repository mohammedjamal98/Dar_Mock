"use client";

import { usePathname } from "next/navigation";
import { CartProvider } from "@/lib/cart";
import { EntitlementProvider } from "@/lib/entitlement";
import { SessionProvider } from "@/lib/session";
import { ThemeProvider } from "@/lib/theme";
import { WishlistProvider } from "@/lib/wishlist";
import BottomNav from "./BottomNav";
import FlashToastHost from "./FlashToastHost";

const TAB_ROUTES = ["/", "/store", "/learn", "/profile"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isTab = TAB_ROUTES.includes(pathname);

  return (
    <ThemeProvider>
      <SessionProvider>
        <EntitlementProvider>
          <CartProvider>
            <WishlistProvider>
            {isTab ? (
              // Tab screens: the shell owns the scroller + bottom nav.
              <div className="viewport">
                <div className="scroll-area">{children}</div>
                <BottomNav />
                <FlashToastHost key={pathname} />
              </div>
            ) : (
              // Pushed screens own their own header/scroll/footer.
              <div className="viewport">
                {children}
                <FlashToastHost key={pathname} />
              </div>
            )}
            </WishlistProvider>
          </CartProvider>
        </EntitlementProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
