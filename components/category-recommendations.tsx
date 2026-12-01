import { ProductCard } from "@/components/product-card";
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
  const subcategories = categories.filter(category => category.parent === target.id);
  const varied = selectOtherEthnicityProducts(available, [], subcategories.map(category => category.id));
  const selectedIds = new Set(varied.map(product => product.id));
  const products = [...varied, ...available.filter(product => !selectedIds.has(product.id))].slice(0, 4);
  if (!products.length) return null;

  const title = recommendApplicators ? "Aplicadores selecionados" : "Rapés selecionados";
  return (
    <section className="category-recommendations" aria-labelledby="category-recommendations-title">
      <h2 id="category-recommendations-title">{title}</h2>
      {products.length > 1 && (
        <span className="scroll-hint recommendations-scroll-hint" data-count={products.length} aria-hidden="true">
          Deslize para ver mais
        </span>
      )}
      <ul className="category-recommendations-list" aria-label={title} tabIndex={0}>
        {products.map(product => (
          <li key={product.id}><ProductCard product={product} headingLevel={3} /></li>
        ))}
      </ul>
    </section>
  );
}
