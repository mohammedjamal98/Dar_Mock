"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, FileWarning, RefreshCw } from "lucide-react";
import { getViewerDoc, type ViewerDoc } from "@/lib/data/study";
import { Button } from "@/components/ui";
import { StudyScreen, useToast } from "@/components/study/kit";
import { SineFigure, TangentFigure } from "@/components/study/assessment";

/**
 * DocumentViewerScreen — a ministry paper, an answer key, a worksheet or a
 * question's figure, opened in-app. PDFs render as pinch-zoom pages; images
 * fill the screen. A file it cannot show offers retry and "open externally".
 */
export default function DocumentViewerScreen({ params }: { params: { id: string } }) {
  const search = useSearchParams();
  const title = search.get("title") ?? "الملف";
  const subtitle = search.get("subtitle") ?? undefined;
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [doc, setDoc] = useState<ViewerDoc | undefined>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      setDoc(getViewerDoc(params.id));
      setLoading(false);
    }, 550);
    return () => clearTimeout(t);
  }, [params.id, attempt]);

  const openExternally = () => toast.show("يفتح الملف في متصفح الجهاز");

  return (
    <StudyScreen
      title={title}
      subtitle={subtitle}
      overlay={toast.node}
      right={
        <button onClick={openExternally} aria-label="افتحه خارج التطبيق" className="tap flex h-9 w-9 items-center justify-center text-brand">
          <ExternalLink className="h-5 w-5" />
        </button>
      }
    >
      {loading ? (
        <div className="flex flex-1 p-4">
          <div className="flex-1 animate-pulse rounded-xl2 bg-surface-sunken" />
        </div>
      ) : !doc ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
            <FileWarning className="h-7 w-7" />
          </div>
          <p className="text-[14.5px] font-extrabold text-ink">ما قدرنا نفتح الملف</p>
          <div className="mt-4 flex flex-col items-center gap-2">
            <Button variant="soft" onClick={() => setAttempt((n) => n + 1)}>
              <RefreshCw className="h-[18px] w-[18px]" /> إعادة المحاولة
            </Button>
            <Button variant="ghost" onClick={openExternally}>
              <ExternalLink className="h-[18px] w-[18px]" /> افتحه خارج التطبيق
            </Button>
          </div>
        </div>
      ) : doc.kind === "image" ? (
        <div className="flex flex-1 items-center justify-center bg-surface-muted p-2">
          <div className="aspect-[16/10] w-full">{doc.figure === "tangent" ? <TangentFigure /> : <SineFigure />}</div>
        </div>
      ) : (
        <div className="space-y-3 bg-surface-muted p-3">
          {doc.pages?.map((page, i) => (
            <div key={i} className="aspect-[1/1.414] w-full overflow-hidden bg-white p-5 text-[#141518] shadow-card">
              <div className="border-b border-black/15 pb-2 text-center">
                <p className="text-[9px] font-bold text-black/50">جمهورية العراق — وزارة التربية — المديرية العامة للتقويم والامتحانات</p>
                <p className="mt-1 text-[12px] font-extrabold">{page.heading}</p>
              </div>
              <div className="mt-3 space-y-2.5">
                {page.lines.map((l, j) => (
                  <p key={j} className="text-[10.5px] font-medium leading-[1.8]" style={{ unicodeBidi: "plaintext" }}>
                    {l}
                  </p>
                ))}
              </div>
              <p className="mt-6 text-center text-[9px] font-bold text-black/40">
                {i + 1} / {doc.pages?.length}
              </p>
            </div>
          ))}
        </div>
      )}
    </StudyScreen>
  );
}
