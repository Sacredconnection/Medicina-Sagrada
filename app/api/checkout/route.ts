import { limitRequest } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { cookiePreference } from "@/lib/cookie-consent";
import { isSameOrigin, readCartBody } from "@/lib/cart-validation";
import { CommerceError, commerceError, prepareCheckout, privateHeaders, readCartToken, setCartToken } from "@/lib/commerce";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  const limited = await limitRequest(request, "checkout");
  if (limited) return limited;
  if (!isSameOrigin(request, config.siteUrl)) return NextResponse.json({ error: "Atualize a página da loja e tente novamente." }, { status: 403, headers: privateHeaders });
  try {
    const token = await readCartToken();
    if (!token) throw new CommerceError("Adicione um produto à sacola para continuar.", 400);
    const body = request.body ? await readCartBody(request).catch(() => null) : null;
    const visits = body && typeof body === "object" && "visits" in body ? body.visits : undefined;
    const preference = cookiePreference(request.headers.get("cookie") ?? "");
    const result = await prepareCheckout(token, preference[3] === "1" ? visits : undefined, preference);
    const response = NextResponse.json({ url: result.url }, { headers: privateHeaders });
    setCartToken(response, result.token);
    return response;
  } catch (error) { return commerceError(error); }
}
