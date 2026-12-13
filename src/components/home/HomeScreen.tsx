"use client";

import { homepage } from "@/lib/data/cms";
import { CmsPageView } from "@/components/cms/CmsPageView";
import { PublicAnnouncementBanner } from "@/components/cms/engagement";
import { CmsToastProvider } from "@/components/cms/shared";
import HomeTopBar from "./HomeTopBar";
import AppWidgetOverlay from "./AppWidgetOverlay";

/**
 * The Home tab: `CmsPageScreen(pageKey: 'homepage', header: HomeTopBar)`.
 * The bar is app chrome; everything under it — after the platform-wide public
 * announcement — is the backend's page-builder document, the same one the
 * storefront renders.
 */
export default function HomeScreen({ withCampaign = true }: { withCampaign?: boolean }) {
  return (
    <CmsToastProvider>
      <HomeTopBar />
      <PublicAnnouncementBanner />
      <CmsPageView page={homepage} />
      {withCampaign && <AppWidgetOverlay />}
    </CmsToastProvider>
  );
}
