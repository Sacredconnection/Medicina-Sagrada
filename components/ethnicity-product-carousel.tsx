"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function EthnicityProductCarousel({ name, accent, children }: { name: string; accent: string; children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      setCanGoBack(track.scrollLeft > 1);
      setCanGoForward(track.scrollLeft < track.scrollWidth - track.clientWidth - 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
    };
  }, [children]);

  function move(direction: number) {
    const track = trackRef.current;
    const firstCard = track?.firstElementChild;
    if (!track || !firstCard) return;
    const stride = firstCard.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    const cardsPerPage = Math.max(1, Math.floor(track.clientWidth / stride));
    track.scrollBy({ left: direction * cardsPerPage * stride });
  }

  return (
    <section id="mesma-etnia" className="related-products same-ethnicity-products" aria-labelledby="same-ethnicity-title" aria-roledescription="carrossel" tabIndex={-1}>
      <h2 id="same-ethnicity-title">Mais da linha <span style={{ color: accent }}>{name}</span></h2>
      {(canGoBack || canGoForward) && (
        <div className="ethnicity-carousel-controls">
          {[-1, 1].map(direction => (
            <button key={direction} type="button" aria-controls="same-ethnicity-track"
              aria-label={direction < 0 ? "Ver produtos anteriores" : "Ver próximos produtos"}
              disabled={direction < 0 ? !canGoBack : !canGoForward} onClick={() => move(direction)}>
              <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d={direction < 0 ? "m12 4-6 6 6 6" : "m8 4 6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
      )}
      <ul ref={trackRef} id="same-ethnicity-track" className="ethnicity-product-track">
        {children}
      </ul>
    </section>
  );
}
