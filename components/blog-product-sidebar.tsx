import { ProductImage } from "@/components/product-image";
import Link from "next/link";
import { plainText } from "@/lib/html";
import { getProducts } from "@/lib/woocommerce";
import { getPurchasePrice } from "@/lib/purchase-price";

const groups = [
  { title: "Lançamentos", query: { orderby: "date" } },
  { title: "Mais vendidos", query: { orderby: "popularity" } },
  { title: "Em destaque", query: { featured: true } },
  { title: "Produtos bem avaliados", query: { orderby: "rating" } },
] as const;

export async function BlogProductSidebar() {
  const lists = await Promise.all(groups.map(async ({ title, query }) => {
    const products = await getProducts({ ...query, perPage: 4 }).catch(() => []);
    return { title, products: "orderby" in query && query.orderby === "rating"
      ? products.filter(product => product.review_count > 0) : products };
  }));
  if (!lists.some(list => list.products.length)) return null;
  return <aside className="blog-products" aria-label="Produtos da loja">
    {lists.filter(list => list.products.length).map(({ title, products }) => <section key={title}>
      <h2>{title}</h2>
      <ul>{products.map(product => {
        const photo = product.images[0];
        const price = getPurchasePrice(product);
        const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: product.prices.currency_code });
        const money = (amount: string) => currency.format(Number(amount) / 10 ** product.prices.currency_minor_unit);
        const rating = Number(product.average_rating);
        return <li key={product.id}><Link href={`/product/${product.slug}/`}>
          <div>
            <strong>{plainText(product.name)}</strong>
            {rating > 0 && product.review_count > 0 && <small aria-label={`Nota ${rating} de 5`}>★ {rating.toLocaleString("pt-BR")}/5</small>}
            {price && <span>{price.regular && <del>{money(price.regular)} </del>}{money(price.amount)}{price.maximum && ` – ${money(price.maximum)}`}</span>}
          </div>
          {photo && <ProductImage src={photo} width={56} height={56} sizes="56px" alt="" />}
        </Link></li>;
      })}</ul>
    </section>)}
  </aside>;
}
