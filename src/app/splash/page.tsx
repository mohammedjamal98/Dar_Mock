"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import HomeScreen from "@/components/home/HomeScreen";

/**
 * `SplashScreen` (lib/core/ui/screens/splash_screen.dart). It is not a screen
 * you leave — it is an overlay drawn **over the already-built shell**: the
 * brand-red cover with the logo and a ring spinner fades + scales in (700ms),
 * holds, then at 1.8s the logo zooms ×3 and the cover fades away (1.1s),
 * revealing the Home tab underneath. Here the route then settles on `/`.
 */
export default function SplashPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<"enter" | "shown" | "zoom">("enter");

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPhase("shown"));
    const zoom = setTimeout(() => setPhase("zoom"), 1800);
    const done = setTimeout(() => router.replace("/"), 1800 + 1100);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(zoom);
      clearTimeout(done);
    };
  }, [router]);

  const zooming = phase === "zoom";

  return (
    <>
      {/* The shell underneath — built first, exactly as the app does. */}
      <div className="scroll-area">
        <HomeScreen withCampaign={false} />
      </div>
      <BottomNav />

      {/* Cover: opaque for the first 45% of the zoom, then fades. */}
      <div
        className="absolute inset-0 z-50 flex items-center justify-center"
        style={{
          background: "linear-gradient(to bottom, rgb(var(--brand-900)), rgb(var(--brand-800)), rgb(var(--brand-600)))",
          opacity: zooming ? 0 : 1,
          transition: zooming ? "opacity 605ms ease-in-out 495ms" : undefined,
        }}
      >
        {/* Content: entry fade/scale 0.96→1, then zoom ×3 while fading after 35%. */}
        <div
          className="flex flex-col items-center"
          style={{
            opacity: phase === "enter" ? 0 : zooming ? 0 : 1,
            transform: `scale(${phase === "enter" ? 0.96 : zooming ? 3 : 1})`,
            transition: zooming
              ? "transform 1100ms cubic-bezier(0.65,0,0.35,1), opacity 715ms ease-in-out 385ms"
              : "transform 700ms cubic-bezier(0.33,1,0.68,1), opacity 700ms cubic-bezier(0.33,1,0.68,1)",
          }}
        >
          <img src="/images/logo.png" alt="دار الأعرجي" className="h-[168px] w-[168px] rounded-[32px] object-cover" />
          <svg className="mt-8 h-[30px] w-[30px] animate-spin [animation-duration:1s]" viewBox="0 0 30 30" aria-hidden>
            <circle cx="15" cy="15" r="13.5" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
            {/* A quarter arc from 12 o'clock, round caps. */}
            <path d="M15 1.5 A13.5 13.5 0 0 1 28.5 15" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </>
  );
}
