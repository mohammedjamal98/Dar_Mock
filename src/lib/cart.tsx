"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, type OrderLine } from "./mock";
import { useSession } from "./session";

interface CartContextValue {
  lines: OrderLine[];
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { cart, mode } = useSession();
  const [lines, setLines] = useState<OrderLine[]>(cart);

  // Only the returning user has a pre-filled basket; switching the demo state
  // starts the basket over.
  useEffect(() => setLines(cart), [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = (productId: string, qty = 1) =>
    setLines((prev) => {
      const found = prev.find((l) => l.productId === productId);
      if (found) return prev.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { productId, qty }];
    });

  const setQty = (productId: string, qty: number) =>
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.productId !== productId)
        : prev.map((l) => (l.productId === productId ? { ...l, qty } : l))
    );

  const remove = (productId: string) => setLines((prev) => prev.filter((l) => l.productId !== productId));
  const clear = () => setLines([]);

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => {
    const p = getProduct(l.productId);
    return s + (p ? p.price * l.qty : 0);
  }, 0);

  const value = useMemo<CartContextValue>(
    () => ({ lines, add, setQty, remove, clear, count, subtotal }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lines]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
