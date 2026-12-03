"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { PurchaseBar } from "@/components/product-purchase-controls";
import { kitTotal, type KitOptions } from "@/lib/kit-options";
import { formatMoney } from "@/lib/cart-types";
import styles from "./kit-purchase.module.css";

export function KitPurchase({ id, slug, name, options, available }: {
  id: number; slug: string; name: string; options: KitOptions; available: boolean;
}) {
  const [selected, setSelected] = useState(() => options.rows.filter(row => !row.fixed && row.checked && row.available).map(row => row.key));
  const { mutate, busy, loading, error } = useCart();
  const total = formatMoney(String(kitTotal(options, selected)));
  const soldOut = !available || options.rows.some(row => row.fixed && !row.available);
  const empty = !selected.length && !options.rows.some(row => row.fixed);

  return <form className="purchase-panel" onSubmit={event => {
    event.preventDefault();
    if (!soldOut && !empty && !busy && !loading) void mutate({ action: "add-kit", id, slug, selected });
  }}>
    <fieldset className={styles.options} disabled={busy}>
      <legend>Monte seu kit</legend>
      {options.rows.map(row => <label key={row.key} className={styles.row}>
        <input type="checkbox" checked={row.fixed || selected.includes(row.key)} disabled={row.fixed || !row.available || soldOut}
          onChange={event => setSelected(event.target.checked ? [...selected, row.key] : selected.filter(key => key !== row.key))} />
        <span><strong>{row.name}</strong><small>{row.quantity} un. · {row.fixed ? "Incluso" : "Opcional"}{!row.available && " · Esgotado"}</small></span>
        <span>{formatMoney(String(row.cents))}</span>
      </label>)}
    </fieldset>
    {options.discount > 0 && <p>Desconto do kit de {options.percent ? options.discount + "%" : formatMoney(String(Math.round(options.discount * 100)))}</p>}
    <div className="purchase-total" aria-live="polite"><span>Total do kit</span><strong>{total}</strong></div>
    <PurchaseBar name={name} total={total}><button type="submit" className="commerce-button" disabled={busy || loading || soldOut || empty}>
      {soldOut ? "Kit indisponível" : busy ? "Atualizando…" : "Adicionar kit à sacola"}
    </button></PurchaseBar>
    {error && <p className="commerce-error" role="alert">{error}</p>}
    <p className="purchase-detail">Frete calculado no checkout para os itens escolhidos.</p>
  </form>;
}
