import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import Image from "next/image";
import { ProductImage } from "@/components/product-image";
import { homeCategories } from "@/lib/home-content";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Catalog } from "@/components/catalog";
import { ExpandableDescription } from "@/components/expandable-description";
import { OtherEthnicityProducts } from "@/components/other-ethnicity-products";
import { parseCatalogQuery, catalogSearch, type SearchValues } from "@/lib/catalog-query";
import { canonicalizeEthnicityNames, getEthnicityTheme } from "@/lib/ethnicity-colors";
import { RichText } from "@/components/rich-text";
import { getCategoryContent } from "@/lib/category-content";
import { getCategoryDescription } from "@/lib/category-descriptions";
import { internationalPartnerCards } from "@/lib/category-editorial";
import { CategoryEditorial } from "@/components/category-editorial";
import { CategoryRecommendations } from "@/components/category-recommendations";
import { getEthnicityBannerAsset } from "@/lib/ethnicity-banner-assets";
import {
  breadcrumbSchema,
  metadataForProductCategory,
} from "@/lib/seo";
import { pathMatches, pathnameFromUrl } from "@/lib/url";
import {
  getProductCategoryBySlug,
  getAllProductCategories,
} from "@/lib/woocommerce";

export const revalidate = 900;

type CategoryPageProps = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<SearchValues>;
};

const parseCategoryPath = (segments: string[]) => {
  const pageMarkerIndex = segments.lastIndexOf("page");
  const pageValue =
    pageMarkerIndex >= 0 ? Number(segments[pageMarkerIndex + 1]) : 1;
  const categorySegments =
    pageMarkerIndex >= 0 ? segments.slice(0, pageMarkerIndex) : segments;

  if (
    categorySegments.length === 0 ||
    !Number.isInteger(pageValue) ||
    pageValue < 1 ||
    (pageMarkerIndex >= 0 && pageMarkerIndex !== segments.length - 2)
  ) {
    return null;
  }

  const basePath = `/product-category/${categorySegments.join("/")}/`;
  const pathname =
    pageValue === 1 ? basePath : `${basePath}page/${pageValue}/`;

  return {
    categorySlug: categorySegments.at(-1)!,
    basePath,
    pathname,
    page: pageValue,
  };
};

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const parsed = parseCategoryPath((await params).slug);
  if (!parsed) return { robots: { index: false } };

  const category = await getProductCategoryBySlug(parsed.categorySlug);
  if (!category || !pathMatches(category.permalink, parsed.basePath)) {
    return { title: "Categoria não encontrada", robots: { index: false } };
  }

  const categoryName = canonicalizeEthnicityNames(category.name);
  const metadata = metadataForProductCategory(
    { ...category, name: categoryName },
    parsed.pathname,
  );
  return {
    ...metadata,
    ...(catalogSearch(parseCatalogQuery(await searchParams)).size ? { robots: { index: false, follow: true } } : {}),
    title:
      parsed.page > 1
        ? `${categoryName} — Página ${parsed.page}`
        : categoryName,
  };
}

async function AdditionalCategoryContent({ pathname, categoryId, categoryName, varietyPaths }: {
  pathname: string;
  categoryId: number;
  categoryName: string;
  varietyPaths: string[];
}) {
  const html = await getCategoryContent(pathname, categoryId).catch((error) => {
    console.warn("Não foi possível carregar o conteúdo complementar da categoria.", error);
    return "";
  });
  return html ? <CategoryEditorial pathname={pathname} html={html} categoryName={categoryName} varietyPaths={varietyPaths} /> : null;
}

