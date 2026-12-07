import { publicLocation, savedConsent } from "./storefront-analytics.ts";

const storageKey = "ms-order-visits-v1";
const inactivity = 30 * 60_000;
const retention = 30 * 24 * 60 * 60_000;
const fields = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
type Visit = { landing: string; referrer: string; campaign: Record<string, string>; start: number };
type History = { first: Visit; last: Visit; seen: number; pages: number };
let lastView = "";

function externalOrigin(referrer: string, url: URL) {
  try {
    const ref = new URL(referrer);
    if (!/^https?:$/.test(ref.protocol) || ref.hostname === url.hostname ||
      /(^|\.)medicinasagrada\.com\.br$/i.test(ref.hostname)) return "";
    return ref.origin;
  } catch { return ""; }
}

export function recordVisit(history: History | null, url: URL, referrer: string, now: number): History | null {
  const landing = publicLocation(url);
  if (!landing || landing.length > 350) return history;
  const campaign: Record<string, string> = {};
  for (const field of fields) {
    const value = url.searchParams.get(field);
    if (value && /^[\p{L}\p{N} _.-]{1,80}$/u.test(value) && !/\d{8}/.test(value)) campaign[field] = value;
  }
  const visit = { landing, referrer: externalOrigin(referrer, url), campaign, start: now };
  if (!history?.first?.start || now - history.first.start > retention) history = null;
  const last = history?.last;
  const expired = !history || now - history.seen >= inactivity;
  const changedCampaign = Object.keys(campaign).length > 0 && JSON.stringify(last?.campaign) !== JSON.stringify(campaign);
  const newReferral = visit.referrer && visit.referrer !== last?.referrer && !Object.keys(last?.campaign ?? {}).length;
  return {
    first: history?.first ?? visit,
    last: !last || expired || changedCampaign || newReferral ? visit : last,
    seen: now,
    pages: expired ? 1 : Math.min((history?.pages ?? 0) + 1, 10000),
  };
}

export function forgetAttribution() {
  lastView = "";
  try { localStorage.removeItem(storageKey); } catch { /* Storage can be disabled. */ }
}

export function captureAttribution() {
  if (savedConsent() !== "accepted") return null;
  try {
    const url = new URL(location.href);
    const page = publicLocation(url);
    const key = JSON.stringify([page, ...fields.map(field => url.searchParams.get(field))]);
    let history: History | null = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (history && Date.now() - history.first.start > retention) {
      forgetAttribution();
      history = null;
    }
    if (!page || (lastView === key && history && Date.now() - history.seen < inactivity)) return history;
    // document.referrer describes the initial document, also after a Next.js navigation.
    const next = recordVisit(history, url, lastView ? "" : document.referrer, Date.now());
    if (next) localStorage.setItem(storageKey, JSON.stringify(next));
    lastView = key;
    return next;
  } catch { return null; }
}
