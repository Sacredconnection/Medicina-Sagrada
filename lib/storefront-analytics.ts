import type { Ecommerce } from "./cart-measurement";
import { cookiePreference } from "./cookie-consent.ts";

export type Consent = "accepted" | "declined";
export const consentEvent = "ms-analytics-consent-change";
const commercialHosts = ["medicinasagrada.com.br", "www.medicinasagrada.com.br"];
const previewHosts = ["preview.medicinasagrada.com.br", "medicina-sagrada.vercel.app", "localhost", "127.0.0.1"];

export function containerFor(host: string, production?: string, preview?: string) {
  const candidate = commercialHosts.includes(host) ? production : previewHosts.includes(host) ? preview : undefined;
  if (!candidate || !/^GTM-[A-Z0-9]+$/.test(candidate)) return "";
  if (previewHosts.includes(host) && [production, "GTM-5FMMXH5", "GTM-WQLD2FP"].includes(candidate)) return "";
  return candidate;
}

export function configuredContainer() {
  return containerFor(location.hostname, process.env.NEXT_PUBLIC_GTM_ID, process.env.NEXT_PUBLIC_PREVIEW_GTM_ID);
}

export function savedConsent(): Consent | null {
  try {
    const value = cookiePreference(document.cookie);
    return value ? (value[3] === "1" ? "accepted" : "declined") : null;
  } catch { return null; }
}

export function publicLocation(url: URL) {
  if (/\/(?:account|my-account|minha-conta|checkout|finalizar-compra|order-received|order-pay|lost-password|reset-password|wp-[^/]+|api|diagnostico-api)(?:\/|$)/i.test(url.pathname)) return "";
  if (/[^a-z0-9/_-]/i.test(url.pathname) || /(?:^|\/)\d{5}-?\d{3}(?:\/|$)/.test(url.pathname)) return "";
  for (const key of url.searchParams.keys()) {
    if (/session|token|password|senha|email|e-mail|cep|^key$|^login$|^code$|^order/i.test(key)) return "";
  }
  return url.origin + url.pathname;
}

declare global { interface Window { dataLayer?: unknown[] } }
let active = false;
let lastPage = "";
let referrer = "";
const seen = new Set<string>();

function consentCommand(...args: [string, string, Record<string, string>]) {
  // Google's consent API uses the arguments object, like the gtag snippet.
  void args;
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
}

export function startAnalytics() {
  const id = configuredContainer();
  if (active || !id || savedConsent() !== "accepted" || !publicLocation(new URL(location.href))) return;
  active = true;
  window.dataLayer ??= [];
  const denied = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  consentCommand("consent", "default", denied);
  consentCommand("consent", "update", { ...denied, analytics_storage: "granted" });
  // Make only the validated page context available to initialization tags.
  window.dataLayer.push({ page_location: publicLocation(new URL(location.href)), page_referrer: initialReferrer(), page_title: safeTitle() });
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "origin";
  script.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
  document.head.append(script);
}

function initialReferrer() {
  try { return new URL(document.referrer).origin + "/"; } catch { return ""; }
}

function safeTitle() {
  // Page titles can include the visitor's search terms.
  return location.pathname === "/" ? "Medicina Sagrada" : location.pathname;
}

export function stopAnalytics() {
  if (!active) return;
  consentCommand("consent", "update", { analytics_storage: "denied" });
  active = false;
  location.reload();
}

export function measuring() {
  return active && savedConsent() === "accepted" && !!publicLocation(new URL(location.href));
}

export function pageView() {
  const url = new URL(location.href);
  const page = publicLocation(url);
  if (!page) { lastPage = ""; seen.clear(); return; }
  if (!measuring() || page === lastPage) return;
  referrer = lastPage || initialReferrer();
  lastPage = page;
  seen.clear();
  const campaign: Record<string, string | null> = { campaign_source: null, campaign_medium: null, campaign_name: null };
  for (const [key, field] of [["utm_source","campaign_source"], ["utm_medium","campaign_medium"], ["utm_campaign","campaign_name"]]) {
    const value = url.searchParams.get(key);
    if (value && /^[a-z0-9_-]{1,80}$/i.test(value) && !/\d{8}/.test(value)) campaign[field] = value;
  }
  window.dataLayer?.push({ event: "page_view", page_location: page, page_referrer: referrer, page_title: safeTitle(), ...campaign });
}

export type StoreEvent = "view_item" | "view_cart" | "add_to_cart" | "remove_from_cart";
export function ecommerceEvent(event: StoreEvent, ecommerce: Ecommerce) {
  if (!measuring()) return;
  pageView();
  if (event === "view_item" || event === "view_cart") {
    if (seen.has(event)) return;
    seen.add(event);
  }
  window.dataLayer?.push({ ecommerce: null });
  window.dataLayer?.push({ event, page_location: lastPage, page_referrer: referrer, ecommerce });
}
