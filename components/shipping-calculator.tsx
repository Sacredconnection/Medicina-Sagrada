"use client";

import { useEffect, useId, useRef, useState } from "react";
import { parseShippingInput, type ShippingEstimate } from "@/lib/shipping-validation";

class ShippingRequestError extends Error {}

export function ShippingCalculator({ productId, quantity, blockReason }: { productId?: number; quantity: number; blockReason: string | null }) {
  const id = useId();
  const [postcode, setPostcode] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ key: string; data?: ShippingEstimate; error?: string } | null>(null);
  const controller = useRef<AbortController | null>(null);
  const key = `${productId}:${quantity}:${postcode}`;
  const current = !blockReason && result?.key === key ? result : null;
  useEffect(() => () => controller.current?.abort(), []);

  return <section className="shipping-calculator" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>Calcule o frete e o prazo</h2>
    <form onSubmit={async (event) => {
      event.preventDefault();
      if (busy || blockReason) return;
      setResult(null);
      let input;
      try { input = parseShippingInput({ productId, quantity, postcode }); }
      catch (error) { setResult({ key, error: error instanceof Error ? error.message : "Confira o CEP." }); return; }
      controller.current?.abort();
      const request = new AbortController(); controller.current = request;
      setBusy(true);
      try {
        const response = await fetch("/api/shipping/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input), signal: request.signal });
        const data = await response.json();
        if (!response.ok) throw new ShippingRequestError(data.error || "Não foi possível consultar o frete. Tente novamente em instantes.");
        setResult({ key, data });
      } catch (error) { if (!request.signal.aborted) setResult({ key, error: error instanceof ShippingRequestError ? error.message : "Não foi possível consultar o frete. Tente novamente em instantes." }); }
      finally { if (!request.signal.aborted) setBusy(false); }
    }}>
      <label htmlFor={`${id}-cep`}>CEP de entrega</label>
      <div className="shipping-input-row">
        <input id={`${id}-cep`} name="postcode" inputMode="numeric" autoComplete="postal-code" maxLength={9} placeholder="00000-000" value={postcode} aria-describedby={`${id}-help`} onChange={(event) => { setPostcode(event.target.value.replace(/\D/g, "").slice(0,8).replace(/^(\d{5})(\d)/, "$1-$2")); setResult(null); }} />
        <button className="commerce-button" type="submit" aria-describedby={`${id}-help`} disabled={busy || Boolean(blockReason)}>{busy ? "Calculando…" : "Calcular"}</button>
      </div>
      <p id={`${id}-help`} className="shipping-help">{blockReason ?? "Para este produto e a quantidade selecionada."}</p>
    </form>
    <div aria-live="polite" aria-busy={busy}>
      {current?.error ? <p className="commerce-error" role="alert">{current.error}</p> : null}
      {current?.data ? <>
        <p className="shipping-destination">Entrega para {postcode}</p>
        {current.data.quotes.length ? <ul className="shipping-results">{current.data.quotes.map((quote, index) => <li key={`${quote.name}-${index}`}>
          <div><strong>{quote.name}</strong><span>{quote.deliveryTime || "Prazo informado na finalização"}</span>{quote.observations ? <small>{quote.observations}</small> : null}</div><strong>{quote.price}</strong>
        </li>)}</ul> : <p>Não encontramos opções de entrega para este CEP. Confira o endereço ou consulte ao finalizar a compra.</p>}
        <p className="shipping-help">Estimativa de entrega após a postagem. Valor e prazo serão confirmados com o endereço completo e todos os itens na finalização.</p>
      </> : null}
    </div>
  </section>;
}
