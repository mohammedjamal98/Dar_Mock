import "./globals.css";
import type { Metadata, Viewport } from "next";
import StatusBar from "@/components/StatusBar";
import AppShell from "@/components/AppShell";
import { THEME_BOOTSTRAP } from "@/lib/theme";

export const metadata: Metadata = {
  title: "دار الأعرجي — منصة التعلّم",
  description: "نموذج تطبيق الموبايل للمرحلة الثانية (Mock) — دار الأعرجي",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#BA2027" },
    { media: "(prefers-color-scheme: dark)", color: "#121316" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="system" suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint so dark users get no white flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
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
