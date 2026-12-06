"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Photo = { src: string; alt: string } | null;

export function EditorialPhotoPreview({ candidates, initial, fallback }: {
  candidates: string[]; initial: Photo; fallback: Photo;
}) {
  const [photo, setPhoto] = useState(initial);
  const query = new URLSearchParams(candidates.map(key => ["key", key])).toString();
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    let lastSrc: string | undefined;
    async function refresh() {
      try {
        const response = await fetch(`/api/dev/editorial-photo/?${query}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) return;
        const next: Photo = await response.json() ?? fallback;
        if (next && next.src !== lastSrc) {
          const image = new window.Image();
          image.src = next.src;
          await image.decode();
        }
        if (!controller.signal.aborted) {
          lastSrc = next?.src;
          setPhoto(current => current?.src === next?.src && current?.alt === next?.alt ? current : next);
        }
      } catch { /* Retry after an incomplete file save. */ }
      finally {
        if (!controller.signal.aborted) timer = window.setTimeout(refresh, 1200);
      }
    }
    void refresh();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query, fallback]);
  return photo && <figure className="product-editorial-photo">
    <Image unoptimized src={photo.src} alt={photo.alt} width={840} height={840} />
  </figure>;
}
