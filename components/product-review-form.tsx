"use client";

import { useEffect, useState } from "react";

export function ProductReviewForm({ reviewUrl }: { reviewUrl: string }) {
  const [label, setLabel] = useState("Continuar para avaliar");
  useEffect(() => {
    let pending: AbortController | undefined;
    async function refresh() {
      pending?.abort();
      const request = new AbortController();
      pending = request;
      try {
        const response = await fetch("/account/session/", { method: "HEAD", cache: "no-store", signal: request.signal });
        if (!request.signal.aborted) {
          setLabel(response.status === 204 ? "Avaliar produto" : response.status === 401 ? "Faça login para avaliar" : "Continuar para avaliar");
        }
      } catch {
        if (!request.signal.aborted) setLabel("Continuar para avaliar");
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      pending?.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  return <div className="review-compose">
    <div className="review-form">
      <span className="review-stars" aria-hidden="true">★★★★★</span>
      <h3>Compartilhe sua experiência</h3>
      <p>Sua avaliação ajuda outras pessoas a conhecer o produto. Você continuará na página deste produto na loja, onde poderá entrar na sua conta e avaliar sua compra.</p>
      <a className="commerce-button" href={reviewUrl}>{label}</a>
    </div>
  </div>;
}
