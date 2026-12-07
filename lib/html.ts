import sanitizeHtml from "sanitize-html";
import { parseDocument } from "htmlparser2";
import { append, appendChild, findAll, getOuterHTML, prepend, removeElement, replaceElement, textContent } from "domutils";
import type { WordPressMedia } from "@/lib/types";

export const cleanHtml = (
  html: string,
  textFilter?: (text: string, tagName: string) => string,
  { removeHeadings = false, allowDetails = false }: { removeHeadings?: boolean; allowDetails?: boolean } = {},
) =>
  sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "figure",
      "figcaption",
      "img",
      "iframe",
      "picture",
      "source",
      ...(allowDetails ? ["details", "summary"] : []),
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["id", "class", "title", "aria-label"],
      a: ["href", "name", "target", "rel"],
      img: [
        "src",
        "srcset",
        "sizes",
        "alt",
        "title",
        "width",
        "height",
        "loading",
        "decoding",
      ],
      iframe: [
        "src",
        "title",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "loading",
        "referrerpolicy",
      ],
      source: ["src", "srcset", "sizes", "type", "media"],
    },
    allowedIframeHostnames: [
      "www.youtube.com",
      "youtube.com",
      "www.youtube-nocookie.com",
      "player.vimeo.com",
    ],
    transformTags: {
      a: (_tagName, attribs) => {
        const external = /^(?:https?:)?\/\//i.test(attribs.href ?? "") || attribs.target === "_blank";
        return {
          tagName: "a",
          attribs: external
            ? { ...attribs, rel: "noopener noreferrer" }
            : attribs,
        };
      },
      iframe: (_tagName, attribs) => ({
        tagName: "iframe",
        attribs: {
          ...attribs,
          loading: "lazy",
          allow: "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen",
          referrerpolicy: "strict-origin-when-cross-origin",
        },
      }),
    },
    ...(removeHeadings
      ? { exclusiveFilter: (frame) => /^h[1-6]$/.test(frame.tag) }
      : {}),
    ...(textFilter ? { textFilter } : {}),
  });

const namedEntities: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

const decodeHtmlEntities = (value: string) =>
  value
    .replace(/&#x([\da-f]+);/gi, (entity, code: string) => {
      const point = Number.parseInt(code, 16);
      return Number.isSafeInteger(point) ? String.fromCodePoint(point) : entity;
    })
    .replace(/&#(\d+);/g, (entity, code: string) => {
      const point = Number.parseInt(code, 10);
      return Number.isSafeInteger(point) ? String.fromCodePoint(point) : entity;
    })
    .replace(/&(amp|apos|gt|lt|nbsp|quot);/gi, (entity, name: string) =>
      namedEntities[name.toLowerCase()] ?? entity,
    );

export const plainText = (html: string) =>
  decodeHtmlEntities(
    sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }),
  )
    .replace(/\s+/g, " ")
    .trim();

