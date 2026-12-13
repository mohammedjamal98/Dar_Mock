"use client";

import { useEffect, useRef, useState } from "react";

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const oy = getComputedStyle(node).overflowY;
    if (oy === "auto" || oy === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

/**
 * The app's `FloatingFilterHeader`: a filter panel that slides up out of the
 * way while the list scrolls down and comes back on any scroll up, without the
 * list underneath ever changing height. `lip` px of its bottom edge stay
 * visible when folded (the store keeps its rounded, shadowed edge).
 *
 * Render it as the first child of the scroller, or inside a sticky wrapper
 * whose own `top` it inherits.
 */
export default function FloatingPanel({
  lip = 0,
  sticky = true,
  className = "",
  children,
}: {
  lip?: number;
  /** false when an outer sticky wrapper already pins it. */
  sticky?: boolean;
  className?: string;
  /** Gets `hidden` so the caller can fade its controls but keep its chrome. */
  children: (hidden: boolean) => React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setHeight(el.offsetHeight);
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    const scroller = scrollParent(el);
    if (!scroller) return () => ro.disconnect();
    let last = scroller.scrollTop;
    const onScroll = () => {
      const y = scroller.scrollTop;
      if (y <= 4) setHidden(false);
      else if (y > last + 2) setHidden(true);
      else if (y < last - 2) setHidden(false);
      last = y;
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      scroller.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`${sticky ? "sticky top-0" : ""} z-20 transition-transform duration-200 ease-out ${className}`}
      style={{ transform: hidden ? `translateY(-${Math.max(0, height - lip)}px)` : undefined }}
    >
      {children(hidden)}
    </div>
  );
}
