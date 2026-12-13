"use client";

import type { CmsWidgetModel } from "@/lib/data/cms";
import { CmsConfig, layoutFrom } from "./config";
import { CmsBanner, CmsDivider, CmsHeroSlider, CmsImage, CmsImageGallery, CmsRichText, CmsSpacer, CmsVideo } from "./content";
import { CmsAgentGrid, CmsCategories, CmsCollectionCarousel, CmsProducts, CmsStages, CmsTeachers } from "./catalog";
import { CmsContinueLearning, CmsCourses, CmsStreakBanner, CmsSubjects } from "./learning";
import {
  CmsAnnouncementCard,
  CmsCountdown,
  CmsIconLinks,
  CmsNewsletter,
  CmsPromoStrip,
  CmsSectionHeaderWidget,
  CmsSocialLinks,
  CmsTestimonials,
} from "./engagement";

/**
 * `widget_renderer.dart` — dispatches on the `widgetKey` **string**, never the
 * int (below 1000 the same number means different things in admin, API and
 * web). **An unknown key renders nothing at all** — not an error card, not a
 * "coming soon" placeholder: staff add widget types faster than the app ships
 * them, and a placeholder on a customer's home is worse than a gap.
 */
export function WidgetRenderer({ widget, isInMultiColumn = false }: { widget: CmsWidgetModel; isInMultiColumn?: boolean }) {
  if (widget.isVisible === false) return null;
  const c = new CmsConfig(widget.config);

  switch (widget.widgetKey.trim()) {
    // Content
    case "HeroSlider":
      return <CmsHeroSlider config={c} />;
    case "Banner":
    case "Hero":
      return <CmsBanner config={c} isSquare={isInMultiColumn} />;
    case "Image":
      return <CmsImage config={c} />;
    case "ImageGallery":
      return <CmsImageGallery config={c} />;
    case "Video":
    case "VideoEmbed":
      return <CmsVideo config={c} />;
    case "RichText":
    case "TextBlock":
      return <CmsRichText config={c} />;
    case "Spacer":
      return <CmsSpacer config={c} />;
    case "Divider":
      return <CmsDivider config={c} />;

    // Products
    case "ProductGrid":
      return <CmsProducts config={c} forceLayout="grid" />;
    case "ProductCarousel":
      return <CmsProducts config={c} forceLayout="carousel" />;
    case "ProductList":
      return <CmsProducts config={c} forceLayout="list" />;
    case "FeaturedProducts":
      return <CmsProducts config={c} forceLayout="carousel" preset={4} />;
    case "NewArrivals":
      return <CmsProducts config={c} forceLayout="carousel" preset={2} />;
    case "BestSellers":
      return <CmsProducts config={c} forceLayout="carousel" preset={1} />;

    // Collections · categories · agents · stages
    case "CollectionCarousel":
      return <CmsCollectionCarousel config={c} />;
    case "CategoryGrid":
    case "CategoryList":
      return <CmsCategories config={c} isCarousel={false} />;
    case "CategoryCarousel":
      return <CmsCategories config={c} isCarousel />;
    case "AgentGrid":
      return <CmsAgentGrid config={c} />;
    case "EducationalStageGrid":
      return <CmsStages config={c} isCarousel={false} />;
    case "EducationalStageCarousel":
      return <CmsStages config={c} isCarousel />;

    // Teachers — the Merchant* keys are the API's names for the same 400/401 rows.
    case "TeacherGrid":
    case "MerchantGrid":
    case "FeaturedTeachers":
    case "FeaturedMerchants":
      return <CmsTeachers config={c} layout="grid" />;
    case "TeacherCarousel":
    case "MerchantCarousel":
      return <CmsTeachers config={c} layout="carousel" />;
    case "TeacherList":
    case "MerchantList":
      return <CmsTeachers config={c} layout="list" />;

    // Social & engagement (legacy)
    case "Newsletter":
    case "NewsletterSignup":
      return <CmsNewsletter config={c} />;
    case "SocialMediaLinks":
      return <CmsSocialLinks config={c} />;
    case "Testimonials":
      return <CmsTestimonials config={c} />;
    case "Countdown":
      return <CmsCountdown config={c} />;

    // Navigation
    case "IconLinks":
      return <CmsIconLinks config={c} />;

    // Learning
    case "SubjectGrid":
      return <CmsSubjects config={c} isCarousel={false} />;
    case "SubjectCarousel":
      return <CmsSubjects config={c} isCarousel />;
    case "CourseGrid":
      return <CmsCourses config={c} isCarousel={false} />;
    case "CourseCarousel":
      return <CmsCourses config={c} isCarousel />;
    case "FeaturedCourses":
      // No layout in the key's name — read the widget's own `layout`.
      return <CmsCourses config={c} isCarousel={layoutFrom(c).isCarousel} featured />;
    case "ContinueLearning":
      return <CmsContinueLearning config={c} />;
    case "StreakBanner":
      return <CmsStreakBanner config={c} />;

    // Engagement
    case "AnnouncementCard":
      return <CmsAnnouncementCard config={c} />;
    case "PromoStrip":
      return <CmsPromoStrip config={c} />;
    case "SectionHeader":
      return <CmsSectionHeaderWidget config={c} />;

    default:
      return null;
  }
}