const shortcodeMediaIdPattern = /\[(?:ux_image\b[^\]]*\bid|ux_banner\b[^\]]*\bbg)=?(?:&(?:#8221|#8243|quot);|["“”″])?(\d+)/gi;

export const articleShortcodeMediaIds = (html: string) =>
  [...html.matchAll(shortcodeMediaIdPattern)]
    .map((match) => Number(match[1]))
    .filter((id, index, ids) => Number.isSafeInteger(id) && ids.indexOf(id) === index);

const normalizeShortcode = (shortcode: string) =>
  decodeHtmlEntities(shortcode)
    .replace(/[“”″]/g, '"')
    .replace(/&amp;/g, "&");

const shortcodeAttribute = (shortcode: string, attribute: string) => {
  const normalized = normalizeShortcode(shortcode);
  const quoted = normalized.match(new RegExp(`\\b${attribute}\\s*=\\s*"([^"]*)"`, "i"));
  if (quoted) return quoted[1].trim();
  return normalized.match(new RegExp(`\\b${attribute}\\s*=\\s*([^\\s\\]]+)`, "i"))?.[1]?.trim() ?? "";
};

const localizeArticleUrl = (value: string) => {
  try {
    const url = new URL(value);
    if (url.hostname === "medicinasagrada.com.br" || url.hostname === "www.medicinasagrada.com.br") {
      return `${url.pathname}${url.search}${url.hash}`;
    }
    if (
      (url.hostname === "sacred-snuff.com" || url.hostname === "www.sacred-snuff.com") &&
      url.pathname === "/product/kuntanawa-rape-samauma-flower/"
    ) {
      return "/product/rape-kuntanawa-flor-de-samauma/";
    }
  } catch {
    // Relative and fragment URLs already point at the current site.
  }
  return value;
};

export function aboutPageProse(html: string) {
  const document = parseDocument(html);
  for (const container of findAll(el => el.attribs.class?.split(/\s+/).includes("video-container") === true, document.children)) {
    if (findAll(el => el.name === "iframe", container.children).length) removeElement(container);
  }
  return getOuterHTML(document);
}

const youtubeEmbedUrl = (value: string) => {
  try {
    const url = new URL(value);
    const id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v");
    return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : "";
  } catch {
    return "";
  }
};

const escapedAttribute = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function prepareArticleHtml(html: string, media: WordPressMedia[] = []) {
  const mediaById = new Map(media.flatMap((item) => item.id ? [[item.id, item] as const] : []));
  const layoutShortcodes = new Set(["section", "row", "col", "text_box"]);
  const layoutStack: { name: string; visibility: string }[] = [];

  let prepared = html.replace(/\[(\/)?([a-z_][\w-]*)(?:\s[^\]]*)?\]/gi, (shortcode, closing: string | undefined, rawName: string) => {
    const name = rawName.toLowerCase();
    if (layoutShortcodes.has(name)) {
      if (closing) {
        const index = layoutStack.findLastIndex((item) => item.name === name);
        if (index >= 0) layoutStack.splice(index);
        return name === "row" || name === "col" ? "</div>" : "";
      } else {
        layoutStack.push({ name, visibility: shortcodeAttribute(shortcode, "visibility") });
      }
      return name === "row" ? '<div class="article-row">' : name === "col" ? '<div class="article-column">' : "";
    }
    if (closing && name === "ux_banner") return "";

    if (name === "ux_video" && !closing) {
      const embedUrl = youtubeEmbedUrl(shortcodeAttribute(shortcode, "url"));
      return embedUrl
        ? `<div class="article-video"><iframe src="${escapedAttribute(embedUrl)}" title="Vídeo da matéria" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
        : "";
    }

    if ((name === "ux_image" || name === "ux_banner") && !closing) {
      const id = Number(shortcodeAttribute(shortcode, name === "ux_image" ? "id" : "bg"));
      const item = mediaById.get(id);
      if (!item?.source_url) return "";
      const width = item.media_details?.width ?? 1200;
      const height = item.media_details?.height ?? 675;
      const image = `<img src="${escapedAttribute(item.source_url)}" alt="${escapedAttribute(item.alt_text ?? "")}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
      const href = localizeArticleUrl(shortcodeAttribute(shortcode, "link"));
      const visibility = shortcodeAttribute(shortcode, "visibility") || layoutStack.findLast((item) => item.visibility)?.visibility;
      const variant = visibility === "show-for-small" ? " article-media-mobile" : visibility === "hide-for-small" ? " article-media-desktop" : "";
      return `<figure class="article-media${variant}">${href ? `<a href="${escapedAttribute(href)}">${image}</a>` : image}</figure>`;
    }

    if (name === "button" && !closing) {
      const label = shortcodeAttribute(shortcode, "text") || "Conheça nossos produtos";
      const href = localizeArticleUrl(shortcodeAttribute(shortcode, "link"));
      return href ? `<p class="article-inline-cta"><a href="${escapedAttribute(href)}">${escapedAttribute(label)}</a></p>` : "";
    }

    if ((name === "ux_bestseller_products" || name === "ux_featured_products") && !closing) {
      const label = shortcodeAttribute(shortcode, "title") || "Conheça também";
      return `<p class="article-inline-cta"><a href="/product-category/rape/">${escapedAttribute(label)}</a></p>`;
    }

    return shortcode;
  });

  prepared = prepared
    .replace(/href=(["'])https?:\/\/(?:www\.)?medicinasagrada\.com\.br(\/[^"']*)\1/gi, 'href=$1$2$1')
    .replace(/<h([1-6])\b[^>]*>(?:\s|&nbsp;|<br\s*\/?\s*>)*<\/h\1>/gi, "")
    .replace(/<h1\b([^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(/<h[56]\b([^>]*)>/gi, "<h3$1>")
    .replace(/<\/h[56]>/gi, "</h3>");

  const document = parseDocument(cleanHtml(prepared));
  // WordPress inserts breaks between column shortcodes; they are not grid items.
  for (const row of findAll((element) => /\barticle-row\b/.test(element.attribs.class ?? ""), document.children)) {
    row.children.filter((node) => "name" in node && node.name === "br").forEach(removeElement);
  }
  // Images pasted inside prose or headings are separate editorial media blocks.
  const illustratedHeadings = new Map<(typeof document.children)[number], (typeof document.children)[number]>();
  for (const image of findAll((element) => element.name === "img", document.children)) {
    let block = image.parent;
    while (block && !("name" in block && /^(p|h[1-6]|figure)$/.test(block.name))) block = block.parent;
    if (!block || !("name" in block) || block.name === "figure") continue;
    const parent = image.parent;
    const mediaNode = parent && "name" in parent && parent.name === "a" && !textContent(parent).trim()
      ? parent : image;
    const figure = parseDocument('<figure class="article-media"></figure>').children[0];
    if (!("children" in figure)) continue;
    const alignment = (image.attribs.class ?? "").match(/\balign(?:left|right|center|none)\b/)?.[0];
    if (alignment && "attribs" in figure) figure.attribs.class += ` ${alignment}`;
    removeElement(mediaNode);
    appendChild(figure, mediaNode);
    prepend(block, figure);
    if (/^h[1-6]$/.test(block.name) && !illustratedHeadings.has(block)) illustratedHeadings.set(block, figure);
  }
  for (const [heading, firstFigure] of illustratedHeadings) {
    removeElement(heading);
    prepend(firstFigure, heading);
  }
  // Double editor breaks mark paragraph boundaries, while single breaks may carry data.
  for (const paragraph of findAll((element) => element.name === "p", document.children)) {
    const groups: (typeof paragraph.children)[] = [[]];
    let pending: typeof paragraph.children = [];
    let breaks = 0;
    for (const node of [...paragraph.children]) {
      if (("name" in node && node.name === "br") || ("data" in node && !node.data.trim())) {
        pending.push(node);
        if ("name" in node && node.name === "br") breaks++;
        continue;
      }
      if (breaks >= 2 && groups.at(-1)!.length) groups.push([]);
      else groups.at(-1)!.push(...pending);
      groups.at(-1)!.push(node);
      pending = [];
      breaks = 0;
    }
    if (breaks < 2) groups.at(-1)!.push(...pending);
    if (groups.length < 2) continue;
    for (const nodes of groups) {
      const nextParagraph = parseDocument("<p></p>").children[0];
      if (!("children" in nextParagraph)) continue;
      for (const node of nodes) {
        removeElement(node);
        appendChild(nextParagraph, node);
      }
      prepend(paragraph, nextParagraph);
    }
    removeElement(paragraph);
  }
  // Strip only spacer breaks at paragraph edges, including breaks inside emphasis.
  for (const paragraph of findAll((element) => element.name === "p", document.children)) {
    const leaves: typeof paragraph.children = [];
    const collect = (nodes: typeof paragraph.children) => {
      for (const node of nodes) {
        if ("children" in node && node.children.length) collect(node.children);
        else if ("data" in node ? node.data.trim() : "name" in node && /^(br|img|iframe|video|audio)$/.test(node.name)) leaves.push(node);
      }
    };
    collect(paragraph.children);
    const isBreak = (node: (typeof leaves)[number] | undefined) => node && "name" in node && node.name === "br";
    while (isBreak(leaves[0])) removeElement(leaves.shift()!);
    while (isBreak(leaves.at(-1))) removeElement(leaves.pop()!);
  }
  // Legacy editors used blank paragraphs for spacing; let the article CSS own it.
  findAll((element) => /^(p|h[2-4])$/.test(element.name) &&
    !textContent(element).replace(/\s|\u00a0/g, "") &&
    !findAll((child) => /^(img|iframe|video|audio|source|svg)$/.test(child.name), element.children).length,
  document.children).forEach(removeElement);

  // Builder columns describe the old page, not the reading measure. Flatten them
  // so missing media never reserves half a row and prose can continue below photos.
  for (const row of findAll((element) => /\barticle-row\b/.test(element.attribs.class ?? ""), document.children)) {
    const columns = row.children.filter((node) => "attribs" in node && /\barticle-column\b/.test(node.attribs.class ?? ""));
    const mediaColumns = columns.filter((column) => "children" in column &&
      !textContent(column).trim() && findAll((element) => element.name === "figure", column.children).length);
    // A photo stored after its copy must come first for natural text wrapping.
    const ordered = [...mediaColumns, ...columns.filter((column) => !mediaColumns.includes(column))];
    for (const column of ordered) {
      if (!("children" in column)) continue;
      for (const child of [...column.children]) {
        removeElement(child);
        appendChild(row, child);
      }
      removeElement(column);
    }
    // Unwrap the row too: subsequent paragraphs should use the space below a photo.
    for (const child of [...row.children]) {
      removeElement(child);
      prepend(row, child);
    }
    removeElement(row);
  }
  // These breaks were builder separators, not editorial line breaks.
  document.children.filter((node) => "name" in node && node.name === "br").forEach(removeElement);

  // Some old button shortcodes were wrapped in a heading by the editor.
  for (const heading of findAll((element) => /^h[2-4]$/.test(element.name), document.children)) {
    const button = findAll((element) => /\barticle-inline-cta\b/.test(element.attribs.class ?? ""), heading.children)[0];
    if (button && textContent(heading).trim() === textContent(button).trim()) {
      removeElement(button);
      replaceElement(heading, button);
    }
  }

  const sourceHeadings = findAll((element) => /^h[2-4]$/.test(element.name) &&
    /^(fontes|referências|referencias|bibliografia)\s*:?[\s]*$/i.test(textContent(element).trim()),
  document.children);
  for (const heading of sourceHeadings) {
    const section = findAll((element) => element.name === "section", parseDocument('<section class="article-sources" aria-label="Fontes da matéria"></section>').children)[0];
    let sibling = heading.next;
    replaceElement(heading, section);
    appendChild(section, heading);
    while (sibling) {
      if ("name" in sibling && (/^h[1-6]$/.test(sibling.name) ||
        ("attribs" in sibling && /\barticle-(?:inline|shop)-cta\b/.test(sibling.attribs.class ?? "")))) break;
      const next = sibling.next;
      removeElement(sibling);
      appendChild(section, sibling);
      sibling = next;
    }
  }
  // Pair consecutive editorial photos without combining responsive banner variants.
  const isGalleryPhoto = (node: (typeof document.children)[number]) => {
    if (!("attribs" in node) || node.name !== "figure" ||
      /\barticle-media-(?:mobile|desktop)\b/.test(node.attribs.class ?? "")) return false;
    const images = findAll((element) => element.name === "img", node.children);
    if (images.length !== 1) return false;
    const width = Number(images[0].attribs.width);
    const height = Number(images[0].attribs.height);
    return width > 0 && height > 0 && width / height <= 1.8;
  };
  for (const photo of findAll((element) => element.name === "figure", document.children)) {
    if (!photo.parent || ("attribs" in photo.parent && photo.parent.attribs.class === "article-gallery") ||
      !isGalleryPhoto(photo)) continue;
    const photos = [photo];
    let sibling = photo.next;
    while (sibling) {
      if ("data" in sibling && !sibling.data.trim()) { sibling = sibling.next; continue; }
      if (!isGalleryPhoto(sibling) || !("attribs" in sibling)) break;
      photos.push(sibling);
      sibling = sibling.next;
    }
    if (photos.length < 2) continue;
    const gallery = parseDocument('<div class="article-gallery"></div>').children[0];
    if (!("children" in gallery)) continue;
    prepend(photo, gallery);
    for (const item of photos) {
      removeElement(item);
      appendChild(gallery, item);
    }
  }
  // Restore the editorial text wrap lost when legacy inline styles are sanitized.
  // Wide banners and galleries keep their full-width composition.
  for (const photo of findAll((element) => element.name === "figure", document.children)) {
    if (!isGalleryPhoto(photo) || (photo.parent && "attribs" in photo.parent &&
      /\barticle-gallery\b/.test(photo.parent.attribs.class ?? ""))) continue;
    photo.attribs.class = `${photo.attribs.class ?? ""} article-photo-wrap`.trim();
    // A closing photo belongs with the final prose, rather than an empty line
    // after it. Stop at another photo or a section heading to keep its context.
    let following = photo.next;
    while (following && "data" in following && !following.data.trim()) following = following.next;
    if (following && "name" in following && /^h[2-4]$/.test(following.name)) {
      let body = following.next;
      while (body && "data" in body && !body.data.trim()) body = body.next;
      if (body && "name" in body && body.name === "p") {
        removeElement(photo);
        append(following, photo);
        continue;
      }
    }
    if (!following || ("attribs" in following && /\barticle-(?:sources|inline-cta|shop-cta)\b/.test(following.attribs.class ?? ""))) {
      let previous = photo.prev;
      let firstParagraph: typeof photo | undefined;
      let length = 0;
      while (previous) {
        if ("data" in previous && !previous.data.trim()) { previous = previous.prev; continue; }
        if (!("attribs" in previous) || previous.name !== "p") break;
        firstParagraph = previous;
        length += textContent(previous).length;
        if (length >= 450) break;
        previous = previous.prev;
      }
      if (firstParagraph) {
        removeElement(photo);
        prepend(firstParagraph, photo);
      }
    }
  }
  return getOuterHTML(document, { encodeEntities: false });
}

export function articleReadingLayout(html: string, cmsExcerpt: string) {
  const document = parseDocument(cleanHtml(html));
  const elements = findAll(() => true, document.children);
  const usedIds = new Set(elements.map(element => element.attribs.id).filter(Boolean));
  const prose = elements.filter(element => {
    for (let parent = element.parent; parent; parent = parent.parent) {
      if ("attribs" in parent && /\barticle-(?:shop-cta|inline-cta|sources)\b/.test(parent.attribs.class ?? "")) return false;
    }
    return true;
  });
  const sections = [];
  for (const heading of prose.filter(element => /^h[23]$/.test(element.name))) {
    const label = textContent(heading).trim();
    if (!label) continue;
    let id = heading.attribs.id;
    if (!id) {
      const slug = label.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const base = `materia-${slug || "secao"}`;
      id = base;
      for (let suffix = 2; usedIds.has(id); suffix++) id = `${base}-${suffix}`;
      heading.attribs.id = id;
      usedIds.add(id);
    }
    sections.push({ id, label, level: heading.name === "h2" ? 2 : 3 });
  }
  const description = plainText(cmsExcerpt);
  // Older WordPress excerpts often contain builder shortcodes and a cut-off sentence.
  const firstParagraph = prose.find(element => element.name === "p" && textContent(element).trim().length > 35);
  const openingSentence = firstParagraph && Array.from(
    new Intl.Segmenter("pt-BR", { granularity: "sentence" }).segment(textContent(firstParagraph).trim()),
    part => part.segment.trim(),
  ).find(sentence => sentence.length >= 35 && sentence.length <= 280);
  const hasEditorialExcerpt = description.length > 0 && description.length <= 280 &&
    !/[\[\]…]|&hellip;|\.\.\./i.test(description);
  const summary = hasEditorialExcerpt ? description : openingSentence ?? "";
  return { html: getOuterHTML(document), sections, summary };
}

export const excerpt = (html: string, maximumLength = 160) => {
  const text = plainText(html);
  if (text.length <= maximumLength) return text;
  return `${text.slice(0, maximumLength - 1).replace(/\s+\S*$/, "")}…`;
};
