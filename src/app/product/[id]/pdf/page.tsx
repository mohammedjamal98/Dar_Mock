"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookX, ExternalLink } from "lucide-react";
import { getProduct } from "@/lib/mock";
import { copy, DOCUMENT_PAGES } from "@/lib/data/store";
import Header from "@/components/Header";
import { PdfOverlayPill, PdfPages } from "@/components/ProductDocument";

/**
 * The app's `PdfPreviewScreen` — the booklet sample fullscreen, opened from the
 * product page's inline reader on the page it was resting on. The trailing
 * icon hands the file to the system viewer.
 */
export default function PdfPreview({ params }: { params: { id: string } }) {
  const product = getProduct(params.id);
  const initial = Math.min(DOCUMENT_PAGES, Math.max(1, Number(useSearchParams().get("page")) || 1));
  const [page, setPage] = useState(initial);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header
        title={copy.documentPreview}
        right={
          <button aria-label="فتح خارجياً" className="tap flex h-9 w-9 items-center justify-center text-brand">
            <ExternalLink className="h-5 w-5" />
          </button>
        }
      />
      <div className="relative min-h-0 flex-1">
        {!product ? (
          <div className="flex h-full items-center justify-center">
            <BookX className="h-9 w-9 text-ink-faint" />
          </div>
        ) : (
          <>
            <PdfPages product={product} initialPage={initial} onPageChanged={setPage} />
            <span className="absolute inset-x-0 bottom-4 flex justify-center">
              <PdfOverlayPill>
                <span dir="ltr">
                  {page} / {DOCUMENT_PAGES}
                </span>
              </PdfOverlayPill>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
