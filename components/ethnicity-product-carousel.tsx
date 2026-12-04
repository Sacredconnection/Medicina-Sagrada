"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export function EthnicityProductCarousel({ name, accent, children }: { name: string; accent: string; children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; scrollLeft: number } | null>(null);
  const suppressClick = useRef(false);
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

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    suppressClick.current = false;
    const track = event.currentTarget;
    if (event.pointerType !== "mouse") {
      delete track.dataset.mouseScroll;
      return;
    }
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || track.scrollWidth <= track.clientWidth) return;
    // Leave scrollbar clicks to the browser.
    if (event.clientY >= track.getBoundingClientRect().top + track.clientHeight) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, scrollLeft: track.scrollLeft };
    // Capture on the original target so a stationary click still activates its link.
    (event.target as Element).setPointerCapture(event.pointerId);
  }

  function dragTrack(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    if (Math.max(Math.abs(distance), Math.abs(event.clientY - start.y)) >= 6) suppressClick.current = true;
    const track = event.currentTarget;
    if (!track.dataset.dragging && Math.abs(distance) < 6) return;
    // Restoring touch snap on mouseup would undo short mouse drags.
    track.dataset.mouseScroll = "true";
    track.dataset.dragging = "true";
    track.scrollTo({ left: start.scrollLeft - distance, behavior: "instant" });
  }

  function finishDrag(event: PointerEvent<HTMLUListElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function navigateCards(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const cards = Array.from(trackRef.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);
    if (!cards.length) return;
    const index = cards.findIndex(card => card.contains(event.target as Node));
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = Math.min(index + 1, cards.length - 1); break;
      case "ArrowLeft": next = Math.max(index - 1, 0); break;
      case "Home": next = 0; break;
      case "End": next = cards.length - 1; break;
      default: return;
    }
    event.preventDefault();
    cards[next].focus({ preventScroll: true });
    cards[next].scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <section id="mesma-etnia" className="related-products same-ethnicity-products" aria-labelledby="same-ethnicity-title" aria-roledescription="carrossel" tabIndex={-1} onKeyDown={navigateCards}>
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
      <ul ref={trackRef} id="same-ethnicity-track" className="ethnicity-product-track"
        data-scrollable={canGoBack || canGoForward}
        onPointerDown={startDrag} onPointerMove={dragTrack} onPointerUp={finishDrag}
        onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
        onDragStart={event => { if (drag.current) event.preventDefault(); }}
        onClickCapture={event => {
          if (suppressClick.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}>
        {children}
      </ul>
    </section>
  );
}
