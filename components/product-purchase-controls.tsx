"use client";

import { RecessShippingNotice } from "@/components/recess-shipping-notice";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ShippingCalculator } from "@/components/shipping-calculator";
import { useCart } from "@/components/cart-provider";
import { useProductVariation } from "@/components/product-variation-provider";
import { PurchasePrice } from "@/components/purchase-price";
import { formatMoney } from "@/lib/cart-types";
import { supportWhatsAppUrl } from "@/lib/contact";
import type { PurchasePrice as Price } from "@/lib/purchase-price";
import type { WooProduct } from "@/lib/types";

export type ProductPurchaseProps = { product: WooProduct; variants: WooProduct[]; originalUrl: string };

export function PurchaseBar({ name, total, children }: { name: string; total?: string; children: ReactNode }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [floating, setFloating] = useState(false);

  useEffect(() => {
    const target = anchor.current;
    if (!target) return;
    const header = document.querySelector(".site-header");
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      const top = header?.getBoundingClientRect().height ?? 0;
      observer = new IntersectionObserver(([entry]) => setFloating(entry.intersectionRatio < 0.5), {
        rootMargin: `-${top}px 0px 0px 0px`,
        threshold: 0.5,
      });
      observer.observe(target!);
    }
    observe();
    const resize = new ResizeObserver(observe);
    if (header) resize.observe(header);
    return () => { observer.disconnect(); resize.disconnect(); };
  }, []);

  return <div ref={anchor} className="purchase-anchor"><div className={floating ? "purchase-bar" : "purchase-inline"}>
    <div className={floating ? "container purchase-bar-inner" : undefined}>
    {floating && <div className="purchase-bar-summary"><span>{name}</span>{total && <strong>{total}</strong>}</div>}
    {children}
  </div></div></div>;
}

