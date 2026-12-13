"use client";

import { BookOpen, MessageCircle } from "lucide-react";
import { useSession } from "@/lib/session";
import { whatsAppHref } from "@/lib/data/account";
import { AppButton, AppScreen } from "@/components/account/kit";

/** AboutScreen. */
export default function AboutScreen() {
  const { settings } = useSession();
  return (
    <AppScreen title="عن التطبيق">
      <div className="flex flex-col items-center px-4 pb-8 pt-5">
        <div className="flex h-[84px] w-[84px] items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-card">
          <BookOpen className="h-[38px] w-[38px]" />
        </div>
        <h2 className="mt-3.5 text-center text-[19px] font-extrabold text-ink">دار الأعرجي</h2>
        <p className="mt-1.5 text-center text-[13px] font-medium leading-[1.7] text-ink-soft">ملازم وكورسات ومناهج — بمكان واحد.</p>

        <div className="mt-5 w-full rounded-xl2 bg-surface p-4 shadow-card">
          <p className="text-[13px] font-medium leading-[1.9] text-ink">
            تطبيق دار الأعرجي يجمع لك الملازم والقرطاسية مع الكورسات والدروس وبنك الأسئلة الوزارية. اشترِ نسختك الأصلية، امسح رمز
            الغلاف، وفعّل الكود المخدوش حتى تفتح محتوى مرحلتك.
          </p>
        </div>

        {settings.supportChatEnabled && (
          <div className="mt-3.5 w-full">
            <AppButton variant="soft" icon={MessageCircle} href="/chat">
              الدعم الفني
            </AppButton>
          </div>
        )}
        <div className={`${settings.supportChatEnabled ? "mt-2.5" : "mt-3.5"} w-full`}>
          <AppButton variant="soft" icon={MessageCircle} onClick={() => window.open(whatsAppHref, "_blank")}>
            واتساب
          </AppButton>
        </div>
      </div>
    </AppScreen>
  );
}
