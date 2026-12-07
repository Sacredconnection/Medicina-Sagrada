import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { readKitForm } from "@/lib/kit-source";
import { plainText } from "@/lib/html";
import { kitName, type WooCart } from "@/lib/cart-types";
import { CartInputError, type CartAction } from "@/lib/cart-validation";

const CART_COOKIE = "ms_cart";
export const privateHeaders = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };

export class CommerceError extends Error {
  constructor(message: string, public status = 502) { super(message); }
}

export const readCartToken = async () => (await cookies()).get(CART_COOKIE)?.value;

export function setCartToken(response: NextResponse, token: string) {
  response.cookies.set(CART_COOKIE, token, {
    httpOnly: true, secure: new URL(config.siteUrl).protocol === "https:", sameSite: "lax", path: "/", maxAge: 60 * 60 * 48,
  });
}

export async function fetchCart(token?: string, path = "", body?: Record<string, unknown>, nativeCookie?: string): Promise<{ cart: WooCart; token: string }> {
  let response: Response;
  const api = new URL(`${config.wooStoreApiUrl}/cart${path}`);
  const url = nativeCookie ? new URL(api.pathname, config.wooCheckoutUrl) : api;
  // The live LiteSpeed host was returning cache HITs even with no-store.
  // A unique non-secret query prevents one visitor receiving another cart token.
  if (!body) url.searchParams.set("_ms_cart", randomUUID());
  try {
    response = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: { Accept: "application/json", "Cache-Control": "no-store", ...(nativeCookie ? { Cookie: nativeCookie } : {}), ...(token ? { "Cart-Token": token } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store", signal: AbortSignal.timeout(15_000), redirect: "error",
    });
  } catch {
    throw new CommerceError(body ? "Não foi possível confirmar a alteração. Atualize a sacola antes de tentar novamente." : "Não foi possível consultar a sacola. Tente novamente em instantes.", 503);
  }
  if (/hit/i.test(response.headers.get("x-litespeed-cache") ?? "") || response.headers.get("cf-cache-status") === "HIT" || Number(response.headers.get("age") ?? 0) > 0) {
    throw new CommerceError("Não foi possível carregar sua sacola. Tente novamente em instantes.", 503);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const expired = response.status === 401 || response.status === 403;
    throw new CommerceError(expired ? "Atualize a sacola para continuar sua compra." : response.status >= 500 ? "A loja está temporariamente indisponível. Atualize a sacola antes de tentar novamente." : plainText(data?.message ?? "Não foi possível atualizar a sacola."), expired ? 401 : response.status >= 500 ? 502 : response.status);
  }
  const nextToken = response.headers.get("Cart-Token") ?? token;
  if (!nextToken || !data || !Array.isArray(data.items) || !data.totals) throw new CommerceError("Não foi possível carregar sua sacola. Tente novamente em instantes.");
  // Only return cart fields used by the storefront; exclude addresses and plugin data.
  return { token: nextToken, cart: {
    items: data.items, items_count: data.items_count, coupons: data.coupons, totals: data.totals,
    needs_shipping: data.needs_shipping, has_calculated_shipping: data.has_calculated_shipping,
    errors: data.errors ?? [], payment_methods: data.payment_methods ?? [],
  } };
}

function nativeSessionCookie(response: Response) {
  return response.headers.getSetCookie().map(value => value.split(";")[0])
    .find(value => /^wp_woocommerce_session_[a-zA-Z0-9_]+=[^;\s]+$/.test(value));
}

type CartSession = Awaited<ReturnType<typeof fetchCart>>;

async function cloneNativeCart(source: CartSession) {
  const url = new URL("/cart/", config.wooCheckoutUrl);
  url.searchParams.set("session", source.token);
  url.searchParams.set("_ms_cart", randomUUID());
  const response = await fetch(url, { cache: "no-store", headers: { "Cache-Control": "no-store" }, redirect: "manual", signal: AbortSignal.timeout(20000) });
  const cookie = nativeSessionCookie(response);
  await response.body?.cancel();
  if (!cookie || response.status >= 400) throw new CommerceError("Não foi possível transferir a sacola.", 503);
  const copy = await fetchCart(undefined, "", undefined, cookie);
  const before = source.cart;
  if (copy.cart.items.length !== before.items.length || before.items.some(line =>
    !copy.cart.items.some(item => item.key === line.key && item.quantity === line.quantity && item.totals.line_total === line.totals.line_total)) ||
    before.coupons.length !== copy.cart.coupons.length || before.coupons.some(c => !copy.cart.coupons.some(x => x.code === c.code))) {
    throw new CommerceError("A sacola mudou. Atualize a página e confira seus itens.", 409);
  }
  return { cookie, ...copy };
}

type CartBaseline = (cart: WooCart) => void;

