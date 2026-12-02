import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArticleContent } from "@/components/article-content";
import { ArticleSidebar } from "@/components/article-sidebar";
import { getArticleCtaTheme } from "@/lib/article-cta";
import { cleanHtml, plainText } from "@/lib/html";
import type { WordPressContent } from "@/lib/types";
import { getNextPostLink } from "@/lib/wordpress";
import { pathnameFromUrl } from "@/lib/url";

export async function BlogArticle({ content, html }: { content: WordPressContent; html: string }) {
  const nextLink = await getNextPostLink(content.id).catch(() => null);
  const title = plainText(content.title.rendered);
  const theme = getArticleCtaTheme(content);
  const image = content._embedded?.["wp:featuredmedia"]?.[0];
  const minutes = Math.max(1, Math.ceil(plainText(html).split(/\s+/).filter(Boolean).length / 210));

  return <div className="blog-article-layout">
    <div className="blog-article-main" style={theme ? {
      "--article-cta-background": theme.accent,
      "--article-cta-ink": theme.foreground,
    } as CSSProperties : undefined}>
      {image?.source_url ? <figure className="blog-article-hero">
        <Image src={image.source_url} alt={image.alt_text || title} width={image.media_details?.width ?? 1600} height={image.media_details?.height ?? 900} sizes="(max-width: 1000px) 100vw, 960px" priority />
      </figure> : null}
      <header className="article-header blog-article-header">
        <h1>{title}</h1>
        <div className="blog-article-meta">
          <time dateTime={content.date}>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(content.date))}</time>
          <span aria-hidden="true">•</span><span>{minutes} min de leitura</span>
        </div>
      </header>
      <ArticleContent html={cleanHtml(html)} />
      <nav className="blog-article-footer" aria-label="Navegação entre matérias">
        <Link href="/blog/">Ver todas as matérias</Link>
        {nextLink && <Link href={pathnameFromUrl(nextLink)} rel="next">Próxima matéria <span aria-hidden="true">→</span></Link>}
      </nav>
    </div>
    <ArticleSidebar />
  </div>;
}
