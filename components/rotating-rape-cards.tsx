"use client";

import { useEffect, useState, type ReactNode } from "react";

const storageKey = "medicina-sagrada:rapes-selecionados:proximo";
let nextInMemory: number | undefined;

export function RotatingRapeCards({ ids, cards, limit }: {
  ids: number[];
  cards: ReactNode[];
  limit: number;
}) {
  const [start, setStart] = useState(0);
  const pool = ids.join(",");

  useEffect(() => {
    const keys = pool.split(",").map(Number);
    function rotate() {
      let next = nextInMemory;
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored !== null) next = Number(stored);
      } catch { /* Use the in-memory cursor when storage is unavailable. */ }
      const index = Math.max(0, keys.indexOf(next ?? -1));
      setStart(index);
      const step = keys.length <= limit ? 1 : limit;
      nextInMemory = keys[(index + step) % keys.length];
      try {
        localStorage.setItem(storageKey, String(nextInMemory));
      } catch { /* The in-memory cursor still advances on navigation. */ }
    }
    const frame = requestAnimationFrame(rotate);
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) rotate(); };
    window.addEventListener("pageshow", onShow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", onShow);
    };
  }, [pool, limit]);

  return Array.from({ length: Math.min(cards.length, limit) }, (_, offset) =>
    cards[(start + offset) % cards.length]
  );
}
