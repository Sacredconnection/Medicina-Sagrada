import assert from "node:assert/strict";
import test from "node:test";
import { cartChanges, cartMeasurement } from "../lib/cart-measurement.ts";
import { containerFor, publicLocation } from "../lib/storefront-analytics.ts";

test("preview never falls back to a live container", () => {
  for (const host of ["preview.medicinasagrada.com.br", "medicina-sagrada.vercel.app"]) {
    for (const id of [undefined, "GTM-5FMMXH5", "GTM-WQLD2FP", "GTM-LIVE"]) {
      assert.equal(containerFor(host, "GTM-LIVE", id), "");
    }
    assert.equal(containerFor(host, "GTM-LIVE", "GTM-QA"), "GTM-QA");
  }
  assert.equal(containerFor("checkout.medicinasagrada.com.br", "GTM-LIVE", "GTM-QA"), "");
  assert.equal(containerFor("medicinasagrada.com.br", "GTM-LIVE", "GTM-QA"), "GTM-LIVE");
});

test("private routes and parameters are excluded and public locations omit user input", () => {
  const origin = "https://preview.medicinasagrada.com.br";
  for (const path of ["/checkout/?session=test", "/account/", "/product/x/?token=test", "/?email=test", "/cart/?cep=00000000", "/lost-password/", "/wp-login.php"]) {
    assert.equal(publicLocation(new URL(path, origin)), "");
  }
  assert.equal(publicLocation(new URL("/busca/?s=foo%40example.test#address", origin)), origin + "/busca/");
});

test("confirmed kit lines, mixed cart and quantity changes use Woo discounts", () => {
  const line = (id, quantity, line_total) => ({ key: "line-" + id, name: "Product " + id, id, quantity, totals: { line_total }, item_data: [{key: "private", value: "never-forward"}] });
  const cart = (...items) => ({items, totals: {currency_code: "BRL", currency_minor_unit: 2}});
  const kit = cart(line(10, 1, "6000"), line(20, 1, "5061"));
  const mixed = cart(...kit.items, line(30, 1, "3000"));
  assert.equal(cartMeasurement(kit).value, 110.61);
  assert.equal(cartMeasurement(mixed).value, 140.61);
  const changes = cartChanges(kit, mixed);
  assert.deepEqual(changes.add_to_cart, { currency: "BRL", value: 30, items: [{item_id:"30",item_name:"Product 30",price:30,quantity:1}] });
  assert.deepEqual(cartChanges(mixed, kit).remove_from_cart, changes.add_to_cart);
  assert.equal(cartChanges(mixed, mixed).add_to_cart.items.length, 0);
  assert.equal(cartChanges(cart(line(30, 3, "9000")), cart(line(30, 2, "6000"))).remove_from_cart.value, 30);
  assert.equal(cartMeasurement(cart()).value, 0);
});
