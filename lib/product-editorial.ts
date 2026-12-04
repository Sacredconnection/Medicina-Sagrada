import { parseDocument } from "htmlparser2";
import { findAll, findOne, getOuterHTML, textContent } from "domutils";
import { readFile } from "node:fs/promises";
import path from "node:path";

type ContentNode = ReturnType<typeof parseDocument>["children"][number];
type Block = { tag: string; html: string };

const inline = /^(a|b|br|em|i|small|span|strong|sub|sup|u)$/;
const heading = /^h[1-6]$/;
const oldStoreWrappers = new Set(["row-fluid", "span6", "span12", "principal", "info-principal-produto", "breadcrumbs", "cep", "form-inline", "input-append", "abas-custom", "tab-content", "tab-pane"]);
const legacySubtitles = new Set(["Kuripe e Tepi", "Kuripe", "Tepi", "Aplicação de Rapé Sagrado", "Recebendo o Remédio", "Recebendo a Medicina"]);
const sentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" });
const serialize = (node: ContentNode) => getOuterHTML(node, { encodeEntities: "utf8" });
const escapeText = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\u00a0", "&nbsp;");

function paragraphGroups(text: string) {
  if (text.length < 480) return [text];
  const groups: string[] = [];
  let start = 0;
  for (const { index } of sentences.segment(text)) {
    if (index - start >= 240 && text.length - index >= 120) {
      groups.push(text.slice(start, index).trim());
      start = index;
    }
  }
  return [...groups, text.slice(start).trim()];
}

// Classic Woo descriptions mix paragraphs with loose text inside alignment divs.
// Keep links, inline emphasis, figures, lists and meaningful containers intact.
function contentBlocks(nodes: ContentNode[]) {
  const blocks: ContentNode[] = [];
  let loose = "";
  function flush() {
    if (loose.trim()) blocks.push(...parseDocument(`<p>${loose.trim()}</p>`).children);
    loose = "";
  }
  for (const node of nodes) {
    if (node.type === "text") {
      const paragraphs = serialize(node).split(/\r?\n\s*\r?\n/);
      for (const [index, paragraph] of paragraphs.entries()) {
        if (index) flush();
        loose += paragraph;
      }
      continue;
    }
    if ("attribs" in node && inline.test(node.name)) {
      loose += serialize(node);
      continue;
    }
    flush();
    if ("attribs" in node && node.name === "div") {
      const classes = (node.attribs.class ?? "").split(/\s+/);
      if (!textContent(node).trim() && (node.attribs.id?.startsWith("gtx-") || classes.includes("gtx-bubble"))) continue;
      if (classes.includes("group") && classes.includes("w-full")) {
        const prose = findOne(el => el.attribs.class?.split(/\s+/).includes("markdown") === true, node.children);
        if (prose) {
          blocks.push(...contentBlocks(prose.children));
          continue;
        }
      }
      if (classes.some(name => oldStoreWrappers.has(name)) && (!node.attribs.id || node.attribs.id === "descricao")) {
        blocks.push(...contentBlocks(node.children));
        continue;
      }
    }
    if ("attribs" in node && node.name === "div" &&
        Object.keys(node.attribs).every(key => key === "style" && /^\s*text-align\s*:\s*(justify|center|left);?\s*$/i.test(node.attribs.style))) {
      blocks.push(...contentBlocks(node.children));
    } else {
      blocks.push(node);
    }
  }
  flush();
  return blocks;
}

export async function readProductEditorial(html: string, slug: string, draft: boolean) {
  if (draft && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    try {
      const edited = await readFile(path.join(process.cwd(), "content/produtos/editorial", slug + ".html"), "utf8");
      return productEditorial(edited, false);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  return productEditorial(html, draft);
}

export function productEditorial(html: string, draft: boolean) {
  const blocks: Block[] = [];
  const add = (tag: string, html: string) => blocks.push({ tag, html });
  for (const node of contentBlocks(parseDocument(html).children)) {
    if (!("attribs" in node)) {
      add(node.type, serialize(node));
      continue;
    }
    if (draft && node.attribs.style && /^(p|h[1-6])$/.test(node.name)) {
      const style = node.attribs.style.split(";").filter(rule => rule.trim() && !/^\s*text-align\s*:/i.test(rule)).join(";");
      if (style) node.attribs.style = style;
      else delete node.attribs.style;
    }
    const text = textContent(node).trim();
    if ((node.name === "p" || heading.test(node.name)) && !text &&
        !node.attribs.id && !findAll(el => Boolean(el.attribs.id || el.attribs.name) || !/^(b|br|em|i|span|strong)$/.test(el.name), node.children).length) continue;

    if (draft && node.name === "p" && blocks.length && !heading.test(blocks.at(-1)!.tag)) {
      if (/^embalagem\s*:/i.test(text)) add("h3", "<h3>Apresentação e composição</h3>");
      if (/^precauções\s*:/i.test(text)) add("h3", "<h3>Cuidados de conservação e uso</h3>");
    }

    if (heading.test(node.name) || (draft && node.name === "p" && legacySubtitles.has(text))) {
      const previousHeading = blocks.findLast(block => heading.test(block.tag));
      const first = !blocks.some(block => block.tag !== "comment");
      node.name = first ? "h2" : (node.name === "h4" && previousHeading && previousHeading.tag !== "h2" ? "h4" : "h3");
    } else if (draft && node.name === "p" && node.children.every(child => child.type === "text")) {
      const groups = paragraphGroups(text);
      if (groups.length > 1) {
        node.children[0].data = groups[0];
        add("p", serialize(node));
        for (const group of groups.slice(1)) add("p", `<p>${escapeText(group)}</p>`);
        continue;
      }
    }
    add(node.name, serialize(node));
  }
  return blocks;
}
