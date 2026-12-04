import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { parseDocument } from "htmlparser2";
import { textContent } from "domutils";
import { productEditorial, readProductEditorial } from "../lib/product-editorial.ts";

const format = (html, draft = true) => productEditorial(html, draft).map(block => block.html).join("\n");

test("cada ficha revisada abre com título e parágrafo e suas seções têm conteúdo", async () => {
  const directory = new URL("../content/produtos/editorial/", import.meta.url);
  const files = (await readdir(directory)).filter(name => name.endsWith(".html"));
  assert.ok(files.length);
  for (const filename of files) {
    const html = await readFile(new URL(filename, directory), "utf8");
    const tags = parseDocument(html).children.filter(node => node.type === "tag").map(node => node.name);
    assert.deepEqual(tags.slice(0, 2), ["h2", "p"], filename);
    assert.equal(tags.filter(tag => tag === "h2").length, 1, filename);
    if (tags.length > 2) assert.equal(tags[2], "h3", filename);
    for (const [index, tag] of tags.entries()) {
      if (tag === "h3" || tag === "h4") assert.ok(tags[index + 1] && tags[index + 1] !== "h3", filename);
    }
    const blocks = await readProductEditorial("", filename.slice(0, -5), true);
    assert.deepEqual(blocks.map(block => block.tag), tags, filename);
  }
});

test("a prévia recupera títulos e parágrafos em estruturas antigas e preserva divs com âncora própria", () => {
  const html = '<div class="row-fluid"><div id="descricao" class="tab-pane"><h2>Estoraque</h2><p>A resina.</p></div></div><div class="group w-full"><div class="markdown"><h3>O aroma</h3><p>Notas balsâmicas.</p></div></div><div id="gtx-trans"><br></div><div id="autor"><p>Créditos.</p></div>';
  const blocks = productEditorial(html, true);
  assert.deepEqual(blocks.map(block => block.tag), ["h2", "p", "h3", "p", "div"]);
  assert.equal(blocks.at(-1).html, '<div id="autor"><p>Créditos.</p></div>');
});

test("a prévia do Awiry usa o texto editável da raiz e a redação publicada continua disponível", async () => {
  const html = '<div style="text-align:justify"><h2>Rapé Apurinã – Awiry</h2><p>Sobre o Awiry do poderoso Rapé Apurinã – Awiry.</p><p>Introdução.</p><p>Sendo uma planta nativa, depende dos rios.</p><p>As folhas desta planta secam ao sol.</p></div><p>&nbsp;</p>';
  const draft = (await readProductEditorial(html, "apurina-awiry", true)).map(block => block.html).join("\n");
  assert.match(draft, /<h2>O Awiry dos Apurinã<\/h2>/);
  assert.match(draft, /<h3>A planta e os rios<\/h3>/);
  assert.match(draft, /Nas baixadas da floresta amazônica/);
  assert.equal(format(draft), draft);
  const published = await readProductEditorial(html, "apurina-awiry", false);
  assert.match(published.map(block => block.html).join("\n"), /Sobre o Awiry do poderoso/);
});

test("as quebras preservam frases, ênfase, links, âncoras, cores e listas do catálogo", () => {
  const prose = "A primeira frase descreve o produto. A próxima apresenta outro aspecto da história. ".repeat(9).trim();
  const input = `<h2>História</h2><p id="origem" style="color:green;text-align:justify">${prose}</p><p><strong>Veja <a href="/povo/">o povo</a></strong>.</p><ul><li>Peça</li></ul>`;
  const output = format(input);
  assert.equal(textContent(parseDocument(output)).replace(/\s+/g, ""), textContent(parseDocument(input)).replace(/\s+/g, ""));
  assert.ok((output.match(/<p\b/g) ?? []).length > 2);
  assert.equal((output.match(/id="origem"/g) ?? []).length, 1);
  assert.match(output, /style="color:green"/);
  assert.match(output, /<strong>Veja <a href="\/povo\/">o povo<\/a><\/strong>/);
  assert.match(output, /<ul><li>Peça<\/li><\/ul>/);
  assert.equal(format(output), output);
  assert.deepEqual(productEditorial("<div><p>&nbsp;<br></p></div>", true), []);
});
