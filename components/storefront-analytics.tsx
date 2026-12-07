"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { captureAttribution, forgetAttribution } from "@/lib/order-attribution";
import type { Ecommerce } from "@/lib/cart-measurement";
import { consentEvent, ecommerceEvent, pageView, savedConsent, startAnalytics, stopAnalytics } from "@/lib/storefront-analytics";

export function AnalyticsSettings() {
  return <button type="button" className="commerce-text-button" data-ms-cookie-settings="">Preferências de cookies</button>;
}

export function StorefrontAnalytics() {
  const path = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const sync = () => {
      if (savedConsent() === "accepted") {
        captureAttribution();
        startAnalytics();
        pageView();
        window.dispatchEvent(new Event(consentEvent));
      } else {
        if (savedConsent() === "declined") forgetAttribution();
        stopAnalytics();
      }
    };
    sync();
    window.addEventListener("ms-cookie-choice", sync);
    return () => window.removeEventListener("ms-cookie-choice", sync);
  }, [path, search]);
  return null;
}

export function CommerceView({ event, data, path }: { event: "view_item" | "view_cart"; data: Ecommerce | null; path: string }) {
  useEffect(() => {
    const report = () => {
      if (data && location.pathname.replace(/\/$/, "") === path.replace(/\/$/, "")) ecommerceEvent(event, data);
    };
    report();
    window.addEventListener(consentEvent, report);
    return () => window.removeEventListener(consentEvent, report);
  }, [data, event, path]);
  return null;
}
