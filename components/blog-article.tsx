import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArticleContent } from "@/components/article-content";
import { ArticleActions } from "@/components/article-actions";
import { ArticleSidebar } from "@/components/article-sidebar";
import { getArticleCtaTheme } from "@/lib/article-cta";
import { articleReadingLayout, plainText } from "@/lib/html";
import type { WordPressContent } from "@/lib/types";
import { getNextPost } from "@/lib/wordpress";
import { pathnameFromUrl } from "@/lib/url";

export async function BlogArticle({ content, html }: { content: WordPressContent; html: string }) {
  const nextPost = await getNextPost(content.id).catch(() => null);
  const title = plainText(content.title.rendered);
  const reading = articleReadingLayout(html, content.excerpt.rendered);
  const category = content._embedded?.["wp:term"]?.flat().find(term => term.taxonomy === "category")?.name;
  const author = content._embedded?.author?.[0]?.name;
  const theme = getArticleCtaTheme(content);
  const image = content._embedded?.["wp:featuredmedia"]?.[0];
  const caption = plainText(image?.caption?.rendered ?? "");
  const minutes = Math.max(1, Math.ceil(plainText(html).split(/\s+/).filter(Boolean).length / 210));

  return <div className="blog-article-layout">
    <header className="blog-article-header">
      <div className="blog-article-title">
        {category && <p className="blog-article-category">{plainText(category)}</p>}
        <h1>{title}</h1>
        {reading.summary && <p className="blog-article-summary">{reading.summary}</p>}
        <div className="blog-article-byline">
          <div className="blog-article-meta">
            {author && <strong>{plainText(author)}</strong>}
            <time dateTime={content.date}>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(content.date))}</time>
            <span aria-hidden="true">•</span><span>{minutes} min de leitura</span>
          </div>
          <ArticleActions title={title} slug={content.slug} />
        </div>
      </div>
      {image?.source_url && <figure className="blog-article-hero">
        <Image src={image.source_url} alt={image.alt_text || ""} width={image.media_details?.width ?? 1600} height={image.media_details?.height ?? 900} sizes="(max-width: 1000px) 100vw, 960px" preload />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>}
    </header>
    <div className="blog-article-main" style={theme ? {
      "--article-cta-background": theme.accent,
      "--article-cta-ink": theme.foreground,
    } as CSSProperties : undefined}>
      <div className="blog-article-reading">
        {reading.sections.length > 0 && <nav className="article-index" aria-label="Nesta matéria">
          <strong>Nesta matéria</strong>
          <ul>{reading.sections.map(section => <li key={section.id} data-level={section.level}>
            <a href={`#${encodeURIComponent(section.id)}`}>{section.label}</a>
          </li>)}</ul>
        </nav>}
        <ArticleContent html={reading.html} />
      </div>
      <div className="article-end-actions">
        <ArticleActions title={title} slug={content.slug} />
      </div>
      <nav className="blog-article-footer" aria-label="Navegação entre matérias">
        <Link href="/blog/">Ver todas as matérias</Link>
        {nextPost && <Link href={pathnameFromUrl(nextPost.link)} rel="next">
          <span>Próxima matéria</span><strong>{plainText(nextPost.title.rendered)}</strong>
        </Link>}
      </nav>
    </div>
    <ArticleSidebar />
  </div>;
}
