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
  Facebook,
  Instagram,
  Send,
} from "lucide-react";
import {
  getDirectoryAgent,
  isOpenableUrl,
  locationLine,
  mapsHref,
  telHref,
  waHref,
  type DirectoryAgent,
} from "@/lib/data/agents";
import Header from "@/components/Header";
import { FooterBar, useFakeLoad } from "@/components/commerce/kit";

/**
 * Port of Flutter `agent_detail_screen.dart` — who the agent is and every way
 * to reach them. Each control is rendered only when its field is present; the
 * sticky call footer is omitted when there is no number. The map is a preview
 * that hands off to Google Maps (no map SDK in the app).
 */
export default function AgentDetail({ params }: { params: { slug: string } }) {
  const agent = getDirectoryAgent(params.slug);
  const ready = useFakeLoad();
  if (!agent) return notFound();

  const tel = telHref(agent.phone);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="الوكيل" subtitle={agent.name} />
      <div className="scroll-area flex-1">
        {!ready ? (
          <div className="space-y-4 p-4">
            {[150, 170, 120, 200].map((h, i) => (
              <div key={i} className="animate-pulse rounded-xl2 bg-surface-sunken" style={{ height: h }} />
            ))}
          </div>
        ) : (
          <Body agent={agent} />
        )}
      </div>
      {ready && tel && (
        <FooterBar tight>
          <a
            href={tel}
            className="tap inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-3.5 text-[14.5px] font-extrabold text-white shadow-card"
          >
            <Phone className="h-5 w-5" /> اتصل بالوكيل
          </a>
        </FooterBar>
      )}
    </div>
  );
}

function OnBrandPill({ label, icon }: { label: string; icon?: React.ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/[0.18] px-3 py-1.5 text-[11.5px] font-bold leading-[1.3] text-white">
      {icon}
      {label}
    </span>
  );
}

