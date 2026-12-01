"use client";

import { useEffect, useRef } from "react";

import { useActiveHeading } from "./use-active-heading";

type EditorialIndexItem = {
  id: string;
  label: string;
};

export function SectionIndex({
  items,
  title,
  label,
}: {
  items: readonly EditorialIndexItem[];
  title: string;
  label: string;
}) {
  const navRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useActiveHeading(items);

  useEffect(() => {
    const activeLink = navRef.current?.querySelector<HTMLElement>(`a[href="#${CSS.escape(activeId)}"]`);
    const list = activeLink?.closest("ol");
    if (!activeLink || !list) return;

    const linkRect = activeLink.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    if (linkRect.top < listRect.top) list.scrollTop -= listRect.top - linkRect.top;
    else if (linkRect.bottom > listRect.bottom) list.scrollTop += linkRect.bottom - listRect.bottom;
  }, [activeId]);

  const links = (
    <ol className="section-index-links">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={activeId === item.id ? "location" : undefined}
            onClick={() => setActiveId(item.id)}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <nav ref={navRef} className="section-index-desktop" aria-label={label}>
        <h2>{title}</h2>
        {links}
      </nav>
      <details className="section-index-mobile">
        <summary>{title}</summary>
        <nav aria-label={label}>{links}</nav>
      </details>
    </>
  );
}
