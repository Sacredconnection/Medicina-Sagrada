import { ProductCard } from "@/components/product-card";
import { RotatingRapeCards } from "@/components/rotating-rape-cards";
import { selectOtherEthnicityProducts } from "@/lib/other-ethnicity-products";
import type { WooCategory } from "@/lib/types";
import { getProducts } from "@/lib/woocommerce";

export async function CategoryRecommendations({ categories, recommendApplicators }: {
  categories: WooCategory[];
  recommendApplicators: boolean;
}) {
  const slug = recommendApplicators ? "aplicadores" : "rape";
  const target = categories.find(category => category.slug === slug);
  if (!target) return null;

  const candidates = await getProducts({
    categoryId: target.id, perPage: 48, orderby: "popularity",
  }).catch(error => {
    console.warn("Não foi possível carregar as recomendações da categoria.", error);
    return [];
  });
  const available = candidates.filter(product => product.is_in_stock !== false && product.is_purchasable !== false);
  if (!available.length) return null;
  const subcategoryIds = categories.filter(category => category.parent === target.id).map(category => category.id);
  let remaining = [...new Map(available.map(product => [product.id, product])).values()];
  const products = [];
  const limit = 4;
  while (remaining.length) {
    const varied = selectOtherEthnicityProducts(remaining, [], subcategoryIds);
    const variedIds = new Set(varied.map(product => product.id));
    remaining = remaining.filter(product => !variedIds.has(product.id));
    products.push(...varied, ...remaining.splice(0, limit - varied.length));
    if (recommendApplicators) break;
  }

  const title = recommendApplicators ? "Aplicadores selecionados" : "Rapés selecionados";
  const cards = products.map(product => (
    <li key={product.id}><ProductCard product={product} headingLevel={3} /></li>
  ));
  return (
    <section className="category-recommendations" aria-labelledby="category-recommendations-title">
      <h2 id="category-recommendations-title">{title}</h2>
      {products.length > 1 && (
        <span className="scroll-hint recommendations-scroll-hint" data-count={Math.min(products.length, limit)} aria-hidden="true">
          Deslize para ver mais
        </span>
      )}
      <ul className="category-recommendations-list" aria-label={title} tabIndex={0}>
        {recommendApplicators ? cards : <RotatingRapeCards ids={products.map(product => product.id)} cards={cards} limit={limit} />}
      </ul>
    </section>
  );
}
