import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import { ComparePage } from "./ComparePage";
import { ContactPage } from "./ContactPage";
import { CookiesPage } from "./CookiesPage";
import { PricingPage } from "./PricingPage";
import { PrivacyPage } from "./PrivacyPage";
import { RefundPage } from "./RefundPage";
import { RefundsPage } from "./RefundsPage";
import { ShutdownsPage } from "./ShutdownsPage";
import { StationPricesPage } from "./StationPricesPage";
import { TermsPage } from "./TermsPage";
import { WhatIsPage } from "./WhatIsPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/compare/": ComparePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/pricing/": PricingPage,
  "/privacy/": PrivacyPage,
  "/refund/": RefundPage,
  "/refunds/": RefundsPage,
  "/shutdowns/": ShutdownsPage,
  "/station-prices/": StationPricesPage,
  "/terms/": TermsPage,
  "/what-is-api-aggregator/": WhatIsPage,
};

