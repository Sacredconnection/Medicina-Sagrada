import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { ProductImage } from "@/components/product-image";
import { RichText } from "@/components/rich-text";
import { canonicalizeEthnicityNames } from "@/lib/ethnicity-colors";
import type { productEditorial } from "@/lib/product-editorial";
import { learnPeople } from "@/lib/learn-content";
import { plainText } from "@/lib/html";
import { mapCmsUrls } from "@/lib/cms-urls";
import { config } from "@/lib/config";
import type { WooProduct } from "@/lib/types";

const photoDirectory = "assets/produtos/editorial";

async function getPhoto(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  const directory = path.join(process.cwd(), "public", photoDirectory);
  const files = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const filename = ["webp", "jpg", "jpeg", "png"].map(ext => `${slug}.${ext}`)
    .find(name => files.some(file => file.isFile() && file.name === name));
  if (!filename) return null;
  const altName = `${slug}.txt`;
  const alt = files.some(file => file.isFile() && file.name === altName)
    ? await readFile(path.join(directory, altName), "utf8") : "";
  return { src: `/${photoDirectory}/${filename}`, alt: alt.trim() };
}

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
  const photo = await getPhoto(product.slug) ?? (peoples.length === 1
    ? { src: `/assets/aprenda/povos/${peoples[0].slug}.webp`, alt: `Imagem de contexto de ${peoples[0].name}` }
    : galleryPhoto?.src ? { src: galleryPhoto.src, alt: galleryPhoto.alt || plainText(product.name) } : null);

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
        {photo && <figure className="product-editorial-photo">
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
