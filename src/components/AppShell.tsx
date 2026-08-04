"use client";

import { usePathname } from "next/navigation";
import { CartProvider } from "@/lib/cart";
import { EntitlementProvider } from "@/lib/entitlement";
import { SessionProvider } from "@/lib/session";
import { ThemeProvider } from "@/lib/theme";
import BottomNav from "./BottomNav";

const TAB_ROUTES = ["/", "/store", "/learn", "/cart", "/profile"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isTab = TAB_ROUTES.includes(pathname);

  return (
    <ThemeProvider>
      <SessionProvider>
        <EntitlementProvider>
          <CartProvider>
            {isTab ? (
              // Tab screens: the shell owns the scroller + bottom nav.
              <div className="viewport">
                <div className="scroll-area">{children}</div>
                <BottomNav />
              </div>
            ) : (
              // Pushed screens own their own header/scroll/footer.
              <div className="viewport">{children}</div>
            )}
          </CartProvider>
        </EntitlementProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
