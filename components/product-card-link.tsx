"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

export function ProductCardLink({ href, children }: { href: string; children: ReactNode }) {
  const [prefetchHref, setPrefetchHref] = useState("");
  const prepare = () => setPrefetchHref(href);
  return <Link className="product-card-link" href={href} prefetch={prefetchHref === href}
    onMouseEnter={prepare} onFocus={prepare} onTouchStart={prepare}>
    {children}
  </Link>;
}