function Body({ agent }: { agent: DirectoryAgent }) {
  const hasPlace = !!(agent.addressLine?.trim() || agent.landmark?.trim() || agent.workingHours?.trim());
  return (
    <>
      {/* Hero */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-4 pb-6 pt-5 text-white">
        <div className="flex items-start gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Store className="h-8 w-8" strokeWidth={1.9} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[19px] font-extrabold leading-[1.35]">{agent.name || "الوكيل"}</h1>
              {agent.isFeatured && <OnBrandPill label="مميز" />}
            </div>
            <p className="mt-1 flex items-start gap-1 text-[12.5px] font-medium leading-[1.5] text-white/85">
              <MapPin className="mt-0.5 h-[15px] w-[15px] shrink-0 text-white" />
              {locationLine(agent)}
            </p>
            {agent.agentCode?.trim() && (
              <p className="mt-1 text-[11.5px] font-semibold leading-[1.4] text-white/70">{agent.agentCode}</p>
            )}
          </div>
        </div>
        {agent.isMain && (
          <div className="mt-3">
            <OnBrandPill label="وكيل رئيسي معتمد من دار الأعرجي" icon={<BadgeCheck className="h-[15px] w-[15px]" />} />
          </div>
        )}
        {agent.description?.trim() && (
          <p className="mt-3 text-[12.5px] font-medium leading-[1.75] text-white/85">{agent.description}</p>
        )}
      </div>

      <div className="space-y-4 p-4">
        <Contact agent={agent} />
        {hasPlace && <Place agent={agent} />}
        <Location agent={agent} />
        <p className="flex items-start justify-center gap-1.5 text-center text-[11.5px] font-medium leading-[1.7] text-ink-faint">
          <Navigation className="mt-0.5 h-[15px] w-[15px] shrink-0 text-brand" />
          تكدر تستلم طلبك أو تشتري كود الوصول من هذا الوكيل
        </p>
      </div>
    </>
  );
}

function Contact({ agent }: { agent: DirectoryAgent }) {
  const phone = agent.phone?.trim() ?? "";
  const secondary = agent.secondaryPhone?.trim() ?? "";
  const wa = waHref(agent.whatsApp);
  const socials = [
    { key: "facebook", icon: Facebook, url: agent.facebook },
    { key: "instagram", icon: Instagram, url: agent.instagram },
    { key: "telegram", icon: Send, url: agent.telegram },
  ].filter((s) => isOpenableUrl(s.url));

  if (!phone && !secondary && !wa && socials.length === 0) {
    return (
      <div className="rounded-xl2 bg-surface p-4 shadow-card">
        <p className="text-[12.5px] font-medium leading-[1.7] text-ink-soft">لا توجد أرقام تواصل مسجّلة لهذا الوكيل بعد.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
      <p className="mb-2.5 ps-0.5 text-[15px] font-extrabold leading-[1.35] text-ink">التواصل</p>
      <div className="space-y-2">
        {phone && (
          <a href={telHref(phone)} className="tap flex items-center gap-3 rounded-2xl bg-brand-50 p-3">
            <Phone className="h-5 w-5 shrink-0 text-brand" />
            <span dir="ltr" className="flex-1 text-end text-[14px] font-extrabold leading-[1.3] text-ink">
              {phone}
            </span>
            <span className="text-[11.5px] font-bold text-brand">اتصال</span>
          </a>
        )}
        {secondary && (
          <a href={telHref(secondary)} className="tap flex items-center gap-3 rounded-2xl bg-surface-muted p-3">
            <PhoneCall className="h-5 w-5 shrink-0 text-ink-soft" />
            <span dir="ltr" className="flex-1 text-end text-[14px] font-bold leading-[1.3] text-ink">
              {secondary}
            </span>
            <span className="text-[11.5px] font-semibold text-ink-faint">رقم بديل</span>
          </a>
        )}
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="tap flex items-center gap-3 rounded-2xl bg-success-50 p-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-success" />
            <span className="flex-1 text-[14px] font-extrabold leading-[1.3] text-success">واتساب</span>
          </a>
        )}
      </div>
      {socials.length > 0 && (
        <div className="mt-3 flex gap-2">
          {socials.map((s) => {
            const I = s.icon;
            return (
              <a
                key={s.key}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.key}
                className="tap flex h-10 w-10 items-center justify-center rounded-[14px] bg-surface-muted text-ink-soft"
              >
                <I className="h-[19px] w-[19px]" />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Place({ agent }: { agent: DirectoryAgent }) {
  const address = agent.addressLine?.trim() ?? "";
  const landmark = agent.landmark?.trim() ?? "";
  const hours = agent.workingHours?.trim() ?? "";
  const hasAddress = !!(address || landmark);
  return (
    <div className="rounded-xl2 bg-surface p-4 shadow-card">
      {hasAddress && (
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-[19px] w-[19px] shrink-0 text-ink-faint" />
          <div className="min-w-0 flex-1">
            {address && <p className="text-[13px] font-bold leading-[1.6] text-ink">{address}</p>}
            {landmark && <p className="text-[13px] font-medium leading-[1.6] text-ink-soft">{landmark}</p>}
          </div>
        </div>
      )}
      {hours && (
        <>
          {hasAddress && <div className="my-3 h-px bg-line/5" />}
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-[19px] w-[19px] shrink-0 text-ink-faint" />
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold leading-[1.4] text-ink-faint">ساعات العمل</p>
              <p className="mt-0.5 whitespace-pre-line text-[13px] font-bold leading-[1.7] text-ink">{hours}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Location({ agent }: { agent: DirectoryAgent }) {
  const maps = mapsHref(agent);
  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      <div className="flex items-center pb-2 pe-3 ps-4 pt-3.5">
        <p className="flex-1 text-[15px] font-extrabold leading-[1.35] text-ink">الموقع</p>
        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="tap inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-[11.5px] font-extrabold leading-[1.2] text-brand"
          >
            <Map className="h-3.5 w-3.5" /> فتح في خرائط جوجل
          </a>
        )}
      </div>
      {maps ? (
        <a
          href={maps}
          target="_blank"
          rel="noopener noreferrer"
          className="tap relative flex h-40 flex-col items-center justify-center bg-surface-sunken"
          style={{
            backgroundImage:
              "linear-gradient(rgb(var(--line) / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.06) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow-card">
            <MapPin className="h-6 w-6" />
          </span>
          <span dir="ltr" className="mt-1.5 text-[10.5px] font-semibold leading-[1.3] text-ink-soft">
            {agent.latitude!.toFixed(5)}, {agent.longitude!.toFixed(5)}
          </span>
        </a>
      ) : (
        <p className="px-4 pb-4 text-[12.5px] font-medium leading-[1.6] text-ink-faint">الموقع غير محدد لهذا الوكيل.</p>
      )}
    </div>
  );
}
