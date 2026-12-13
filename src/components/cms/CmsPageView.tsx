"use client";

import type { CmsPageModel, CmsSectionModel } from "@/lib/data/cms";
import { WidgetRenderer } from "./WidgetRenderer";

/**
 * `SectionRenderer` — and, through it, the site's scoped section CSS, which is
 * what really decides the column count on a phone:
 *
 *  - Two/Three/FourColumn (200/300/400), Sidebar (500), Grid (700) and
 *    Flexible (800) collapse to **one column** under 768px — even when
 *    `columns` is set. Never copy a desktop column count.
 *  - FullWidth (100) and Hero (600) have no media override, so an explicit
 *    `columns` there really does stay side-by-side.
 *
 * Vertical padding is 16px (8px for Hero); widgets own their horizontal inset.
 */
function columnsOf(s: CmsSectionModel) {
  if ([200, 300, 400, 500, 700, 800].includes(s.sectionType)) return 1;
  return s.columns && s.columns > 1 ? s.columns : 1;
}

const GAP: Record<string, number> = { none: 0, small: 8, medium: 16, large: 24, xlarge: 32 };

function minHeightOf(h?: string): number | undefined {
  if (!h || h === "auto" || h === "full") return undefined;
  const preset = { small: 200, medium: 400, large: 600 }[h];
  if (preset) return preset;
  const m = /^([\d.]+)(?:px)?$/.exec(h);
  return m ? parseFloat(m[1]) : undefined;
}

export function SectionRenderer({ section }: { section: CmsSectionModel }) {
  if (section.isVisible === false) return null;
  const widgets = section.widgets.filter((w) => w.isVisible !== false).sort((a, b) => a.displayOrder - b.displayOrder);
  if (!widgets.length) return null;

  const columns = columnsOf(section);
  const gap = GAP[section.gap ?? "medium"] ?? 16;
  const pad = section.sectionType === 600 ? 8 : 16;

  // As in the app, a widget that renders nothing still keeps its slot: the
  // section's padding and the gaps around it stay.
  return (
    <section style={{ paddingTop: pad, paddingBottom: pad, minHeight: minHeightOf(section.height) }}>
      {columns <= 1 ? (
        <div className="flex flex-col" style={{ gap }}>
          {widgets.map((w) => (
            <WidgetSlot key={w.id}>
              <WidgetRenderer widget={w} />
            </WidgetSlot>
          ))}
        </div>
      ) : (
        <div className="grid px-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap }}>
          {widgets.map((w) => (
            <WidgetSlot key={w.id}>
              <WidgetRenderer widget={w} isInMultiColumn />
            </WidgetSlot>
          ))}
        </div>
      )}
    </section>
  );
}

function WidgetSlot({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}

/** `CmsPageView` — visible sections in display order, 12px apart, 16px of bottom padding. */
export function CmsPageView({ page }: { page: CmsPageModel }) {
  const sections = page.sections.filter((s) => s.isVisible !== false).sort((a, b) => a.displayOrder - b.displayOrder);
  return (
    <div className="flex flex-col gap-3 pb-4">
      {sections.map((s) => (
        <SectionRenderer key={s.id} section={s} />
      ))}
    </div>
  );
}
