import test from "node:test";
import assert from "node:assert/strict";
import { recordVisit, captureAttribution, forgetAttribution } from "../lib/order-attribution.ts";
import { consentKey } from "../lib/storefront-analytics.ts";

const shop = "https://medicinasagrada.com.br";
const visit = (state, path, ref = "", time = 10000) => recordVisit(state, new URL(path, shop), ref, time);

test("campaign survives product navigation and internal referrers", () => {
  const first = visit(null, "/?utm_source=instagram&utm_medium=social&utm_campaign=dezembro");
  const next = visit(first, "/product/sananga/", shop);
  assert.deepEqual(next.last, first.first);
  assert.deepEqual(next.last.campaign, { utm_source: "instagram", utm_medium: "social", utm_campaign: "dezembro" });
  assert.equal(next.pages, 2);
});

test("separate visits retain their own landing, referral and campaign", () => {
  const first = visit(null, "/product/sananga/", "https://www.bing.com/search?q=private");
  const next = visit(first, "/?utm_source=newsletter", "", 2000000);
  assert.equal(next.first.referrer, "https://www.bing.com");
  assert.equal(next.first.landing, shop + "/product/sananga/");
  assert.equal(next.last.campaign.utm_source, "newsletter");
  assert.equal(next.pages, 1);
  const direct = visit(next, "/", "", 4000000);
  assert.deepEqual(direct.last.campaign, {});
  assert.equal(direct.last.referrer, "");
});

test("private landing, email, internal checkout and query strings are excluded", () => {
  assert.equal(visit(null, "/account/?token=secret"), null);
  const state = visit(null, "/?utm_campaign=a%40example.com&utm_term=123456789&foo=bar", "https://checkout.medicinasagrada.com.br/checkout/");
  assert.deepEqual(state.last.campaign, {});
  assert.equal(state.last.referrer, "");
  assert.equal(state.last.landing, shop + "/");
});

test("consent gates capture and revocation removes both visits", () => {
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k),
  } });
  globalThis.location = new URL(shop + "/?utm_source=instagram");
  globalThis.document = { referrer: "" };
  try {
    assert.equal(captureAttribution(), null);
    data.set(consentKey, "accepted");
    assert.equal(captureAttribution().last.campaign.utm_source, "instagram");
    assert.equal(captureAttribution().pages, 1);
    data.set(consentKey, "declined");
    forgetAttribution();
    assert.equal(captureAttribution(), null);
    assert.deepEqual([...data.keys()], [consentKey]);
  } finally { delete globalThis.localStorage; delete globalThis.location; delete globalThis.document; }
});
