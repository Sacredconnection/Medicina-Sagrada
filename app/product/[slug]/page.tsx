import { productIntentions } from "@/lib/product-intentions";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductEditorial } from "@/components/product-editorial";
import { readProductEditorial } from "@/lib/product-editorial";
import { ProductPurchase } from "@/components/product-purchase";
import { PurchasePrice } from "@/components/purchase-price";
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

// Cache product pages on first access without querying the whole store at build time.
export function generateStaticParams() {
  return [];
}

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

async function Resolved<T>({ data, children }: { data: Promise<T>; children: (value: T) => ReactNode }) {
  return children(await data);
}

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

  const variantsData = getProductVariations(product);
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
  const categoryUrl = primaryCategory
    ? getProductCategoryBySlug(primaryCategory.slug).then(category => category ? new URL(category.permalink).pathname : "/busca/").catch(() => "/busca/")
    : Promise.resolve("/busca/");
  const pendingOptions = product.type === "variable" && !product.categories.some(category => category.slug === "kits")
    ? product.variations?.map(option => option.attributes.map(attribute => attribute.value).filter(Boolean).join(" / ")).filter(Boolean)
    : undefined;
  const reviewsData = getReviews(product.id).catch(() => null);
  const recommendations = Promise.all([
    relatedCategory ? getProducts({ categoryId: relatedCategory.id, perPage: 5 }).catch(() => []) : [],
    ethnicityCategory ? getCategoryProductLinks(ethnicityCategory.id).catch(() => []) : [],
  ]).then(([related, links]) => {
    const sameEthnicityProducts = links.filter(item => item.id !== product.id);
    const displayedIds = new Set([product.id, ...sameEthnicityProducts.map(item => item.id)]);
    return { sameEthnicityProducts, relatedProducts: related.filter(item => !displayedIds.has(item.id)).slice(0, 4) };
  });
  const baseImages = product.images;
  function renderGallery(variants: Awaited<typeof variantsData>) {
    const galleryImages = [...baseImages];
    for (const variant of variants) {
      for (const image of variant.images ?? []) {
        if (image.src && !galleryImages.some((existing) => existing.src === image.src)) galleryImages.push(image);
      }
    }
    return <ProductGallery images={galleryImages} name={productName} />;
  }
  const breadcrumbsData = categoryUrl.then(categoryPath => [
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
  ]);

  return (
    <>
    <article className="container content-page product-page">
      <CommerceView event="view_item" path={pathname} data={{ currency: product.prices.currency_code, value, items: [{ item_id: String(product.id), item_name: productName, price: value, quantity: 1 }] }} />
      <Suspense fallback={null}><Resolved data={breadcrumbsData}>{breadcrumbs => <Breadcrumbs
        items={breadcrumbs.map((item, index) => ({
          label: item.name,
          href: index === breadcrumbs.length - 1 ? undefined : item.pathname,
        }))}
      />}</Resolved></Suspense>
      <ProductVariationProvider key={product.id}><div className="product-layout">
        <Suspense fallback={<ProductGallery images={product.images} name={productName} />}><Resolved data={variantsData}>{renderGallery}</Resolved></Suspense>
        <div className="product-summary">
          {primaryCategory ? (
            <Suspense fallback={<span className="eyebrow">{primaryCategoryName}</span>}><Resolved data={categoryUrl}>{categoryPath => <Link
              className="eyebrow"
              href={categoryPath}
            >
              {primaryCategoryName}
            </Link>}</Resolved></Suspense>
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
          <Suspense fallback={pendingOptions?.length ? <div>
            <div className="purchase-price"><PurchasePrice price={price} currency={product.prices} /></div>
            <p>{pendingOptions.join(" · ")}</p>
            <p role="status">Carregando os preços das opções…</p>
          </div> : null}><Resolved data={variantsData}>{variants => <ProductPurchase product={{ ...product, name: productName }} variants={variants} originalUrl={new URL(pathname, config.wordpressSiteUrl).toString()} />}</Resolved></Suspense>
          <p className="purchase-detail">Entrega calculada pelo CEP. <Link href="/refund_returns/">Trocas e devoluções</Link>.</p>

        </div>
      </div></ProductVariationProvider>
      <nav className="product-section-tabs" aria-label="Informações do produto">
        {hasDescription && <a href="#descricao">Descrição</a>}
        <a href="#avaliacoes">Avaliações</a>
        <Suspense fallback={null}><Resolved data={recommendations}>{({ relatedProducts }) => relatedProducts.length > 0 && <a href="#relacionados">Relacionados</a>}</Resolved></Suspense>
      </nav>
      {hasDescription && <ProductEditorial blocks={description} product={product} />}
      <Suspense fallback={null}><Resolved data={reviewsData}>{reviews => <ProductReviews reviewUrl={`${new URL(pathname, config.wordpressSiteUrl).toString()}#reviews`} productId={product.id} count={product.review_count} average={product.average_rating} initial={reviews ?? { data: [], totalPages: 0 }} initialError={!reviews} />}</Resolved></Suspense>
      <Suspense fallback={null}><Resolved data={recommendations}>{({ sameEthnicityProducts, relatedProducts }) => <>
        {ethnicityTheme && <SameEthnicityProducts key={`mesma-etnia-${product.id}`} theme={ethnicityTheme} products={sameEthnicityProducts} />}
      {relatedProducts.length > 0 && <section id="relacionados" className="related-products" aria-labelledby="related-title" tabIndex={-1}><h2 id="related-title">Produtos relacionados</h2><div className="product-grid">{relatedProducts.map(item => <ProductCard key={item.id} product={item} headingLevel={3} />)}</div></section>}
      </>}</Resolved></Suspense>
      <Suspense fallback={null}><Resolved data={breadcrumbsData}>{breadcrumbs => <JsonLd data={[productSchema(product), breadcrumbSchema(breadcrumbs)]} />}</Resolved></Suspense>
    </article>
    <Suspense fallback={null}><RitualJourney productPage /></Suspense>
    </>
  );
}
