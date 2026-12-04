import { productIntentions } from "@/lib/product-intentions";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductEditorial } from "@/components/product-editorial";
import { readProductEditorial } from "@/lib/product-editorial";
import { ProductPurchase } from "@/components/product-purchase";
import { CommerceView } from "@/components/storefront-analytics";
import { getPurchasePrice } from "@/lib/purchase-price";
import { ProductIntro } from "@/components/product-intro";
import { ProductGallery } from "@/components/product-gallery";
import { ProductVariationProvider } from "@/components/product-variation-provider";
import { RitualJourney } from "@/components/home-live-sections";
import { ProductReviews } from "@/components/product-reviews";
import { ProductCard } from "@/components/product-card";
import { SameEthnicityProducts } from "@/components/same-ethnicity-products";
import { getReviews } from "@/lib/reviews";
import { config } from "@/lib/config";
import { plainText } from "@/lib/html";
import { canonicalizeEthnicityNames, getEthnicityTheme } from "@/lib/ethnicity-colors";
import {
  breadcrumbSchema,
  metadataForProduct,
  productSchema,
} from "@/lib/seo";
import { pathMatches } from "@/lib/url";
import { getCategoryProductLinks, getProductBySlug, getProductVariations, getProductCategoryBySlug, getProducts } from "@/lib/woocommerce";

export const revalidate = 900;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const pathname = `/product/${slug}/`;

  if (!product || !pathMatches(product.permalink, pathname)) {
    return { title: "Produto não encontrado", robots: { index: false } };
  }

  return metadataForProduct(product, pathname);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const pathname = `/product/${slug}/`;

  if (!product || !pathMatches(product.permalink, pathname)) notFound();

  const primaryCategory = product.categories[0];
  const price = getPurchasePrice(product);
  const value = price && !price.maximum ? Number(price.amount) / 10 ** product.prices.currency_minor_unit : undefined;
  const productName = canonicalizeEthnicityNames(plainText(product.name));
  const description = await readProductEditorial(product.description, product.slug, process.env.PRODUCT_EDITORIAL_PREVIEW === "1");
  const hasDescription = description.some(block => block.tag !== "comment");
  const ethnicityTheme = getEthnicityTheme(product.categories);
  const ethnicityCategory = ethnicityTheme && product.categories.find(item => getEthnicityTheme([item]) === ethnicityTheme);
  const relatedCategory = ethnicityCategory
    ? product.categories.find(item => item.slug === "rape") ?? primaryCategory
    : primaryCategory;
  const primaryCategoryName = ethnicityTheme?.name ?? canonicalizeEthnicityNames(primaryCategory?.name ?? "Medicina Sagrada");
  const { primary: [primaryIntention], secondary: secondaryIntentions } = productIntentions(product);
  const [category, variants, reviews, related, ethnicityLinks] = await Promise.all([
    primaryCategory ? getProductCategoryBySlug(primaryCategory.slug).catch(() => null) : null,
    getProductVariations(product),
    getReviews(product.id).catch(() => null),
    relatedCategory ? getProducts({ categoryId: relatedCategory.id, perPage: 5 }).catch(() => []) : [],
    ethnicityCategory ? getCategoryProductLinks(ethnicityCategory.id).catch(error => {
      console.warn("Não foi possível carregar os produtos da mesma etnia.", error);
      return [];
    }) : [],
  ]);
  const sameEthnicityProducts = ethnicityLinks.filter(item => item.id !== product.id);
  const displayedIds = new Set([product.id, ...sameEthnicityProducts.map(item => item.id)]);
  const relatedProducts = related.filter(item => !displayedIds.has(item.id)).slice(0, 4);
  const categoryPath = category ? new URL(category.permalink).pathname : "/busca/";
  const galleryImages = [...product.images];
  for (const variant of variants) {
    for (const image of variant.images ?? []) {
      if (image.src && !galleryImages.some((existing) => existing.src === image.src)) galleryImages.push(image);
    }
  }
  const breadcrumbs = [
    { name: "Início", pathname: "/" },
    ...(primaryCategory
      ? [
          {
            name: primaryCategoryName,
            pathname: categoryPath,
          },
        ]
      : []),
    { name: productName, pathname },
  ];

  return (
    <>
    <article className="container content-page product-page">
      <CommerceView event="view_item" path={pathname} data={{ currency: product.prices.currency_code, value, items: [{ item_id: String(product.id), item_name: productName, price: value, quantity: 1 }] }} />
      <Breadcrumbs
        items={breadcrumbs.map((item, index) => ({
          label: item.name,
          href: index === breadcrumbs.length - 1 ? undefined : item.pathname,
        }))}
      />
      <ProductVariationProvider key={product.id}><div className="product-layout">
        <ProductGallery images={galleryImages} name={productName} />
        <div className="product-summary">
          {primaryCategory ? (
            <Link
              className="eyebrow"
              href={categoryPath}
            >
              {primaryCategoryName}
            </Link>
          ) : null}
          <h1>{productName}</h1>
          {primaryIntention || secondaryIntentions.length ? <section className="product-intention-panel" aria-label="Intenções do produto">
            <p className="eyebrow">Intenções do produto</p>
            {primaryIntention ? <p><strong>Principal</strong><Link href={`/intencoes/${primaryIntention.slug}/`}>{primaryIntention.name}</Link></p> : null}
            {secondaryIntentions.length ? <p><strong>Secundárias</strong><span>{secondaryIntentions.map((term, index) => <span key={term.slug}>{index ? ", " : ""}<Link href={`/intencoes/${term.slug}/`}>{term.name}</Link></span>)}</span></p> : null}
          </section> : null}
          <ProductIntro html={product.short_description} hasDescription={hasDescription} />
          <p className="availability">
            <a className="product-review-link" href="#avaliacoes">{product.review_count ? `★ ${Number(product.average_rating).toLocaleString("pt-BR")} · ${product.review_count} avaliações` : "Seja o primeiro a avaliar"}</a>
          </p>
          <ProductPurchase product={{ ...product, name: productName }} variants={variants} originalUrl={new URL(pathname, config.wordpressSiteUrl).toString()} />
          <p className="purchase-detail">Entrega calculada pelo CEP. <Link href="/refund_returns/">Trocas e devoluções</Link>.</p>

        </div>
      </div></ProductVariationProvider>
      <nav className="product-section-tabs" aria-label="Informações do produto">
        {hasDescription && <a href="#descricao">Descrição</a>}
        <a href="#avaliacoes">Avaliações</a>
        {relatedProducts.length > 0 && <a href="#relacionados">Relacionados</a>}
      </nav>
      {hasDescription && <ProductEditorial blocks={description} product={product} />}
      <ProductReviews reviewUrl={`${new URL(pathname, config.wordpressSiteUrl).toString()}#reviews`} productId={product.id} count={product.review_count} average={product.average_rating} initial={reviews ?? { data: [], totalPages: 0 }} initialError={!reviews} />
        {ethnicityTheme && <SameEthnicityProducts key={`mesma-etnia-${product.id}`} theme={ethnicityTheme} products={sameEthnicityProducts} />}
      {relatedProducts.length > 0 && <section id="relacionados" className="related-products" aria-labelledby="related-title" tabIndex={-1}><h2 id="related-title">Produtos relacionados</h2><div className="product-grid">{relatedProducts.map(item => <ProductCard key={item.id} product={item} headingLevel={3} />)}</div></section>}
      <JsonLd data={[productSchema(product), breadcrumbSchema(breadcrumbs)]} />
    </article>
    <Suspense fallback={null}><RitualJourney productPage /></Suspense>
    </>
  );
}
