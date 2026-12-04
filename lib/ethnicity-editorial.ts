import { parseDocument } from "htmlparser2";
import { findAll, getInnerHTML, removeElement } from "domutils";
import introductions from "../content/etnias/apresentacoes.json" with { type: "json" };
import titles from "../content/etnias/titulos.json" with { type: "json" };
import paragraphs from "../content/etnias/paragrafos.json" with { type: "json" };
import { getEthnicityTheme } from "./ethnicity-colors.ts";

const introductionsBySlug: Readonly<Record<string, string[]>> = introductions;
const reviewedTitles: Readonly<Record<string, string>> = titles;
const reviewedParagraphs: Readonly<Record<string, string>> = paragraphs;

export function getEditorialEthnicity(pathname?: string) {
  const slug = pathname?.match(/^\/product-category\/rape\/([^/]+)\/?$/)?.[1];
  return slug ? getEthnicityTheme([{ name: slug, slug }]) : undefined;
}

export function ethnicityIntroduction(pathname: string) {
  const ethnicity = getEditorialEthnicity(pathname);
  if (!ethnicity) return undefined;
  const paragraphs = introductionsBySlug[ethnicity.aliases[0]];
  return paragraphs?.map(text => `<p>${text}</p>`).join("\n");
}

export function reviewedEthnicityTitle(label: string) {
  return reviewedTitles[label.toLocaleUpperCase("pt-BR")];
}

// Match the reviewed passage, including its links and inline markup. Any new
// or changed passage from WordPress goes through the normal rendering path.
export function editEthnicityParagraphs(document: ReturnType<typeof parseDocument>) {
  for (const paragraph of findAll(el => el.name === "p", document.children)) {
    const source = getInnerHTML(paragraph, { encodeEntities: "utf8" }).replace(/\s+/g, " ").trim();
    if (!Object.hasOwn(reviewedParagraphs, source)) continue;
    const revision = reviewedParagraphs[source];
    if (revision) {
      paragraph.children = parseDocument(revision).children;
      for (const child of paragraph.children) child.parent = paragraph;
    } else if (!paragraph.attribs.id) {
      removeElement(paragraph);
    }
  }
}
