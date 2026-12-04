import assert from "node:assert/strict";
import test from "node:test";
import { parseDocument } from "htmlparser2";
import { findAll, textContent } from "domutils";
import { buildCategoryEditorial, prepareCategoryEditorialHtml as prepareEditorial } from "../lib/category-editorial.ts";
import { cleanHtml } from "../lib/html.ts";

const prepareCategoryEditorialHtml = html => prepareEditorial(cleanHtml(html));

test("draws different sets of up to three available varieties, keeping each card with its photo and text", t => {
  const base = "/product-category/rape/";
  const current = base + "shanenawa/";
  const paths = ["huni-kuin", "katukina", "nukini", "kuntanawa", "puyanawa", "rape-apurina"].map(slug => base + slug + "/");
  const pool = [current, base + "rape-shanenawa/", ...paths, paths[0], "/product-category/acessorios/"];
  const input = cleanHtml('<h2>Outras variedades de rapé</h2><p>Apresentação.</p><div id="linha-huni"><h3>Huni Kuin</h3><p>Relato dos <a href="/product-category/rape/huni-kuin/">Huni Kuin</a>. Detalhes da comunidade.</p></div>');
  const draw = () => {
    const { html } = buildCategoryEditorial(input, current, pool);
    const doc = parseDocument(cleanHtml(html, undefined, { allowDetails: true }));
    assert.equal(findAll(el => el.attribs.id === "linha-huni", doc.children).length, 1);
    const cards = findAll(el => el.name === "article", doc.children);
    assert.equal(cards.length, 3);
    return cards.map(card => {
      const link = findAll(el => el.name === "a", card.children)[0];
      const image = findAll(el => el.name === "img", card.children)[0];
      const slug = link.attribs.href.split("/").at(-2).replace(/^rape-/, "");
      assert.equal(image.attribs.src, `/assets/aprenda/povos/${slug}.webp`);
      assert.equal(findAll(el => el.name === "details", card.children).length, 1);
      if (slug === "huni-kuin") assert.match(textContent(card), /Detalhes da comunidade/);
      return link.attribs.href;
    });
  };
  const random = t.mock.method(Math, "random", () => 0);
  assert.deepEqual(draw(), paths.slice(0, 3));
  random.mock.mockImplementation(() => 0.999);
  assert.deepEqual(draw(), paths.slice(3).reverse());
});

test("a short variety pool yields only distinct alternatives, and an empty one preserves adjacent sections", () => {
  const current = "/product-category/rape/katukina/";
  const other = "/product-category/rape/nukini/";
  const input = "<h2>Outras variedades de rapé</h2><h2>História</h2><p>Texto da categoria.</p>";
  const available = buildCategoryEditorial(input, current, [current, other, other]);
  assert.equal(findAll(el => el.name === "article", parseDocument(available.html).children).length, 1);
  const empty = buildCategoryEditorial(input, current, [current]);
  assert.doesNotMatch(empty.html, /category-variety|Outras variedades/);
  assert.match(empty.html, /Texto da categoria/);
  assert.deepEqual(empty.items, [{ id: "categoria-historia", label: "História" }]);
});

test("revised ethnicity headings match the index and keep the original fragment targets", () => {
  const input = cleanHtml('<h2><b>RAPÉ KATUKINA: O QUE É?</b></h2><p>Texto.</p><h2 id="rituais">BENEFÍCIOS DO RAPÉ KATUKINA</h2>');
  const content = buildCategoryEditorial(input, "/product-category/rape/katukina/");
  assert.deepEqual(content.items, [
    { id: "categoria-rape-katukina-o-que-e", label: "O preparo do rapé Katukina" },
    { id: "rituais", label: "O rapé nos rituais Katukina" },
  ]);
  const headings = findAll(el => el.name === "h2", parseDocument(content.html).children);
  assert.deepEqual(headings.map(textContent), content.items.map(item => item.label));
  assert.equal(buildCategoryEditorial(input, "/product-category/rape/").items[0].label, "RAPÉ KATUKINA: O QUE É?");
});

test("revises known passages and preserves newly edited prose and links from the catalog", () => {
  const original = "O povo Apurinã acredita que o uso do rapé ajuda a facilitar a comunicação com o mundo espiritual, promover o bem-estar físico e emocional e fornecer proteção contra energias negativas. A prática de usar rapé é uma parte importante de suas tradições culturais e espirituais.";
  const update = '<p>Relato da comunidade com <a href="/referencia/">uma referência nova</a>.</p>';
  const input = cleanHtml(`<h2>Awiry</h2><p>${original}</p>${update}`);
  const { html } = buildCategoryEditorial(input, "/product-category/rape/rape-apurina/");
  assert.ok(html.includes("Na tradição Apurinã, o Awiry está ligado à proteção e à comunicação com o mundo espiritual."));
  assert.ok(html.includes(update));
  assert.ok(buildCategoryEditorial(input, "/product-category/incensos/").html.includes(original));
});

