export class CartInputError extends Error {}

export type CartAction =
  | { action: "add-kit"; slug: string; id: number; selected: string[] }
  | { action: "add-bundle"; items: Array<{ id: number; quantity: number }> }
  | { action: "add" | "restore-item"; id: number; quantity: number; variation?: Array<{ attribute: string; value: string }> }
  | { action: "update"; key: string; quantity: number }
  | { action: "remove"; key: string }
  | { action: "apply-coupon" | "remove-coupon"; code: string };

const positiveInteger = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value > 0;

export function parseCartAction(input: unknown): CartAction {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new CartInputError("Não foi possível atualizar a sacola. Atualize a página e tente novamente.");
  const value = input as Record<string, unknown>;
  if (value.action === "add-kit") {
    if (!positiveInteger(value.id) || typeof value.slug !== "string" || !/^[a-z0-9_-]{1,160}$/.test(value.slug) ||
      !Array.isArray(value.selected) || value.selected.length > 100 ||
      value.selected.some(key => typeof key !== "string" || !/^[\w-]{1,60}$/.test(key)) ||
      new Set(value.selected).size !== value.selected.length) throw new CartInputError("Confira os itens escolhidos para o kit.");
    return { action: "add-kit", id: value.id as number, slug: value.slug, selected: value.selected };
  }
  if (value.action === "add-bundle") {
    if (!Array.isArray(value.items) || value.items.length !== 2) throw new CartInputError("Escolha os dois produtos do ritual.");
    const items = value.items.map((entry: unknown) => {
      if (!entry || typeof entry !== "object") throw new CartInputError("Escolha o produto novamente.");
      const item = entry as Record<string, unknown>;
      if (!positiveInteger(item.id) || !positiveInteger(item.quantity) || (item.quantity as number) > 20) throw new CartInputError("Confira os produtos e as quantidades escolhidas.");
      return { id: item.id as number, quantity: item.quantity as number };
    });
    if (items[0].id === items[1].id) throw new CartInputError("Escolha produtos diferentes para o ritual.");
    return { action: "add-bundle", items };
  }
  const quantity = value.quantity === undefined ? 1 : value.quantity;
  if (value.action === "add" || value.action === "restore-item" || value.action === "update") {
    if (!positiveInteger(quantity) || (quantity as number) > 9999) throw new CartInputError("Informe uma quantidade entre 1 e 9999.");
  }
  if (value.action === "add" || value.action === "restore-item") {
    if (!positiveInteger(value.id)) throw new CartInputError("Escolha o produto novamente.");
    let variation: Array<{ attribute: string; value: string }> | undefined;
    if (value.variation !== undefined) {
      if (!Array.isArray(value.variation) || value.variation.length > 20) throw new CartInputError("Escolha as opções do produto novamente.");
      variation = value.variation.map((entry: unknown) => {
        if (!entry || typeof entry !== "object") throw new CartInputError("Escolha a opção do produto novamente.");
        const option = entry as Record<string, unknown>;
        if (typeof option.attribute !== "string" || typeof option.value !== "string" || !option.attribute || !option.value || option.attribute.length > 100 || option.value.length > 200) throw new CartInputError("Selecione as opções do produto.");
        return { attribute: option.attribute, value: option.value };
      });
    }
    return { action: value.action, id: value.id as number, quantity: quantity as number, ...(variation ? { variation } : {}) };
  }
  if (value.action === "update" || value.action === "remove") {
    if (typeof value.key !== "string" || !/^[a-f0-9]{32}$/.test(value.key)) throw new CartInputError("Atualize a sacola e escolha o produto novamente.");
    return value.action === "remove" ? { action: "remove", key: value.key } : { action: "update", key: value.key, quantity: quantity as number };
  }
  if (value.action === "apply-coupon" || value.action === "remove-coupon") {
    if (typeof value.code !== "string" || !value.code.trim() || value.code.length > 100) throw new CartInputError("Informe um cupom válido.");
    return { action: value.action, code: value.code.trim() };
  }
  throw new CartInputError("Não foi possível atualizar a sacola. Atualize a página e tente novamente.");
}

export function isSameOrigin(request: Request, siteUrl: string) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site" || !origin || origin === "null") return false;
  // The browser sees the public storefront even when Next receives an internal URL.
  if (fetchSite === "same-origin") return true;
  const target = new URL(request.url);
  const host = request.headers.get("host");
  return origin === target.origin || origin === new URL(siteUrl).origin ||
    (host !== null && origin === `${target.protocol}//${host}`);
}

// Read with a limit even if Content-Length is missing or incorrect.
export async function readCartBody(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new CartInputError("Não foi possível enviar seus dados. Atualize a página e tente novamente.");
  const reader = request.body?.getReader();
  if (!reader) throw new CartInputError("Não foi possível enviar seus dados. Atualize a página e tente novamente.");
  let body = "";
  let size = 0;
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 8192) { await reader.cancel(); throw new CartInputError("Não foi possível enviar seus dados. Atualize a página e tente novamente."); }
    body += decoder.decode(value, { stream: true });
  }
  try { return JSON.parse(body + decoder.decode()); } catch { throw new CartInputError("Não foi possível enviar seus dados. Atualize a página e tente novamente."); }
}
