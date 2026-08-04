"use client";

import Link from "next/link";
import { stages, stageLevels, subjects } from "@/lib/mock";
import Header from "@/components/Header";
import { SectionHeader } from "@/components/ui";

export default function StagesScreen() {
  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="المراحل الدراسية" subtitle="اختر مرحلتك وشوف كل الملازم والكورسات" />
      <div className="scroll-area flex-1">
        <div className="space-y-6 px-4 py-4">
          {stageLevels.map((level) => (
            <section key={level.id}>
              <SectionHeader title={`المرحلة ${level.label}`} />
              <div className="grid grid-cols-3 gap-3">
                {stages
                  .filter((s) => s.level === level.id)
                  .map((s) => (
                    <Link key={s.id} href="/store" className="tap block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.image}
                        alt={s.name}
                        className="aspect-square w-full rounded-2xl object-cover shadow-card"
                      />
                      <p className="mt-1.5 text-center text-[11px] font-bold text-ink-soft">{s.name}</p>
                    </Link>
                  ))}
              </div>
            </section>
          ))}

          <section>
            <SectionHeader title="المواد الدراسية" actionLabel="الكورسات" href="/courses" />
            <div className="grid grid-cols-3 gap-3">
              {subjects.map((s) => (
                <Link key={s.id} href="/courses" className="tap block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.image}
                    alt={s.name}
                    className="aspect-square w-full rounded-2xl object-cover shadow-card"
                  />
                  <p className="mt-1.5 text-center text-[11px] font-bold text-ink-soft">{s.name}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
