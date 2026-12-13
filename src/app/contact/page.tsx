"use client";

import { Mail, Map, MapPin, MessageCircle, Phone, Store, type LucideIcon } from "lucide-react";
import { contactInfo, mapsHref, whatsAppHref } from "@/lib/data/account";
import { AppScreen } from "@/components/account/kit";

/** ContactScreen — call, WhatsApp, email, and the two Baghdad addresses. */
export default function ContactScreen() {
  return (
    <AppScreen title="اتصل بنا">
      <div className="flex flex-col items-center px-4 pb-8 pt-5">
        <div className="flex h-[84px] w-[84px] items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-card">
          <Store className="h-[38px] w-[38px]" />
        </div>
        <h2 className="mt-3.5 text-center text-[19px] font-extrabold text-ink">دار الأعرجي</h2>
        <p className="mt-1.5 text-center text-[13px] font-medium leading-[1.7] text-ink-soft">دار الأعرجي منصة تسوق إلكتروني</p>

        <div className="mt-5 flex w-full flex-col gap-2 rounded-xl2 bg-surface p-4 shadow-card">
          <ActionRow icon={Phone} value={contactInfo.phone} trailing="اتصال" tone="brand" href={`tel:${contactInfo.phone}`} />
          {/* The default number prints as the local phone, like the app does. */}
          <ActionRow icon={MessageCircle} value={contactInfo.phone} trailing="واتساب" tone="success" href={whatsAppHref} external />
          <ActionRow icon={Mail} value={contactInfo.email} trailing="مراسلة" tone="brand" href={`mailto:${contactInfo.email}`} />
        </div>

        <div className="mt-3.5 w-full rounded-xl2 bg-surface p-4 shadow-card">
          <p className="text-[15px] font-extrabold leading-[1.35] text-ink">عناويننا</p>
          {contactInfo.addresses.map((a, i) => (
            <div key={a.label}>
              {i > 0 && <div className="my-3 h-px bg-line/5" />}
              <a
                href={mapsHref(a.lat, a.lng)}
                target="_blank"
                rel="noreferrer"
                className={`tap flex items-start gap-3 ${i === 0 ? "mt-3" : ""}`}
              >
                <MapPin className="mt-0.5 h-[19px] w-[19px] shrink-0 text-ink-faint" />
                <span className="flex-1">
                  <span className="block text-[11.5px] font-semibold leading-[1.4] text-ink-faint">{a.label}</span>
                  <span className="mt-0.5 block text-[13px] font-bold leading-[1.6] text-ink">{a.value}</span>
                </span>
                <Map className="ms-2 mt-0.5 h-[17px] w-[17px] shrink-0 text-brand" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </AppScreen>
  );
}

function ActionRow({
  icon: Icon,
  value,
  trailing,
  tone,
  href,
  external = false,
}: {
  icon: LucideIcon;
  value: string;
  trailing: string;
  tone: "brand" | "success";
  href: string;
  external?: boolean;
}) {
  const bg = tone === "brand" ? "bg-brand-50" : "bg-success-50";
  const fg = tone === "brand" ? "text-brand" : "text-success";
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={`tap flex items-center gap-3 rounded-2xl p-3 ${bg}`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${fg}`} />
      <span dir="ltr" className="flex-1 text-start text-[14px] font-extrabold text-ink">
        {value}
      </span>
      <span className={`ms-2 text-[11.5px] font-bold leading-[1.3] ${fg}`}>{trailing}</span>
    </a>
  );
}