export default async function ProductCategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const parsed = parseCategoryPath((await params).slug);
  if (!parsed) notFound();

  const categories = await getAllProductCategories();
  const category = categories.find(item => item.slug === parsed.categorySlug);
  if (!category || !pathMatches(category.permalink, parsed.basePath)) {
    notFound();
  }

  const query = parseCatalogQuery(await searchParams);
  const categoryName = canonicalizeEthnicityNames(category.name);
  const rapePath = "/product-category/rape/";
  const inRapeCategory = parsed.basePath.startsWith(rapePath);
  const ethnicityTheme = inRapeCategory
    ? getEthnicityTheme([{ name: category.name, slug: category.slug }])
    : undefined;
  const archiveTypeLabel = ethnicityTheme
    ? ethnicityTheme.name === "Caboclo"
      ? "Povo"
      : "Etnia"
    : "Categoria";
  const supportsHeaderBanner = Boolean(ethnicityTheme)
    || parsed.basePath === "/product-category/rape/rape-xamanico/";
  const bannerAsset = supportsHeaderBanner
    ? getEthnicityBannerAsset(category.slug)
    : undefined;

  const varietyPaths = categories.filter(item => item.count > 0 && getEthnicityTheme([item]))
    .map(item => pathnameFromUrl(item.permalink));
  const ethnicityLinks = ethnicityTheme ? categories.flatMap((sibling) => {
    if (sibling.parent !== category.parent || (sibling.count === 0 && sibling.id !== category.id)) return [];
    const theme = getEthnicityTheme([sibling]);
    if (!theme) return [];
    return [{ name: theme.name, accent: theme.accent, href: pathnameFromUrl(sibling.permalink) }];
  }).sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : [];
  const ancestors = [];
  let rootCategory = category;
  const visited = new Set<number>([category.id]);
  let parentId = category.parent;
  while (parentId && !visited.has(parentId)) {
    visited.add(parentId);
    const parent = categories.find((item) => item.id === parentId);
    if (!parent) break;
    rootCategory = parent;
    ancestors.unshift({
      name: canonicalizeEthnicityNames(parent.name),
      pathname: pathnameFromUrl(parent.permalink),
    });
    parentId = parent.parent;
  }
  const breadcrumbs = [
    { name: "Início", pathname: "/" },
    ...ancestors,
    { name: categoryName, pathname: parsed.basePath },
  ];

  const circleImage = inRapeCategory && parsed.basePath !== rapePath
    ? undefined
    : homeCategories.find(item => parsed.basePath.startsWith(item.href))?.image ?? rootCategory.image?.src;
  const description = parsed.page === 1 ? getCategoryDescription(parsed.basePath, category.description) : "";
  const pageHeader = (
    <>
      <Breadcrumbs
        items={breadcrumbs.map((item, index) => ({
          label: item.name,
          href: index < breadcrumbs.length - 1 ? item.pathname : undefined,
        }))}
      />
      <header className={circleImage ? "archive-header archive-header-circle" : "archive-header"}>
        {circleImage && <span className="category-tile-image archive-category-image">
          <ProductImage src={circleImage} alt="" width={208} height={208} sizes="(max-width: 600px) 5rem, clamp(8rem, 17vw, 13rem)" />
        </span>}
        <p className="eyebrow">{archiveTypeLabel}</p>
        <h1 className={ethnicityTheme ? "ethnicity-title" : undefined}>
          {categoryName}
        </h1>
        {description && (
          <ExpandableDescription key={parsed.basePath} mobileOnly={!ethnicityTheme}>
            <RichText
              html={description}
              className="category-description"
              textFilter={canonicalizeEthnicityNames}
              removeHeadings
            />
          </ExpandableDescription>
        )}
      </header>
    </>
  );

  const catalogContent = (
    <>
      <Suspense key={parsed.pathname} fallback={
        <div className="loading" role="status">
          <span className="loading-mark" aria-hidden="true" />
          <span>Carregando produtos…</span>
        </div>
      }>
        <Catalog knownCategories={categories} query={query} categoryId={category.id} page={parsed.page} basePath={parsed.basePath} ethnicityLinks={ethnicityLinks} />
      </Suspense>
      {parsed.page === 1 ? (
        <Suspense fallback={null}>
          <AdditionalCategoryContent pathname={parsed.basePath} categoryId={category.id} categoryName={categoryName} varietyPaths={varietyPaths} />
        </Suspense>
      ) : null}
    </>
  );

  const recommendations = (
    <Suspense fallback={null}>
      <CategoryRecommendations categories={categories} recommendApplicators={inRapeCategory} />
    </Suspense>
  );

  if (!ethnicityTheme && !bannerAsset) {
    return (
      <>
        <div className="container content-page product-category-page">
          {pageHeader}
          {catalogContent}
          {recommendations}
          {parsed.page === 1 && parsed.basePath === "/product-category/acessorios/" && (
            <section className="category-editorial category-editorial-with-index category-partners-standalone" aria-labelledby="compras-internacionais">
              <RichText html={`<section class="category-editorial-section"><h2 id="compras-internacionais">Compras internacionais</h2>${internationalPartnerCards(parsed.basePath)}</section>`} />
            </section>
          )}
          <JsonLd data={breadcrumbSchema(breadcrumbs)} />
        </div>
      </>
    );
  }

  return (
    <div
      className="ethnicity-page content-page"
      style={{ "--ethnicity-accent": ethnicityTheme?.accent } as CSSProperties}
    >
      <section className="ethnicity-intro">
        {bannerAsset ? (
          <figure
            className={`ethnicity-banner${category.slug === "rape-xamanico" ? " ethnicity-banner-rape-xamanico" : ""}`}
          >
            <Image
              alt=""
              aria-hidden="true"
              className="ethnicity-banner-image"
              height={1080}
              quality={90}
              sizes="(max-width: 767px) 1px, 100vw"
              src={bannerAsset}
              width={3840}
            />
          </figure>
        ) : null}
        <div className="container ethnicity-intro-inner">
          {pageHeader}
        </div>
      </section>
      <div className="container ethnicity-catalog-content">
        {catalogContent}
        {ethnicityTheme && parsed.page === 1 ? (
          <Suspense fallback={null}>
            <OtherEthnicityProducts category={category} categories={categories} />
          </Suspense>
        ) : null}
        {recommendations}
      </div>
      <JsonLd data={breadcrumbSchema(breadcrumbs)} />
    </div>
  );
}
