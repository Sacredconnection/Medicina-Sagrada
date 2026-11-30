import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container content-page blog-page">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Blog" }]} />
      <header className="blog-header">
        <h1>Blog</h1>
        <p className="blog-description">Cultura, tradições e saberes da floresta.</p>
      </header>
      {children}
    </div>
  );
}
