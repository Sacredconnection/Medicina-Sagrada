import { ProductImage } from "@/components/product-image";
import Link from "next/link";
import { EthnicityProductCarousel } from "@/components/ethnicity-product-carousel";
import { canonicalizeEthnicityNames, type EthnicityTheme } from "@/lib/ethnicity-colors";
import { plainText } from "@/lib/html";
import type { ProductLink } from "@/lib/woocommerce";

export function SameEthnicityProducts({ theme, products }: { theme: EthnicityTheme; products: ProductLink[] }) {
  if (!products.length) return null;
  return (
    <EthnicityProductCarousel name={theme.name} accent={theme.accent}>
      {products.map(product => {
        const image = product.images[0];
        return (
          <li key={product.id}>
            <Link className="ethnicity-product-card" href={`/product/${product.slug}/`} prefetch={false}>
              {image && <ProductImage src={image} alt="" width={240} height={240} sizes="auto, (max-width: 933px) 140px, (max-width: 1200px) 15vw, 180px" />}
              <span>{canonicalizeEthnicityNames(plainText(product.name))}</span>
            </Link>
          </li>
        );
      })}
    </EthnicityProductCarousel>
  );
}
