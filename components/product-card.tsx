import { productIntentions } from "@/lib/product-intentions";
import { ProductImage } from "@/components/product-image";
import { ProductCardLink } from "@/components/product-card-link";
import type { CSSProperties } from "react";
import { plainText } from "@/lib/html";
import { canonicalizeEthnicityNames, getEthnicityTheme } from "@/lib/ethnicity-colors";
import type { WooProduct } from "@/lib/types";

const formatPrice = (product: WooProduct) => {
  const { prices } = product;
  const divisor = 10 ** prices.currency_minor_unit;
  const format = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: prices.currency_code,
  });

  if (prices.price_range) {
    return `${format.format(
      Number(prices.price_range.min_amount) / divisor,
    )} – ${format.format(Number(prices.price_range.max_amount) / divisor)}`;
  }

  return format.format(Number(prices.price) / divisor);
};

type ProductCardProps = {
  product: WooProduct;
  imageLoading?: "eager" | "lazy";
  prioritizeImage?: boolean;
  headingLevel?: 2 | 3;
  intentionSlug?: string;
};

export function ProductCard({ product, imageLoading = "lazy", prioritizeImage, headingLevel = 2, intentionSlug }: ProductCardProps) {
  const image = product.images[0];
  const productName = canonicalizeEthnicityNames(plainText(product.name));
  const ethnicityTheme = getEthnicityTheme(product.categories);
  const productHref = `/product/${product.slug}/`;
  const rating = Number(product.average_rating);
  const hasReviews = product.review_count > 0 && Number.isFinite(rating) && rating > 0;
  const { primary: [primaryIntention], secondary: secondaryIntentions } = productIntentions(product);
  const displayedIntention = [primaryIntention, ...secondaryIntentions].find((term) => term?.slug === intentionSlug)
    ?? primaryIntention ?? secondaryIntentions[0];
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <article className="product-card">
      <ProductCardLink href={productHref}>
        <div className="product-image" aria-hidden="true">
          {product.is_in_stock === false || product.on_sale ? <span className="product-badge">{product.is_in_stock === false ? "Esgotado" : "Oferta"}</span> : null}
          {image ? (
            <ProductImage
              loading={imageLoading}
              fetchPriority={prioritizeImage ? "high" : undefined}
              src={image}
              alt=""
              fill
              sizes="(max-width: 360px) 100vw, (max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
            />
          ) : (
            <span>Imagem indisponível</span>
          )}
        </div>
        <div className="product-card-body">
          <div className="product-card-meta">
            <span className="product-category">
              {ethnicityTheme?.name ?? canonicalizeEthnicityNames(product.categories[0]?.name ?? "Medicina Sagrada")}
            </span>
            {hasReviews ? (
              <span
                className="product-rating"
                aria-label={`${rating.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} de 5 estrelas em ${product.review_count} ${product.review_count === 1 ? "avaliação" : "avaliações"}`}
              >
                <span aria-hidden="true">★</span>{" "}
                {rating.toLocaleString("pt-BR", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
                <span className="product-review-count">({product.review_count})</span>
              </span>
            ) : null}
          </div>
          <Heading
            className={ethnicityTheme ? "product-card-ethnicity-title" : undefined}
            style={ethnicityTheme ? { "--ethnicity-accent": ethnicityTheme.accent } as CSSProperties : undefined}
          >
            {productName}
          </Heading>
          {primaryIntention || secondaryIntentions.length ? <p className="product-card-intentions">
            <span>Intenção</span> {displayedIntention?.name}
          </p> : null}
          <p className="price">{formatPrice(product)}</p>
          <span className="product-cta">
            <span>{product.is_in_stock === false ? "Ver detalhes" : product.type === "variable" ? "Escolher opções" : "Ver produto"}</span>
          </span>
        </div>
      </ProductCardLink>
    </article>
  );
}
