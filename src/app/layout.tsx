import "./globals.css";
import type { Metadata, Viewport } from "next";
import StatusBar from "@/components/StatusBar";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "دار الأعرجي — منصة التعلّم",
  description: "نموذج تطبيق الموبايل للمرحلة الثانية (Mock) — دار الأعرجي",
};

export const viewport: Viewport = {
  themeColor: "#BA2027",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="font-sans">
        <div className="stage">
          <div className="phone shadow-frame">
            <div className="notch" />
            <StatusBar />
            <AppShell>{children}</AppShell>
          </div>
        </div>
      </body>
    </html>
  );
}
