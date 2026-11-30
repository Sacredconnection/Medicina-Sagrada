import type { WooProduct } from "@/lib/types";

const strengthProducts = new Set([
  "rape-xamanico-tsunu-forca", "rape-xamanico-tsunu-extra", "rape-xamanico-parica",
  "caboclo-parica", "huni-kuin-murici", "yawanawa-esperanza",
]);
const strength = { slug: "forca-e-coragem", name: "Força e coragem" };

export function productIntentions(product: WooProduct) {
  const primary = product.attributes?.find(a => a.taxonomy === "pa_intencao-principal")?.terms ?? [];
  const secondary = product.attributes?.find(a => a.taxonomy === "pa_intencoes-secundarias")?.terms ?? [];
  if (!strengthProducts.has(product.slug) || [...primary, ...secondary].some(term => term.slug === strength.slug)) {
    return { primary, secondary };
  }
  return product.slug === "rape-xamanico-tsunu-extra" && !primary.length
    ? { primary: [strength], secondary }
    : { primary, secondary: [...secondary, strength] };
}

export function matchesIntention(product: WooProduct, slug: string) {
  const { primary, secondary } = productIntentions(product);
  return [...primary, ...secondary].some(term => term.slug === slug);
}
