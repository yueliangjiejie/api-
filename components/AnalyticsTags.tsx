"use client";

// The site's analytics tags, from lib/site-config.json (key analyticsTags,
// kept current by Shipsite). They load only on the production build
// (NEXT_PUBLIC_BUILD_ENV=production, see lib/site-config.ts
// isPreviewDeployment): the preview stays measurement-free. The component
// renders nothing; the effect appends each vendor's script to <head> once,
// writing the vendor bootstrap as ordinary code (never script text).
import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

type AnalyticsTags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
};

export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    // The key is absent until Shipsite writes it (the owner's connected
    // analytics); read it tolerantly so the component compiles and mounts
    // nothing before then.
    const tags = (siteConfig as unknown as { analyticsTags?: AnalyticsTags }).analyticsTags;
    if (!tags || typeof tags !== "object") return;

    const append = (src: string, attrs: Record<string, string> = {}) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [key, value] of Object.entries(attrs)) script.setAttribute(key, value);
      document.head.appendChild(script);
    };

    if (typeof tags.ga4 === "string" && tags.ga4) {
      const gtagWindow = window as GtagWindow;
      gtagWindow.dataLayer = gtagWindow.dataLayer || [];
      gtagWindow.gtag = function gtag(...args: unknown[]) {
        gtagWindow.dataLayer!.push(args);
      };
      gtagWindow.gtag("js", new Date());
      gtagWindow.gtag("config", tags.ga4);
      append(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (typeof tags.gtm === "string" && tags.gtm) {
      const gtagWindow = window as GtagWindow;
      gtagWindow.dataLayer = gtagWindow.dataLayer || [];
      gtagWindow.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      append(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (typeof tags.clarity === "string" && tags.clarity) {
      const clarityWindow = window as GtagWindow;
      clarityWindow.clarity = clarityWindow.clarity || function clarity(...args: unknown[]) {
        (clarityWindow.clarity!.q = clarityWindow.clarity!.q || []).push(args);
      };
      append(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (typeof tags.cloudflare === "string" && tags.cloudflare) {
      append("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    if (tags.plausible && typeof tags.plausible.src === "string" && tags.plausible.src) {
      append(tags.plausible.src, { "data-domain": tags.plausible.domain ?? "" });
    }
  }, []);

  return null;
}
