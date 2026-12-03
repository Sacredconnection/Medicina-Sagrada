import type { CartItem, WooCart } from "./cart-types";

export type MeasurementItem = { item_id: string; item_name: string; price?: number; quantity: number };
export type Ecommerce = { currency: string; value?: number; items: MeasurementItem[] };

// Use Woo line totals after discounts, excluding shipping and taxes.
function summarize(cart: WooCart, other?: WooCart): Ecommerce {
  const quantities = new Map(other?.items.map(line => [line.key, line.quantity]));
  const scale = 10 ** cart.totals.currency_minor_unit;
  const items: MeasurementItem[] = [];
  let amount = 0;
  for (const line of cart.items) {
    const quantity = line.quantity - (quantities.get(line.key) ?? 0);
    if (quantity <= 0) continue;
    const unitMinor = Number(line.totals.line_total) / line.quantity;
    items.push(cartItem(line, quantity, unitMinor / scale));
    amount += unitMinor * quantity;
  }
  return { currency: cart.totals.currency_code, value: Math.round(amount) / scale, items };
}

function cartItem(line: CartItem, quantity: number, price: number): MeasurementItem {
  return { item_id: String(line.id), item_name: line.name, price, quantity };
}

export const cartMeasurement = (cart: WooCart) => summarize(cart);
export function cartChanges(before: WooCart, after: WooCart) {
  return { add_to_cart: summarize(after, before), remove_from_cart: summarize(before, after) };
}
