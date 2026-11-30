"use client";

import { useEffect, useState, type RefObject } from "react";

export function useActiveHeading(items: readonly { id: string }[], navRef?: RefObject<HTMLElement | null>) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((heading): heading is HTMLElement => Boolean(heading));

    if (!headings.length) return;

    let frame = 0;
    const updateActiveHeading = () => {
      frame = 0;
      const activationLine = navRef?.current
        ? (Number.parseFloat(getComputedStyle(navRef.current).top) || 0) + 24
        : (Number.parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0) + 2;
      let nextActiveId = headings[0].id;

      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= activationLine) nextActiveId = heading.id;
        else break;
      }

      setActiveId((currentId) => currentId === nextActiveId ? currentId : nextActiveId);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveHeading);
    };

    updateActiveHeading();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [items, navRef]);

  return [activeId, setActiveId] as const;
}
