import { parseDocument } from "htmlparser2";
import { findAll, findOne, textContent } from "domutils";
import type { KitOptions } from "./kit-options";
export function parseKitForm(html: string, id: number) {
  const hasClass = (classes: string | undefined, name: string) => classes?.split(/\s+/).includes(name) ?? false;
  const root = parseDocument(html).children;
  const form = findOne(el => el.name === "form" && hasClass(el.attribs.class, "skb-kit-form"), root);
  if (!form) {
    if (!findOne(el => hasClass(el.attribs.class, "postid-" + id), root)) throw new Error("Ficha do kit indisponível.");
    return null;
  }
  const field = (name: string) => findOne(el => el.name === "input" && el.attribs.name === name, form.children)?.attribs.value;
  const nonce = field("skb_nonce");
  if (!nonce || field("action") !== "skb_add_kit_to_cart" || Number(field("kit_product_id")) !== id) throw new Error("Formulário do kit inválido.");
  const rows = findAll(el => hasClass(el.attribs.class, "skb-kit-row"), form.children).map(row => {
    const pick = (name: string) => findOne(el => hasClass(el.attribs.class, name), row.children);
    const input = findOne(el => el.name === "input" && ["kit_fixed[]", "kit_selected[]"].includes(el.attribs.name), row.children);
    const name = textContent(pick("skb-item-name") ?? []).trim();
    const quantity = Number.parseInt(textContent(pick("skb-item-qty") ?? []), 10);
    const cents = Math.round(Number(pick("skb-kit-price")?.attribs["data-price"]) * 100);
    if (!name || !input?.attribs.value || !Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(cents) || cents < 0) throw new Error("Componente do kit inválido.");
    return { key: input.attribs.value, name, quantity, cents, fixed: input.attribs.name === "kit_fixed[]",
      checked: "checked" in input.attribs, available: !hasClass(row.attribs.class, "skb-unavailable") && !("disabled" in input.attribs) };
  });
  const discount = Number(form.attribs["data-discount-value"] || 0);
  if (!rows.length || !Number.isFinite(discount) || discount < 0) throw new Error("Configuração do kit inválida.");
  const options: KitOptions = { rows, discount, percent: form.attribs["data-discount-type"] === "percent" };
  return { options, nonce };
}
