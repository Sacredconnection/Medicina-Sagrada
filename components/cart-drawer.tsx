"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type RefObject } from "react";
import { useCart } from "@/components/cart-provider";
import { CartUndo } from "@/components/cart-undo";
import { formatMoney } from "@/lib/cart-types";
import { plainText } from "@/lib/plain-text";
import { pathnameFromUrl } from "@/lib/url";

export function CartDrawer({ open, onClose, trigger }: { open: boolean; onClose: () => void; trigger: RefObject<HTMLElement | null> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { cart, busy, pendingAction, loading, error, mutate, checkout, refresh } = useCart();
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const previousFocus = trigger.current;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open, trigger]);
  const money = (value: string) => formatMoney(value, cart?.totals.currency_code, cart?.totals.currency_minor_unit);
  return <dialog ref={dialog} className="cart-drawer" aria-labelledby="cart-drawer-title" onCancel={onClose} onKeyDown={(event) => {
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [tabindex="0"]')).filter(element => element.getClientRects().length > 0);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }} onClick={(event) => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }}>
    <header className="cart-drawer-heading"><div><p className="eyebrow">Sua escolha</p><h2 id="cart-drawer-title">Minha sacola <small>({cart?.items_count ?? 0})</small></h2></div><button type="button" className="cart-drawer-close" aria-label="Fechar sacola" onClick={onClose}>×</button></header>
    <div className="cart-drawer-items" aria-busy={busy || loading}>
      {error ? <div className="commerce-error" role="alert"><p>{error}</p><button className="commerce-text-button" disabled={busy || loading} onClick={() => void refresh()}>Atualizar sacola</button></div> : null}
      {loading && !cart ? <p>Carregando sua sacola…</p> : null}
      <CartUndo />
      {cart?.items.length === 0 ? <p>Sua sacola está vazia. Continue explorando a loja.</p> : null}
      {cart?.items.map(item => <article className="cart-drawer-item" key={item.key}>
        {item.images[0] ? <Image src={item.images[0].thumbnail || item.images[0].src} alt="" width={88} height={88} /> : <span />}
        <div className="cart-drawer-item-details"><div className="cart-drawer-item-info"><h3><Link href={pathnameFromUrl(item.permalink)} onClick={onClose}>{plainText(item.name)}</Link></h3>
          {item.variation.length ? <p>{item.variation.map(option => `${plainText(option.attribute)}: ${plainText(option.value)}`).join(" · ")}</p> : null}
          <p className="cart-drawer-quantity-label" aria-live="polite">{pendingAction?.action === "update" && pendingAction.key === item.key ? "Atualizando quantidade…" : `Quantidade: ${item.quantity}`}</p></div>
          <div className="cart-drawer-item-actions">
          <div className="bag-quantity" aria-label={`Quantidade de ${plainText(item.name)}`}>
            <button type="button" disabled={busy || loading || !item.quantity_limits.editable || item.quantity - item.quantity_limits.multiple_of < item.quantity_limits.minimum} aria-label={`Diminuir quantidade de ${plainText(item.name)}`} onClick={() => void mutate({ action: "update", key: item.key, quantity: item.quantity - item.quantity_limits.multiple_of })}>−</button><span aria-live="polite">{item.quantity}</span>
            <button type="button" disabled={busy || loading || !item.quantity_limits.editable || item.quantity + item.quantity_limits.multiple_of > item.quantity_limits.maximum} aria-label={`Aumentar quantidade de ${plainText(item.name)}`} onClick={() => void mutate({ action: "update", key: item.key, quantity: item.quantity + item.quantity_limits.multiple_of })}>+</button>
          </div><strong className="cart-drawer-item-price">{money(item.totals.line_total)}</strong><br className="cart-drawer-item-break" />
          <button type="button" className="commerce-text-button" disabled={busy || loading} aria-label={`Remover ${plainText(item.name)}`} onClick={() => void mutate({ action: "remove", key: item.key })}>Remover</button>
          </div>
        </div>
      </article>)}
    </div>
    <footer className="cart-drawer-footer">
      {cart && cart.items.length > 0 ? <>
        <div className="cart-drawer-subtotal"><span>Produtos</span><strong>{money(cart.totals.total_items)}</strong></div>
        <p className="purchase-detail">Frete, descontos e total na sacola ou na finalização.</p>
        {cart.errors.map(entry => <p className="commerce-error" key={entry.code}>{plainText(entry.message)}</p>)}
        <button className="commerce-button" disabled={busy || loading || cart.errors.length > 0} onClick={() => void checkout()}>{pendingAction?.action === "checkout" ? "Preparando sua compra…" : "Continuar para pagamento →"}</button>
        <Link className="cart-drawer-cart-link" href="/cart/" onClick={onClose}>Ver minha sacola</Link>
      </> : null}
      <Link className="commerce-text-button" href="/" onClick={onClose}>Continuar comprando</Link>
    </footer>
  </dialog>;
}
