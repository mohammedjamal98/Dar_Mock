"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { banners } from "@/lib/mock";
import Icon from "./Icon";

const AUTOPLAY_MS = 4500;
const SWIPE_PX = 40;

/** Auto-playing hero carousel on the home screen (RTL: slide 0 sits on the right). */
export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const count = banners.length;

  // Restarts on every change, so a manual swipe also resets the timer.
  useEffect(() => {
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, count]);

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);

  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    // In RTL, dragging the track to the right brings the next slide in.
    if (dx > SWIPE_PX) go(1);
    else if (dx < -SWIPE_PX) go(-1);
  };

  return (
    <section>
      <div
        className="overflow-hidden rounded-xl2 shadow-card"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (startX.current = null)}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          {banners.map((b) => (
            <div
              key={b.id}
              className={`relative flex h-[142px] w-full shrink-0 flex-col justify-center overflow-hidden bg-gradient-to-l ${b.gradient} p-4 text-white`}
            >
              <Icon
                name={b.icon}
                className="pointer-events-none absolute -left-4 -bottom-4 h-32 w-32 text-white/10"
                strokeWidth={1.6}
              />
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15">
                <Icon name={b.icon} className="h-5 w-5" strokeWidth={2} />
              </div>
              <p className="mt-2 text-[17px] font-extrabold leading-tight">{b.title}</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-white/85">{b.body}</p>
              <Link
                href={b.href}
                draggable={false}
                className="tap mt-2.5 inline-flex w-fit items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[12px] font-extrabold text-ink"
              >
                {b.cta}
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {banners.map((b, i) => (
          <button
            key={b.id}
            onClick={() => setIndex(i)}
            aria-label={b.title}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-brand" : "w-1.5 bg-black/15"}`}
          />
        ))}
      </div>
    </section>
  );
}