async function addConfiguredKit(action: Extract<CartAction, { action: "add-kit" }>, token?: string, baseline?: CartBaseline) {
  const original = await fetchCart(token);
  baseline?.(original.cart);
  const cookie = original.cart.items.length || original.cart.coupons.length ? (await cloneNativeCart(original)).cookie : undefined;
  const form = await readKitForm(action.slug, action.id, cookie, true);
  if (!form) throw new CommerceError("Este produto não usa o configurador de kits.", 400);
  const { rows } = form.options;
  const chosen = rows.filter(row => row.fixed || action.selected.includes(row.key));
  if (!chosen.length || chosen.some(row => !row.available) ||
    action.selected.some(key => !rows.some(row => row.key === key && !row.fixed))) {
    throw new CommerceError("A disponibilidade do kit mudou. Atualize a ficha e confira os itens.", 409);
  }
  const body = new URLSearchParams({ action: "skb_add_kit_to_cart", kit_product_id: String(action.id), skb_nonce: form.nonce });
  for (const row of chosen) body.append(row.fixed ? "kit_fixed[]" : "kit_selected[]", row.key);
  const response = await fetch(new URL("/wp-admin/admin-post.php", config.wooCheckoutUrl), {
    method: "POST", body, headers: cookie ? { Cookie: cookie } : {}, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(20000),
  });
  const updatedCookie = nativeSessionCookie(response) ?? cookie;
  const location = new URL(response.headers.get("location") ?? "/", config.wooCheckoutUrl);
  await response.body?.cancel();
  if (!updatedCookie || ![302, 303].includes(response.status) || location.origin !== new URL(config.wooCheckoutUrl).origin || location.pathname.replace(/\/$/, "") !== "/cart") {
    throw new CommerceError("Não foi possível adicionar o kit. Confira a disponibilidade dos itens.", 409);
  }
  const result = await fetchCart(undefined, "", undefined, updatedCookie);
  const count = chosen.reduce((sum, row) => sum + row.quantity, 0);
  if (result.cart.errors.length || result.cart.items_count !== original.cart.items_count + count ||
    original.cart.items.some(line => !result.cart.items.some(item => item.key === line.key && item.quantity >= line.quantity))) {
    throw new CommerceError("Não foi possível confirmar todos os componentes. Sua sacola foi preservada.", 409);
  }
  return result;
}

export async function mutateCart(action: CartAction, token?: string, baseline?: CartBaseline) {
  if (action.action === "add-kit") return addConfiguredKit(action, token, baseline);
  if (action.action === "restore-item") {
    const current = await fetchCart(token);
    baseline?.(current.cart);
    const existing = current.cart.items.find(item => item.id === action.id && !kitName(item));
    // Retrying after a lost response must not add the removed quantity twice.
    if (existing && existing.quantity >= action.quantity) return current;
    return existing
      ? fetchCart(current.token, "/update-item", { key: existing.key, quantity: action.quantity })
      : fetchCart(current.token, "/add-item", { id: action.id, quantity: action.quantity, ...(action.variation ? { variation: action.variation } : {}) });
  }
  if (action.action === "add-bundle") {
    const original = await fetchCart(token);
    baseline?.(original.cart);
    try {
      const result = await copyCart(original, action.items);
      if (result.cart.errors.length || !sameItems(result.cart, original.cart, action.items)) throw new CommerceError("Disponibilidade alterada.", 409);
      return result;
    } catch {
      // Work only on a fresh session. The browser keeps its original cookie
      // unless the entire bundle is confirmed; retries cannot duplicate half.
      throw new CommerceError("Não foi possível adicionar o ritual completo. Sua sacola foi preservada. Confira os produtos e tente novamente.", 409);
    }
  }
  const original = !token ? await fetchCart() : baseline ? await fetchCart(token).catch(() => undefined) : undefined;
  if (original) baseline?.(original.cart);
  const sessionToken = original?.token ?? token;
  const { action: operation, ...body } = action;
  const paths = { add: "add-item", update: "update-item", remove: "remove-item", "apply-coupon": "apply-coupon", "remove-coupon": "remove-coupon" };
  return fetchCart(sessionToken, `/${paths[operation]}`, body);
}

type CartAddition = { id: number; quantity: number; variation?: WooCart["items"][number]["variation"] };
function sameItems(actual: WooCart, original: WooCart, additions: CartAddition[] = []) {
  const counts = (items: CartAddition[]) => {
    const result = new Map<number, number>();
    for (const item of items) result.set(item.id, (result.get(item.id) ?? 0) + item.quantity);
    return [...result].sort(([a], [b]) => a - b);
  };
  return JSON.stringify(counts(actual.items)) === JSON.stringify(counts([...original.items, ...additions]));
}