test("groups a heading with prose across legacy rows and preserves media and links", () => {
  const html = '<div id="intro" class="row"><div class="col"><h2>Título</h2><p><a href="/foto/"><img src="/foto.png" alt="Foto" width="1180" height="478"></a></p><h2>Assunto</h2></div></div><div class="row"><p>Texto <strong>original</strong> com <a href="/destino/">link</a>.</p></div>';
  const output = prepareCategoryEditorialHtml(html);
  const document = parseDocument(output);
  const sections = findAll(e => e.name === "section", document.children);
  assert.equal(sections.length, 2);
  assert.equal(textContent(sections[1]).replace(/\s+/g, " ").trim(), "Assunto Texto original com link.");
  assert.equal(textContent(document).replace(/\s/g, ""), textContent(parseDocument(html)).replace(/\s/g, ""));
  assert.match(output, /id="intro"/);
  assert.match(output, /class="category-editorial-title"/);
  assert.match(output, /<figure class="category-editorial-media"><a href="\/foto\/">/);
  assert.match(output, /src="\/foto.png" alt="Foto" width="1180" height="478"/);
  assert.match(output, /href="\/destino\/"/);
  assert.doesNotMatch(output, /class="row"|class="col"/);
});

test("preserves lists, quotes, inline icons and deliberate internal breaks", () => {
  const output = prepareCategoryEditorialHtml('<h2>Guia</h2><p>&nbsp;<br></p><p>Busca <img src="/search-icon.svg" alt=""> disponível.</p><ul><li><p>Primeiro</p></li><li>Segundo</li></ul><blockquote><p>Nota<br>complementar</p></blockquote><hr><h2>Continuação</h2><p>Final.</p>');
  assert.match(output, /<ul><li><p>Primeiro<\/p><\/li><li>Segundo<\/li><\/ul>/);
  assert.match(output, /<blockquote><p>Nota<br>complementar<\/p><\/blockquote>/);
  assert.match(output, /<p>Busca <img src="\/search-icon.svg" alt> disponível.<\/p>/);
  assert.doesNotMatch(output, /<hr>|&nbsp;|<figure/);
});

test("normalizes heading levels, keeps standalone dividers and sanitizes source HTML", () => {
  const output = prepareCategoryEditorialHtml('<h1>Introdução</h1><p>Primeiro</p><hr><p>Segundo</p><script>alert(1)</script><h3>Detalhe</h3>');
  assert.match(output, /<h2[^>]*class="category-editorial-title">Introdução<\/h2>/);
  assert.match(output, /<hr>/);
  assert.match(output, /<h3>Detalhe<\/h3>/);
  assert.doesNotMatch(output, /<h1|<script|alert\(1\)/);
});

test("index targets are stable, unique, and preserve existing fragment destinations", () => {
  const input = '<div id="categoria-uso"><h2>Uso</h2><p>Primeiro.</p></div><h2>Uso</h2><h2 id="origem">Origem &amp; tradição</h2>';
  const content = buildCategoryEditorial(cleanHtml(input));
  assert.deepEqual(content.items, [
    { id: "categoria-uso-2", label: "Uso" },
    { id: "categoria-uso-3", label: "Uso" },
    { id: "origem", label: "Origem & tradição" },
  ]);
  const headings = findAll(e => e.name === "h2", parseDocument(cleanHtml(content.html)).children);
  assert.deepEqual(headings.map(e => e.attribs.id), content.items.map(item => item.id));
  assert.deepEqual(buildCategoryEditorial(cleanHtml(input)), content);
  assert.equal(buildCategoryEditorial("<p>Texto sem títulos.</p>").items.length, 0);
});

test("variety cards preserve the index, legacy row targets, original copy and local category links", () => {
  const input = '<h2>Dê uma olhada em outras variedade de rapé</h2><p>Introdução.</p>' +
    '<div id="primeiro"><h3>Huni Kuin</h3><p>Sobre os <a href="https://medicinasagrada.com.br/product-category/rape/huni-kuin/">Huni Kuin</a>. Outro período.</p><p>Mais <em>detalhes</em>.</p></div>' +
    '<div id="segundo"><h3><a href="/product-category/rape/rape-apurina/">Apurinã</a></h3><p>Texto curto.</p></div>' +
    '<h3>Nota editorial</h3><p>Outra seção.</p><h2>História</h2><h3>Huni Kuin</h3><p>Prosa fora dos cards.</p>';
  const { items, html } = buildCategoryEditorial(cleanHtml(input));
  const doc = parseDocument(cleanHtml(html, undefined, { allowDetails: true }));
  const elements = (name, parent = doc) => findAll(el => el.name === name, parent.children);
  assert.deepEqual(items[0], { id: "categoria-de-uma-olhada-em-outras-variedade-de-rape", label: "Outras variedades de rapé" });
  const grids = findAll(el => el.attribs.class === "category-variety-grid", doc.children);
  assert.equal(grids.length, 1);
  const cards = elements("article", grids[0]);
  assert.equal(cards.length, 2);
  assert.deepEqual(cards.map(card => elements("span", card)[0].attribs.id), ["primeiro", "segundo"]);
  assert.deepEqual(cards.map(card => elements("img", card)[0].attribs.src), ["/assets/aprenda/povos/huni-kuin.webp", "/assets/aprenda/povos/apurina.webp"]);
  assert.equal(elements("a", cards[0]).every(link => link.attribs.href === "/product-category/rape/huni-kuin/"), true);
  assert.deepEqual(elements("p", cards[0]).map(textContent), ["Sobre os Huni Kuin.", "Outro período.", "Mais detalhes."]);
  assert.equal(elements("em", elements("details", cards[0])[0]).length, 1);
  assert.equal(elements("details", cards[1]).length, 0);
  assert.equal(elements("a", cards[1]).length, 1);
  assert.deepEqual(elements("h3").map(textContent), ["Huni Kuin", "Apurinã", "Nota editorial", "Huni Kuin"]);
});
