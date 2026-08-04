"use client";

import { notFound } from "next/navigation";
import {
  Store,
  MapPin,
  Phone,
  PhoneCall,
  MessageCircle,
  Clock,
  Map,
  Navigation,
  BadgeCheck,
} from "lucide-react";
import { getAgentBySlug, agentLocationLine, whatsAppLink, mapsLink } from "@/lib/mock";
import Header from "@/components/Header";

export default function AgentDetail({ params }: { params: { slug: string } }) {
  const agent = getAgentBySlug(params.slug);
  if (!agent) return notFound();

  const wa = whatsAppLink(agent);
  const maps = mapsLink(agent);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="الوكيل" />

      <div className="scroll-area flex-1">
        {/* Hero */}
        <div className="bg-gradient-to-b from-brand-500 to-brand-700 px-4 pb-6 pt-5 text-white">
          <div className="flex items-start gap-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Store className="h-8 w-8" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="text-[19px] font-extrabold">{agent.name}</h1>
                {agent.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                    مميز
                  </span>
                )}
              </div>
              <p className="mt-1 flex items-center gap-1 text-[12.5px] font-medium text-white/85">
                <MapPin className="h-4 w-4 shrink-0" /> {agentLocationLine(agent)}
              </p>
              <p className="mt-1 font-mono text-[11.5px] font-semibold text-white/70">{agent.agentCode}</p>
            </div>
          </div>

          {agent.isMain && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11.5px] font-bold">
              <BadgeCheck className="h-4 w-4" /> وكيل رئيسي معتمد من دار الأعرجي
            </p>
          )}
        </div>

        <div className="space-y-4 p-4">
          {/* Contact */}
          <section className="overflow-hidden rounded-xl2 bg-surface shadow-card">
            <h2 className="px-4 pt-3.5 text-[15px] font-extrabold text-ink">التواصل</h2>
            <div className="p-3 pt-2.5">
              <a href={`tel:${agent.phone}`} className="tap flex items-center gap-3 rounded-2xl bg-brand-50 p-3">
                <Phone className="h-5 w-5 shrink-0 text-brand" />
                <span dir="ltr" className="flex-1 text-start text-[14px] font-extrabold text-ink">
                  {agent.phone}
                </span>
                <span className="text-[11.5px] font-bold text-brand">اتصال</span>
              </a>

              {agent.secondaryPhone && (
                <a href={`tel:${agent.secondaryPhone}`} className="tap mt-2 flex items-center gap-3 rounded-2xl bg-surface-muted p-3">
                  <PhoneCall className="h-5 w-5 shrink-0 text-ink-soft" />
                  <span dir="ltr" className="flex-1 text-start text-[14px] font-bold text-ink">
                    {agent.secondaryPhone}
                  </span>
                  <span className="text-[11.5px] font-semibold text-ink-faint">رقم بديل</span>
                </a>
              )}

              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap mt-2 flex items-center gap-3 rounded-2xl bg-success-50 p-3"
                >
                  <MessageCircle className="h-5 w-5 shrink-0 text-success" />
                  <span className="flex-1 text-[14px] font-extrabold text-success">واتساب</span>
                </a>
              )}
            </div>
          </section>

          {/* Address & hours */}
          {(agent.addressLine || agent.landmark || agent.workingHours) && (
            <section className="rounded-xl2 bg-surface p-4 shadow-card">
              {(agent.addressLine || agent.landmark) && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" />
                  <div className="text-[13px]">
                    {agent.addressLine && <p className="font-bold text-ink">{agent.addressLine}</p>}
                    {agent.landmark && <p className="mt-0.5 font-medium text-ink-soft">{agent.landmark}</p>}
                  </div>
                </div>
              )}

              {agent.workingHours && (
                <div className={`flex items-start gap-3 ${agent.addressLine || agent.landmark ? "mt-3 border-t border-line/5 pt-3" : ""}`}>
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" />
                  <div>
                    <p className="text-[11.5px] font-semibold text-ink-faint">ساعات العمل</p>
                    <p className="mt-0.5 whitespace-pre-line text-[13px] font-bold text-ink">{agent.workingHours}</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Location */}
          <section className="overflow-hidden rounded-xl2 bg-surface shadow-card">
            <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
              <h2 className="text-[15px] font-extrabold text-ink">الموقع</h2>
              {maps && (
                <a
                  href={maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-[11.5px] font-extrabold text-brand"
                >
                  <Map className="h-3.5 w-3.5" /> فتح في خرائط جوجل
                </a>
              )}
            </div>

            {maps ? (
              <a href={maps} target="_blank" rel="noopener noreferrer" className="tap block">
                {/* Map preview placeholder — the real app embeds the storefront map. */}
                <div className="relative flex h-40 items-center justify-center bg-surface-sunken">
                  <div
                    className="absolute inset-0 opacity-60"
                    style={{
                      backgroundImage:
                        "linear-gradient(rgba(20,21,24,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(20,21,24,0.06) 1px, transparent 1px)",
                      backgroundSize: "28px 28px",
                    }}
                  />
                  <div className="relative flex flex-col items-center gap-1">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow-card">
                      <MapPin className="h-6 w-6" />
                    </span>
                    <span dir="ltr" className="font-mono text-[10.5px] font-semibold text-ink-soft">
                      {agent.latitude?.toFixed(5)}, {agent.longitude?.toFixed(5)}
                    </span>
                  </div>
                </div>
              </a>
            ) : (
              <p className="px-4 pb-4 text-[12.5px] font-medium text-ink-faint">الموقع غير محدد لهذا الوكيل.</p>
            )}
          </section>

          <p className="flex items-center justify-center gap-1.5 px-4 text-center text-[11.5px] font-medium text-ink-faint">
            <Navigation className="h-4 w-4 shrink-0 text-brand" /> تكدر تستلم طلبك أو تشتري كود الوصول من هذا الوكيل
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-line/5 bg-surface p-3">
        <a
          href={`tel:${agent.phone}`}
          className="tap inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-3.5 text-[14.5px] font-extrabold text-white shadow-card"
        >
          <Phone className="h-5 w-5" /> اتصل بالوكيل
        </a>
      </div>
    </div>
  );
}