async function copyCart(source: CartSession, additions: CartAddition[] = []) {
  // Re-adding a configured line by product ID loses its kit metadata and discount.
  const native = source.cart.items.some(kitName);
  const copy = native ? await cloneNativeCart(source) : await fetchCart();
  if (native && !additions.length) return { token: copy.token, cart: copy.cart };
  const cart = native ? { items: [], coupons: [] } : source.cart;
  const requests = [
    ...[...cart.items, ...additions].map(item => ({
      method: "POST", path: "/wc/store/v1/cart/add-item",
      headers: { "Cart-Token": copy.token },
      body: { id: item.id, quantity: item.quantity, ...(item.variation?.length ? { variation: item.variation } : {}) },
    })),
    ...cart.coupons.map(coupon => ({ method: "POST", path: "/wc/store/v1/cart/apply-coupon", headers: { "Cart-Token": copy.token }, body: { code: coupon.code } })),
  ];
  // Woo's documented batch endpoint keeps sequential cart writes in one
  // upstream round trip. Never parallelize writes to the same Woo session.
  const signal = AbortSignal.timeout(30_000);
  for (let index = 0; index < requests.length; index += 20) {
    const chunk = requests.slice(index, index + 20);
    const response = await fetch(`${config.wooStoreApiUrl}/batch`, {
      method: "POST", headers: { "Content-Type": "application/json", "Cart-Token": copy.token },
      body: JSON.stringify({ requests: chunk }), cache: "no-store", redirect: "error", signal,
    });
    const data = await response.json();
    if (!response.ok || !Array.isArray(data.responses) || data.responses.length !== chunk.length ||
      data.responses.some((entry: { status?: number }) => !entry || typeof entry.status !== "number" || entry.status < 200 || entry.status >= 300)) {
      throw new CommerceError("Não foi possível confirmar todos os itens. Sua sacola foi preservada. Tente novamente.", 409);
    }
  }
  return fetchCart(copy.token);
}

export function cartResponse(result: { cart: WooCart; token: string }, changes?: ReturnType<typeof import("./cart-measurement").cartChanges>) {
  const response = NextResponse.json({ cart: result.cart, changes }, { headers: privateHeaders });
  setCartToken(response, result.token);
  return response;
}

export function commerceError(error: unknown) {
  const status = error instanceof CartInputError ? 400 : error instanceof CommerceError ? error.status : 500;
  const response = NextResponse.json({ error: error instanceof CartInputError || error instanceof CommerceError ? error.message : "Não foi possível concluir. Tente novamente." }, { status, headers: privateHeaders });
  if (status === 401) response.cookies.delete(CART_COOKIE);
  return response;
}

export function checkoutUrl(token: string) {
  const url = new URL(config.wooCheckoutUrl);
  if (url.origin === new URL(config.siteUrl).origin) throw new CommerceError("Não foi possível abrir o pagamento. Tente novamente em instantes.", 503);
  url.searchParams.set("session", token);
  return url.toString();
}

// WooCommerce clones a guest session when opening ?session=. Reusing that same
// source after editing the cart would restore an old checkout. Each handoff gets
// a fresh source session, populated only from authoritative WooCommerce data.
export async function prepareCheckout(token: string, visits?: unknown, preference = "") {
  const original = await fetchCart(token);
  if (!original.cart.items.length) throw new CommerceError("Sua sacola está vazia.", 400);
  if (original.cart.errors.length) throw new CommerceError(plainText(original.cart.errors[0].message), 409);
  if (!original.cart.payment_methods.some((method) => method.startsWith("woo-pagarme-payments-"))) throw new CommerceError("O pagamento está temporariamente indisponível. Tente novamente em instantes.", 503);
  // Check destination before doing any work.
  checkoutUrl(original.token);
  const copy = await copyCart(original);
  if (copy.cart.errors.length || !sameItems(copy.cart, original.cart)) throw new CommerceError("A disponibilidade mudou. Confira os itens da sacola antes de continuar.", 409);
  // No address is collected in the frontend; shipping and payment discounts are
  // calculated by the existing checkout. Item totals must still agree.
  if (copy.cart.totals.total_items !== original.cart.totals.total_items || copy.cart.totals.total_discount !== original.cart.totals.total_discount) throw new CommerceError("O preço foi atualizado. Atualize a sacola e confira o novo total.", 409);
  if (visits && typeof visits === "object") {
    // Attach only to the validated checkout copy. Woo clones these session
    // fields on the existing handoff, including carts with native kit pricing.
    try {
      const response = await fetch(`${config.wooStoreApiUrl}/cart/extensions`, {
        method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(3000),
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Cart-Token": copy.token, Cookie: `ms_cookie_preferences=${preference}` },
        body: JSON.stringify({ namespace: "ms-order-attribution", data: visits }),
      });
      if (!response.ok) console.warn("WooCommerce attribution unavailable", response.status);
      await response.body?.cancel();
    } catch { console.warn("WooCommerce attribution unavailable"); }
  }
  return { ...copy, url: checkoutUrl(copy.token) };
}
