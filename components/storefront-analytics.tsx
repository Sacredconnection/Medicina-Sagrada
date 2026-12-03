"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { Ecommerce } from "@/lib/cart-measurement";
import { configuredContainer, consentEvent, consentKey, ecommerceEvent, pageView, savedConsent, startAnalytics, stopAnalytics, type Consent } from "@/lib/storefront-analytics";

const settingsEvent = "ms-open-cookie-settings";
const subscribeHost = () => () => {};
const enabledOnHost = () => Boolean(configuredContainer());

export function AnalyticsSettings() {
  const enabled = useSyncExternalStore(subscribeHost, enabledOnHost, () => false);
  return enabled ? <button type="button" className="commerce-text-button" onClick={() => window.dispatchEvent(new Event(settingsEvent))}>Preferências de cookies</button> : null;
}

export function StorefrontAnalytics() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!configuredContainer()) return;
    const sync = () => {
      const current = savedConsent();
      setOpen(!current);
      if (current === "accepted") {
        startAnalytics();
        pageView();
        window.dispatchEvent(new Event(consentEvent));
      } else stopAnalytics();
    };
    const settings = () => {
      setOpen(true);
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".measurement-consent button")?.focus());
    };
    const storage = (event: StorageEvent) => { if (!event.key || event.key === consentKey) sync(); };
    sync();
    window.addEventListener(settingsEvent, settings);
    window.addEventListener("storage", storage);
    return () => { window.removeEventListener(settingsEvent, settings); window.removeEventListener("storage", storage); };
  }, [path]);

  function choose(value: Consent) {
    try { localStorage.setItem(consentKey, value); } catch { setOpen(false); return; }
    setOpen(false);
    if (value === "accepted") {
      startAnalytics();
      pageView();
      window.dispatchEvent(new Event(consentEvent));
    } else stopAnalytics();
  }

  return open ? <aside className="measurement-consent" aria-label="Preferências de cookies">
    <p>Podemos usar cookies do Google Analytics para entender como você navega pela loja?</p>
    <button type="button" onClick={() => choose("accepted")}>Aceitar</button>
    <button type="button" onClick={() => choose("declined")}>Recusar</button>
  </aside> : null;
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