export function ProductPurchaseControls({ product, variants, originalUrl, prices }: ProductPurchaseProps & { prices: Record<number, Price | null> }) {
  const { mutate, busy, loading, error } = useCart();
  const { setVariation } = useProductVariation();
  const [selection, setSelection] = useState("");
  const [quantityInput, setQuantityInput] = useState(String(product.type === "variable" ? 1 : product.add_to_cart?.minimum ?? 1));
  const quantityHelpId = useId();
  const [added, setAdded] = useState(false);
  const optionsRef = useRef<HTMLFieldSetElement>(null);
  const variable = product.type === "variable";
  const selected = variable ? variants.find((variant) => String(variant.id) === selection) : product;
  const selectedPrice = selected ? prices[selected.id] : null;
  const weightOptions = variable && variants.every(variant => /^peso\s*:/i.test(variant.variation ?? "") || product.variations?.find(entry => entry.id === variant.id)?.attributes.every(attribute => attribute.name.toLowerCase() === "peso"));
  const purchasable = selected?.is_purchasable !== false && selected?.is_in_stock !== false;
  const minimum = selected?.add_to_cart?.minimum ?? 1;
  const maximum = Math.min(selected?.add_to_cart?.maximum ?? 9999, 9999);
  const step = selected?.add_to_cart?.multiple_of ?? 1;
  const quantity = Number(quantityInput);
  const validQuantity = quantityInput !== "" && Number.isInteger(quantity) && quantity >= minimum && quantity <= maximum && (quantity - minimum) % step === 0;
  const total = selected && selectedPrice && validQuantity ? formatMoney(String(Number(selectedPrice.amount) * quantity), selected.prices.currency_code, selected.prices.currency_minor_unit) : "—";

  if (!["simple", "variable", "variation"].includes(product.type) || (variable && !variants.length)) {
    return <div className="purchase-panel"><p>Confira as opções disponíveis para este produto.</p><RecessShippingNotice /><PurchaseBar name={product.name}><a className="commerce-button" href={originalUrl}>Escolher na loja</a></PurchaseBar></div>;
  }

  const needsOption = variable && !selected;
  const hasOption = variants.some(variant => variant.is_in_stock !== false && (variant.is_purchasable !== false || !prices[variant.id]));
  const unavailable = needsOption ? !hasOption : !purchasable;

  const displayedProduct = selected ?? product;
  function shippingBlockReason() {
    if (!selected) {
      const hasAvailableOption = variants.some(variant => variant.is_in_stock !== false && variant.is_purchasable !== false);
      return hasAvailableOption
        ? "Selecione uma opção do produto para calcular o frete."
        : "O frete está indisponível porque nenhuma opção está disponível para compra.";
    }
    if (selected.is_in_stock === false) return "O frete está indisponível porque o produto está esgotado.";
    if (!purchasable) return "O frete está indisponível porque este item não está disponível para compra.";
    if (!validQuantity) return "Informe uma quantidade válida no campo Quantidade para calcular o frete.";
    return null;
  }
  const displayedPrice = prices[displayedProduct.id];
  const attributes = product.variations?.find(entry => entry.id === displayedProduct.id)?.attributes;
  const option = attributes?.map(attr => `${attr.name}: ${attr.value}`).join(", ") || displayedProduct.variation;
  const inquiry = `Olá! Gostaria de consultar o preço de ${product.name}${option ? ` (${option})` : ""}. Referência: ${displayedProduct.id}.`;

  return <><div className="purchase-price" aria-live="polite">
    {displayedPrice ? <PurchasePrice price={displayedPrice} currency={displayedProduct.prices} /> :
      <a className="commerce-text-button" href={`${supportWhatsAppUrl}?text=${encodeURIComponent(inquiry)}`}>Consultar preço pelo WhatsApp</a>}
    <span className={`purchase-stock${displayedProduct.is_in_stock === false ? " is-unavailable" : ""}`}>{displayedProduct.is_in_stock === false ? "Indisponível" : "Em estoque"}</span>{variable && !selected ? <p className="purchase-detail">Selecione uma opção para ver o preço exato.</p> : null}</div><form className="purchase-panel" onSubmit={async (event) => {
    event.preventDefault();
    if (!selected || !selectedPrice || !purchasable || !validQuantity) return;
    setAdded(false);
    if (await mutate({ action: "add", id: selected.id, quantity })) setAdded(true);
  }}>
    <div className="purchase-fields">
    {variable ? <fieldset ref={optionsRef} className="purchase-option" disabled={busy}>
      <legend>{weightOptions ? "Escolha o peso" : "Escolha uma opção"}</legend>
      <div className="purchase-swatches">
        {variants.map((variant) => <label key={variant.id} className="purchase-swatch">
          <input type="radio" name="product-variation" required value={variant.id} checked={selection === String(variant.id)} disabled={variant.is_in_stock === false || (variant.is_purchasable === false && Boolean(prices[variant.id]))} onChange={() => {
            setSelection(String(variant.id));
            setVariation({ id: variant.id, image: variant.images?.[0] });
            setQuantityInput(String(variant.add_to_cart?.minimum ?? 1));
            setAdded(false);
          }} />
          <span className="purchase-swatch-content">
            <span className="purchase-swatch-heading"><strong>{(product.variations?.find((entry) => entry.id === variant.id)?.attributes.map((attr) => attr.value).join(" / ") || variant.variation || variant.name).replace(/^Peso:\s*/i, "").replace(/^(\d+(?:[.,]\d+)?)\s*(g|kg|mg)$/i, "$1 $2")}</strong><span className="purchase-swatch-check" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m4 8 3 3 5-6" /></svg></span></span>
            {variant.is_in_stock === false ? <span className="purchase-swatch-unavailable">Esgotado</span> : !prices[variant.id] ? <span>Preço sob consulta</span> : variant.is_purchasable === false ? <span className="purchase-swatch-unavailable">Indisponível</span> : <PurchasePrice price={prices[variant.id]} currency={variant.prices} compact />}
          </span>
        </label>)}
      </div>
    </fieldset> : null}
      <div className="purchase-quantity-row"><label className="commerce-field purchase-quantity">Quantidade
        <input type="number" inputMode="numeric" min={minimum} max={maximum} step={step} required value={quantityInput}
          aria-invalid={!validQuantity || undefined} aria-describedby={validQuantity ? undefined : quantityHelpId}
          disabled={busy || !purchasable} onChange={(event) => { setQuantityInput(event.target.value); setAdded(false); }} />
      </label><div className="purchase-total" aria-live="polite"><span>Total do produto</span><strong>{total}</strong></div></div>
      {!validQuantity && <p className="commerce-error" id={quantityHelpId} role="status">
        {minimum === maximum ? `Informe a quantidade permitida: ${minimum}.` : `Informe uma quantidade inteira de ${minimum} a ${maximum}.`}
        {step > 1 && minimum < maximum ? ` Comece em ${minimum} e aumente de ${step} em ${step}.` : ""}
      </p>}
    </div>
    <RecessShippingNotice />
    <PurchaseBar name={product.name} total={total === "—" ? undefined : total}>
      {needsOption && !unavailable ? <button type="button" className="commerce-button" disabled={busy} onClick={() => {
        optionsRef.current?.scrollIntoView({ block: "center" });
        optionsRef.current?.querySelector<HTMLInputElement>("input:enabled")?.focus({ preventScroll: true });
      }}>{weightOptions ? "Escolher peso" : "Escolher opção"}</button> :
        <button className="commerce-button" disabled={busy || loading || !selectedPrice || unavailable || !validQuantity} type="submit">{busy ? "Atualizando…" : unavailable ? "Produto indisponível" : "Adicionar à sacola"}</button>}
    </PurchaseBar>
    <p className="purchase-detail">Frete e condições de pagamento na finalização.</p>
    {error ? <p className="commerce-error" role="alert">{error}</p> : null}
    {added ? <p className="commerce-success" role="status">Produto adicionado. <Link href="/cart/">Ver minha sacola →</Link></p> : null}
  </form><details className="product-delivery"><summary><span>Calcule o frete e o prazo<small>Informe seu CEP de entrega</small></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ShippingCalculator productId={selected?.id} quantity={quantity} blockReason={shippingBlockReason()} /></details></>;
}
