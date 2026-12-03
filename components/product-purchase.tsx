import { ProductPurchaseControls, type ProductPurchaseProps } from "@/components/product-purchase-controls";
import { KitPurchase } from "@/components/kit-purchase";
import { getPurchasePrice } from "@/lib/purchase-price";
import { readKitForm } from "@/lib/kit-source";

export async function ProductPurchase({ product, variants, originalUrl }: ProductPurchaseProps) {
  if (product.categories.some(category => category.slug === "kits")) {
    const form = await readKitForm(product.slug, product.id).catch(() => undefined);
    if (form === undefined) return <p role="alert" className="commerce-error">Não foi possível carregar os componentes. <a href={`/product/${encodeURIComponent(product.slug)}/`}>Tentar novamente</a></p>;
    if (form) return <KitPurchase id={product.id} slug={product.slug} name={product.name} options={form.options}
      available={product.is_in_stock !== false && product.is_purchasable !== false} />;
  }
  return <ProductPurchaseControls
    product={{ ...product, price_html: "" }}
    variants={variants.map(variant => ({ ...variant, price_html: "" }))}
    prices={Object.fromEntries([product, ...variants].map(item => [item.id, getPurchasePrice(item)]))}
    originalUrl={originalUrl}
  />;
}
