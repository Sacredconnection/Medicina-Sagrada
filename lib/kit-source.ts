import { randomUUID } from "node:crypto";
import { config } from "./config";
import { parseKitForm } from "./kit-form";

// Use the public checkout origin for both the configurator and its native session.
export async function readKitForm(slug: string, id: number, cookie?: string, fresh = false) {
  if (!/^[\w-]+$/.test(slug)) throw new Error("Kit inválido.");
  const url = new URL("/product/" + slug + "/", config.wooCheckoutUrl);
  if (fresh) url.searchParams.set("_ms_kit", randomUUID());
  const response = await fetch(url, {
    ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: config.contentRevalidate, tags: ["woocommerce", "product:" + slug] } }),
    headers: cookie ? { Cookie: cookie } : {}, redirect: "error", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Não foi possível consultar os itens do kit.");
  return parseKitForm(await response.text(), id);
}
