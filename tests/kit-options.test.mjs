import assert from "node:assert/strict";
import test from "node:test";
import { parseKitForm } from "../lib/kit-form.ts";
import { kitTotal } from "../lib/kit-options.ts";
import { parseCartAction } from "../lib/cart-validation.ts";

const row = (key, fixed, price, extra = "") => `<div class="skb-kit-row ${extra}"><span class="skb-item-name">Item ${key}</span>
  <span class="skb-item-qty">1 un.</span><span class="skb-kit-price" data-price="${price}"></span>
  <input name="kit_${fixed ? "fixed" : "selected"}[]" value="${key}" checked></div>`;
const html = `<form class="skb-kit-form" data-discount-type="percent" data-discount-value="10">
  <input name="action" value="skb_add_kit_to_cart"><input name="kit_product_id" value="17"><input name="skb_nonce" value="fixture">
  ${row("k1", true, "100")}${row("k2", false, "22.90")}${row("k3", false, "76", "skb-unavailable")}</form>`;

test("preserva obrigatórios, opcionais, estoque e desconto do configurador", () => {
  const { options } = parseKitForm(html, 17);
  assert.equal(options.rows[0].fixed, true);
  assert.equal(options.rows[1].checked, true);
  assert.equal(options.rows[2].available, false);
  assert.equal(kitTotal(options, []), 9000);
  assert.equal(kitTotal(options, ["k2"]), 11061);
  assert.equal(kitTotal({ ...options, percent: false, discount: 200 }, []), 0);
});

test("distingue ficha comum, resposta incompleta e seleção inválida", () => {
  assert.equal(parseKitForm('<body class="postid-17"></body>', 17), null);
  assert.throws(() => parseKitForm("<html></html>", 17));
  assert.throws(() => parseKitForm(html, 42));
  const action = { action: "add-kit", id: 17, slug: "kit-fogo", selected: [] };
  assert.deepEqual(parseCartAction(action), action);
  assert.throws(() => parseCartAction({ ...action, slug: "outra/pagina" }));
  assert.throws(() => parseCartAction({ ...action, selected: ["k1", "k1"] }));
});
