"use client";

import { useEffect, useRef } from "react";

import { useActiveHeading } from "./use-active-heading";

type EditorialIndexItem = {
  id: string;
  label: string;
};

export function CategoryEditorialIndex({
  items,
  categoryName,
}: {
  items: EditorialIndexItem[];
  categoryName: string;
}) {
  const navRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useActiveHeading(items, navRef);

  useEffect(() => {
    const activeLink = navRef.current?.querySelector<HTMLElement>(`a[href="#${CSS.escape(activeId)}"]`);
    const list = activeLink?.closest("ol");
    if (!activeLink || !list) return;

    const linkRect = activeLink.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    if (linkRect.top < listRect.top) list.scrollTop -= listRect.top - linkRect.top;
    else if (linkRect.bottom > listRect.bottom) list.scrollTop += linkRect.bottom - listRect.bottom;
  }, [activeId]);

  return (
    <nav ref={navRef} className="category-editorial-index" aria-label={`Índice do conteúdo de ${categoryName}`}>
      <p>Neste conteúdo</p>
      <ol>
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
    </nav>
  );
}
