import { parseDocument } from "htmlparser2";
import { appendChild, findAll, findOne, getOuterHTML, nextElementSibling, prepend, prevElementSibling, removeElement, textContent } from "domutils";
import { getEthnicityTheme, type EthnicityTheme } from "./ethnicity-colors.ts";
import { editEthnicityParagraphs, ethnicityIntroduction, getEditorialEthnicity, reviewedEthnicityTitle } from "./ethnicity-editorial.ts";

const varietyHeading = /^(?:(?:d[eê] uma olhada em|conheça)\s+)?outras variedades? de rap[eé][.!]?$/i;
const categoryLink = /^(?:(?:https?:)?\/\/(?:www\.)?medicinasagrada\.com\.br)?(\/product-category\/rape\/([^/?#]+)\/?(?:[?#].*)?)$/i;
const sentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" });

function elementFromHtml(html: string) {
  return findOne(() => true, parseDocument(html).children)!;
}

type EditorialElement = ReturnType<typeof elementFromHtml>;

function appendVarietyCopy(card: EditorialElement, [intro, ...rest]: EditorialElement[], name: string) {
  if (!intro) return;
  appendChild(card, intro);
  // Split at a complete sentence only when the remaining text is a plain text node.
  // Richer markup stays intact, including source links, emphasis and fragment IDs.
  const tail = intro.children.at(-1);
  if (tail?.type === "text") {
    const text = textContent(intro);
    const lead = sentences.segment(text)[Symbol.iterator]().next().value?.segment;
    const offset = (lead?.length ?? 0) - (text.length - tail.data.length);
    if (offset > 0 && tail.data.slice(offset).trim()) {
      const continuation = elementFromHtml("<p></p>");
      const remainingText = tail.cloneNode();
      remainingText.data = tail.data.slice(offset).trimStart();
      tail.data = tail.data.slice(0, offset).trimEnd();
      appendChild(continuation, remainingText);
      rest.unshift(continuation);
    }
  }
  if (!rest.length) return;
  const details = elementFromHtml(`<details class="category-variety-details"><summary>Texto completo<span class="sr-only"> sobre ${name}</span></summary></details>`);
  appendChild(card, details);
  for (const paragraph of rest) appendChild(details, paragraph);
}

type Variety = { theme: EthnicityTheme; href: string };

function drawVarieties(paths: readonly string[], current?: EthnicityTheme) {
  const candidates = new Map<string, Variety>();
  for (const href of paths) {
    const theme = getEditorialEthnicity(href);
    if (theme && theme !== current) candidates.set(theme.name, { theme, href });
  }
  const pool = [...candidates.values()];
  const selected: Variety[] = [];
  while (pool.length && selected.length < 3) {
    selected.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return selected;
}

function varietyCard({ theme, href }: Variety, heading: EditorialElement, paragraphs: EditorialElement[]) {
  const card = elementFromHtml('<article class="category-variety-card"></article>');
  const photo = elementFromHtml(`<img src="/assets/aprenda/povos/${theme.aliases[0]}.webp" width="960" height="600" loading="lazy" decoding="async" alt="">`);
  const existingLink = findOne(el => el.name === "a", heading.children);
  const titleLink = existingLink ?? elementFromHtml("<a></a>");
  const title = elementFromHtml('<span class="category-variety-name"></span>');
  for (const child of [...(existingLink ?? heading).children]) appendChild(title, child);
  titleLink.attribs.href = href;
  appendChild(titleLink, photo);
  appendChild(titleLink, title);
  if (!existingLink) appendChild(heading, titleLink);
  appendChild(card, heading);
  appendVarietyCopy(card, paragraphs, theme.name);
  return card;
}

function formatVarietyCards(html: string, choices?: Variety[]) {
  const fragment = parseDocument(html);
  const sourceCards = new Map<string, EditorialElement>();
  let rotatingGrid: EditorialElement | undefined;
  for (const heading of findAll(el => el.name === "h3" && el.parent === fragment, fragment.children)) {
    const name = textContent(heading).trim();
    const theme = getEthnicityTheme([{ name, slug: name }]);
    if (!theme) continue;

    const paragraphs = [];
    for (let node = nextElementSibling(heading); node?.name === "p"; node = nextElementSibling(node)) {
      paragraphs.push(node);
    }
    const links = findAll(el => el.name === "a", [heading, ...paragraphs]);
    let href: string | undefined;
    for (const link of links) {
      const match = link.attribs.href?.match(categoryLink);
      if (match && theme.aliases.includes(match[2])) {
        link.attribs.href = match[1];
        delete link.attribs.target;
        href ??= match[1];
      }
    }
    const existingTitleLink = findOne(el => el.name === "a", heading.children);
    if (!href || !paragraphs.length || (existingTitleLink && existingTitleLink.attribs.href !== href)) continue;

    // Builder rows sometimes leave fragment targets immediately before each heading.
    const anchors = [];
    let previous = prevElementSibling(heading);
    while (previous?.attribs.class === "category-editorial-anchor") {
      anchors.unshift(previous);
      previous = prevElementSibling(previous);
    }
    const grid = rotatingGrid ?? (previous?.attribs.class === "category-variety-grid"
      ? previous : elementFromHtml('<div class="category-variety-grid"></div>'));
    if (grid.parent !== fragment) prepend(anchors[0] ?? heading, grid);
    if (choices) rotatingGrid = grid;
    const choice = choices?.find(item => item.theme === theme);
    if (choices && !choice) {
      // Keep incoming fragment links valid even when their card rotates out.
      for (const anchor of anchors) prepend(grid, anchor);
      for (const block of [heading, ...paragraphs]) removeElement(block);
      continue;
    }
    if (choice && choice.href !== href) {
      for (const link of links) {
        if (link.attribs.href === href) link.attribs.href = choice.href;
      }
    }
    const card = varietyCard(choice ?? { theme, href }, heading, paragraphs);
    for (const anchor of anchors) prepend(heading, anchor);
    if (choice) sourceCards.set(theme.name, card);
    else appendChild(grid, card);
  }
  if (choices?.length) {
    const grid = rotatingGrid ?? elementFromHtml('<div class="category-variety-grid"></div>');
    if (!rotatingGrid) appendChild(fragment, grid);
    for (const choice of choices) {
      const original = sourceCards.get(choice.theme.name);
      if (original) {
        appendChild(grid, original);
        continue;
      }
      const heading = elementFromHtml(`<h3 class="editorial-ethnicity-${choice.theme.aliases[0]}">${choice.theme.name}</h3>`);
      const description = parseDocument(ethnicityIntroduction(choice.href) ?? "");
      const paragraphs = findAll(el => el.name === "p", description.children);
      appendChild(grid, varietyCard(choice, heading, paragraphs));
    }
  }
  return getOuterHTML(fragment, { encodeEntities: "utf8" });
}

const partnerProducts: Record<string, string> = {
  "/product-category/medicinais/sananga-medicinais/": "nossas medicinas",
  "/product-category/acessorios/": "nossos aplicadores",
};

export function internationalPartnerCards(pathname?: string) {
  const products = partnerProducts[pathname ?? ""] ?? "nossos rapés";
  return `<div class="international-partner international-partner-us">
        <img src="/assets/partners/sacred-connection-logo.svg" alt="Sacred Connection" width="200" height="72" loading="lazy">
        <div><p>Nos Estados Unidos, você encontra ${products} na <strong>Sacred Connection</strong>, nossa loja parceira.</p>
        <a href="https://sacred-snuff.com/product-category/sacred-snuff-rape/">Ver rapés na Sacred Connection</a></div>
      </div>
      <div class="international-partner international-partner-eu">
        <img src="/assets/partners/maya-herbs-logo.svg" alt="Maya Herbs" width="200" height="72" loading="lazy">
        <div><p>Na Europa, você encontra ${products} na <strong>Maya Herbs</strong>.</p>
        <a href="https://www.mayaherbs.com/">Ver rapés na Maya Herbs</a></div>
      </div>`;
}

/** Prepare the sanitized archive text, its index and the local editorial revisions. */
export function buildCategoryEditorial(html: string, pathname?: string, varietyPaths?: readonly string[]) {
  const document = parseDocument(html);
  const ethnicity = getEditorialEthnicity(pathname);
  if (ethnicity) editEthnicityParagraphs(document);
  for (const element of findAll(el => /^h[1-6]$/.test(el.name) || el.name === "a", document.children)) {
    const category = element.name === "a"
      ? element.attribs.href?.match(categoryLink)?.[2]
      : textContent(element);
    if (!category) continue;
    const theme = getEthnicityTheme([{ name: category, slug: category }]);
    if (theme) element.attribs.class = `${element.attribs.class ?? ""} editorial-ethnicity-${theme.aliases[0]}`.trim();
  }
  const items: { id: string; label: string }[] = [];
  const usedIds = new Set(findAll(e => Boolean(e.attribs.id), document.children).map(e => e.attribs.id));
  type ContentNode = (typeof document.children)[number];
  const blocks: ContentNode[] = [];
  const flatten = (nodes: ContentNode[]) => {
    for (const node of nodes) {
      if ("attribs" in node && /^(div|section|article)$/.test(node.name)) {
        if (node.attribs.id) {
          const anchor = parseDocument('<span class="category-editorial-anchor"></span>').children[0];
          if ("attribs" in anchor) anchor.attribs.id = node.attribs.id;
          blocks.push(anchor);
        }
        flatten(node.children);
      } else if (node.type !== "comment") {
        blocks.push(node);
      }
    }
  };
  flatten(document.children);

  const sections: string[][] = [[]];
  const varietySections = new Map<string[], Variety[] | undefined>();
  let firstHeading = true;
  let inlineContent = "";
  const flushInline = () => {
    if (inlineContent.trim()) sections.at(-1)!.push(`<p>${inlineContent}</p>`);
    inlineContent = "";
  };
  for (const node of blocks) {
    if (!("attribs" in node) || /^(a|span|strong|b|em|i|br)$/.test(node.name)) {
      // Keep fragment targets in the flow, without manufacturing empty paragraphs.
      if ("attribs" in node && node.attribs.class === "category-editorial-anchor") {
        flushInline();
        sections.at(-1)!.push(getOuterHTML(node));
      } else {
        inlineContent += getOuterHTML(node, { encodeEntities: false });
      }
      continue;
    }
    flushInline();
    if (/^(p|h[1-6])$/.test(node.name) && !textContent(node).trim() &&
      !findAll(e => /^(img|iframe|picture)$/.test(e.name), node.children).length) continue;

    if (node.name === "h1") node.name = "h2";
    if (node.name === "h2") {
      let label = textContent(node).replace(/\s+/g, " ").trim();
      if (!node.attribs.id) {
        const slug = label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
          .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "assunto";
        const base = `categoria-${slug}`;
        let id = base;
        for (let suffix = 2; usedIds.has(id); suffix++) id = `${base}-${suffix}`;
        usedIds.add(id);
        node.attribs.id = id;
      }
      const current = sections.at(-1)!;
      // The new section rule replaces the legacy divider immediately before a heading.
      while (current.at(-1) === "<hr>") current.pop();
      if (current.some(block => !block.includes('class="category-editorial-anchor"'))) sections.push([]);
      const isVarieties = varietyHeading.test(label);
      const revisedTitle = isVarieties ? "Outras variedades de rapé" : ethnicity && reviewedEthnicityTitle(label);
      if (revisedTitle) {
        // The original title already supplied the fragment ID for existing links.
        label = revisedTitle;
        node.children = parseDocument(revisedTitle).children;
      }
      const choices = isVarieties && varietyPaths ? drawVarieties(varietyPaths, ethnicity) : undefined;
      if (isVarieties) varietySections.set(sections.at(-1)!, choices);
      if (choices?.length !== 0) {
        items.push({ id: node.attribs.id, label });
        if (firstHeading) {
          node.attribs.class = `${node.attribs.class ?? ""} category-editorial-title`.trim();
          firstHeading = false;
        }
      }
    }
    const imageOnly = node.name === "p" && !textContent(node).trim() &&
      findAll(e => /^(img|picture)$/.test(e.name), node.children).length > 0;
    if (imageOnly) node.name = "figure";
    if (node.name === "figure") {
      node.attribs.class = `${node.attribs.class ?? ""} category-editorial-media`.trim();
    }
    let block = getOuterHTML(node, { encodeEntities: false });
    if (node.name === "p" && items.at(-1)?.label === "Compras internacionais" &&
      findAll(el => el.name === "a" && textContent(el).trim() === "Sacred Connection", node.children).length) {
      block = internationalPartnerCards(pathname);
    }
    if (/^(img|picture)$/.test(node.name)) block = `<figure class="category-editorial-media">${block}</figure>`;
    sections.at(-1)!.push(block);
  }
  flushInline();
  const content = sections.filter(section => section.length && varietySections.get(section)?.length !== 0).map(section => {
    const html = section.join("\n");
    return `<section class="category-editorial-section">${varietySections.has(section) ? formatVarietyCards(html, varietySections.get(section)) : html}</section>`;
  }).join("\n");
  return { html: content, items };
}

export function prepareCategoryEditorialHtml(html: string) {
  return buildCategoryEditorial(html).html;
}
