import { getPhoto } from "@/lib/editorial-photo";
import { EditorialPhotoPreview } from "@/components/editorial-photo-preview";
import { ProductImage } from "@/components/product-image";
import { RichText } from "@/components/rich-text";
import { canonicalizeEthnicityNames } from "@/lib/ethnicity-colors";
import type { productEditorial } from "@/lib/product-editorial";
import { learnPeople } from "@/lib/learn-content";
import { plainText } from "@/lib/html";
import { mapCmsUrls } from "@/lib/cms-urls";
import { config } from "@/lib/config";
import type { WooProduct } from "@/lib/types";

type Blocks = ReturnType<typeof productEditorial>;

function copy(blocks: Blocks) {
  const html = blocks.map(block => block.html).join("\n");
  return <RichText html={mapCmsUrls(html, config.wordpressSiteUrl)} textFilter={canonicalizeEthnicityNames} />;
}

export async function ProductEditorial({ blocks, product }: { blocks: Blocks; product: Pick<WooProduct, "slug" | "images" | "categories" | "name"> }) {
  const first = blocks.find(block => block.tag !== "comment");
  if (!first) return null;
  const peoples = learnPeople.filter(person => product.categories.some(category =>
    category.slug === person.slug || category.slug === `rape-${person.slug}`));
  const galleryPhoto = product.images[1] ?? product.images[0];
  const candidates = peoples.length === 1 ? [`etnia-${peoples[0].slug}`, product.slug] : [product.slug];
  const fallback = peoples.length === 1
    ? { src: `/assets/aprenda/povos/${peoples[0].slug}.webp`, alt: `Imagem de contexto de ${peoples[0].name}` }
    : galleryPhoto?.src ? { src: galleryPhoto.src, alt: galleryPhoto.alt || plainText(product.name) } : null;
  const photo = await getPhoto(candidates) ?? fallback;

  // Title, optional subtitle and opening paragraph stay together. Lists and
  // other substantial blocks belong to the body even when they come first.
  const firstContent = blocks.findIndex(block => !["comment", "h2", "h3", "h4"].includes(block.tag));
  const cut = firstContent < 0 ? blocks.length : firstContent + Number(blocks[firstContent].tag === "p");
  const sections: { heading?: Blocks[number]; body: Blocks }[] = [];
  for (const block of blocks.slice(cut)) {
    if (block.tag === "h3") sections.push({ heading: block, body: [] });
    else {
      if (!sections.length) sections.push({ body: [] });
      sections[sections.length - 1].body.push(block);
    }
  }
  return (
    <section id="descricao" className="product-description" aria-label="Sobre este produto" tabIndex={-1}>
      <div className="product-editorial-opening">
        <div className="product-editorial-lead">
          {first.tag !== "h2" && <h2>Sobre este produto</h2>}
          {copy(blocks.slice(0, cut))}
        </div>
        {process.env.NODE_ENV === "development" ? <EditorialPhotoPreview key={product.slug} candidates={candidates} initial={photo} fallback={fallback} /> : photo && <figure className="product-editorial-photo">
          <ProductImage src={photo.src} alt={photo.alt} width={840} height={840}
            sizes={photo.src.startsWith("/assets/aprenda/povos/")
              ? "(min-width: 72rem) 36rem, (min-width: 48rem) 52vw, (min-width: 30rem) 37rem, 150vw"
              : "(min-width: 72rem) 22rem, (min-width: 48rem) 32vw, (min-width: 30rem) 23rem, 94vw"} />
        </figure>}
      </div>
      {sections.map(({ heading, body }, index) => (
        <div className="product-editorial-section" key={index}>
          {heading && <div className="product-editorial-subtitle">{copy([heading])}</div>}
          {body.length > 0 && copy(body)}
        </div>
      ))}
    </section>
  );
}
