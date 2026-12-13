"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronDown, Loader2, Maximize } from "lucide-react";
import type { Product } from "@/lib/mock";
import { copy, DOCUMENT_PAGES } from "@/lib/data/store";
import { Badge } from "./ui";

/** A dark translucent pill over the PDF pages (the "free sample" tag, the counter). */
export function PdfOverlayPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-surface-raised/85 px-2.5 py-1 text-[11px] font-bold text-white">
      {children}
    </span>
  );
}

/**
 * One fake booklet page — a white A-series sheet (an SVG, so it letterboxes
 * into any box like `BoxFit.contain`): the cover artwork on page 1, then a
 * heading and ruled body text.
 */
function FakePage({ cover, index }: { cover?: string; index: number }) {
  const lines = [92, 100, 86, 97, 74, 100, 90, 64, 98, 82, 100, 70, 88, 95];
  return (
    <div className="h-full w-full shrink-0 snap-center p-2">
      <svg viewBox="0 0 100 141.4" preserveAspectRatio="xMidYMid meet" className="h-full w-full drop-shadow">
        <rect width="100" height="141.4" fill="#fff" />
        {index === 0 && cover ? (
          <image href={cover} width="100" height="141.4" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <rect x="46" y="10" width="44" height="3.2" rx="1.6" fill="#BA2027" opacity="0.75" />
            <rect x="62" y="16" width="28" height="2" rx="1" fill="#141518" opacity="0.2" />
            {lines.map((w, i) => {
              const width = ((w + index * 7) % 40) + 40;
              return <rect key={i} x={90 - width} y={28 + i * 7.2} width={width} height="1.6" rx="0.8" fill="#141518" opacity="0.15" />;
            })}
            <text x="50" y="135" textAnchor="middle" fontSize="3.4" fontWeight="700" fill="#141518" opacity="0.4">
              {index + 1}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

/**
 * The app's `PdfPagesView` — the booklet sample as swipeable pages, reporting
 * the 1-based page it rests on.
 */
export function PdfPages({
  product,
  cover = product?.image,
  pages = DOCUMENT_PAGES,
  initialPage = 1,
  onPageChanged,
}: {
  product?: Product;
  /** Page-1 artwork; defaults to the product's image. */
  cover?: string;
  pages?: number;
  initialPage?: number;
  onPageChanged?: (page: number) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  return (
    <div
      ref={(el) => {
        if (el && !ref.current && initialPage > 1) {
          // RTL scroll offsets run negative.
          el.scrollLeft = -el.clientWidth * (initialPage - 1);
        }
        ref.current = el;
      }}
      onScroll={(e) => {
        const el = e.currentTarget;
        const page = Math.round(Math.abs(el.scrollLeft) / el.clientWidth) + 1;
        onPageChanged?.(Math.min(pages, Math.max(1, page)));
      }}
      className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto"
    >
      {Array.from({ length: pages }, (_, i) => (
        <FakePage key={i} cover={cover} index={i} />
      ))}
    </div>
  );
}

/**
 * The app's `ProductDocumentSection` — the booklet sample (PDF) on the product
 * page. A card that toggles an inline 480px reader with a "free sample" pill,
 * a fullscreen button and a page counter. Renders nothing for a product
 * without a document.
 */
export default function ProductDocumentSection({ product }: { product: Product }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && !loading && page === 1) {
      setLoading(true);
      setTimeout(() => setLoading(false), 700);
    }
  };

  return (
    <div className="flex flex-col">
      {/* The icon's periodic nudge — idle most of the cycle, a short wobble at the end. */}
      <style>{`@keyframes doc-nudge{0%,82%,100%{transform:none}86%{transform:rotate(-8deg) scale(1.08)}90%{transform:rotate(7deg) scale(1.12)}94%{transform:rotate(-4deg) scale(1.06)}}`}</style>
      <button onClick={toggle} className="tap flex items-center rounded-xl2 bg-surface px-3.5 py-3 text-start shadow-card">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 ${
            open ? "" : "animate-[doc-nudge_5s_ease-in-out_infinite]"
          }`}
        >
          <BookOpen className="h-5 w-5 text-brand" />
        </span>
        <span className="ms-3 min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[14.5px] font-extrabold text-ink">{copy.documentPreview}</span>
            {!open && <Badge tone="brand">{copy.documentSampleBadge}</Badge>}
          </span>
          {!open && (
            <span className="mt-0.5 line-clamp-2 block text-[11.5px] font-medium text-ink-faint">{copy.documentHint}</span>
          )}
        </span>
        <ChevronDown
          className={`ms-2 h-5 w-5 shrink-0 text-ink-faint transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="relative mt-2.5 h-[480px] overflow-hidden rounded-2xl border border-line/5 bg-surface-muted">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-brand" />
            </div>
          ) : (
            <>
              <PdfPages product={product} onPageChanged={setPage} />
              <span className="absolute start-2.5 top-2.5">
                <PdfOverlayPill>{copy.documentSampleBadge}</PdfOverlayPill>
              </span>
              <button
                aria-label="ملء الشاشة"
                onClick={() => router.push(`/product/${product.id}/pdf?page=${page}`)}
                className="tap absolute end-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-surface-raised/85 text-white"
              >
                <Maximize className="h-4 w-4" />
              </button>
              <span className="absolute inset-x-0 bottom-2.5 flex justify-center">
                <PdfOverlayPill>
                  <span dir="ltr">
                    {page} / {DOCUMENT_PAGES}
                  </span>
                </PdfOverlayPill>
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
