import { limitRequest } from "@/lib/rate-limit";
import { cartChanges } from "@/lib/cart-measurement";
import type { WooCart } from "@/lib/cart-types";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { isSameOrigin, parseCartAction, readCartBody } from "@/lib/cart-validation";
import { cartResponse, commerceError, fetchCart, mutateCart, privateHeaders, readCartToken } from "@/lib/commerce";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const limited = await limitRequest(request, "cartRead");
  if (limited) return limited;
  try { return cartResponse(await fetchCart(await readCartToken())); }
  catch (error) { return commerceError(error); }
}

export async function POST(request: Request) {
  const limited = await limitRequest(request, "cartWrite");
  if (limited) return limited;
  if (!isSameOrigin(request, config.siteUrl)) return NextResponse.json({ error: "Atualize a página da loja e tente novamente." }, { status: 403, headers: privateHeaders });
  try {
    const action = parseCartAction(await readCartBody(request));
    let before: WooCart | undefined;
    const measure = request.headers.get("X-MS-Cart-Changes") === "1" && !action.action.endsWith("coupon");
    const result = await mutateCart(action, await readCartToken(), measure ? cart => { before = cart; } : undefined);
    return cartResponse(result, before && !result.cart.errors.length ? cartChanges(before, result.cart) : undefined);
  }
  catch (error) { return commerceError(error); }
}
