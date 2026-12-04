import { mkdir, writeFile } from "node:fs/promises";
import { config } from "../lib/config.ts";
import { readProductEditorial } from "../lib/product-editorial.ts";

// This review file uses the public HTML that feeds the storefront.
const directory = "artifacts/editorial-produtos";
const rows = ["ID,Description"];
const ids = new Set();
let total;
let pages;
for (let page = 1; page === 1 || page <= pages; page++) {
  const url = new URL(`${config.wooStoreApiUrl}/products`);
  url.search = new URLSearchParams({
    per_page: "100", page: String(page), orderby: "id", order: "asc", _fields: "id,slug,description",
  }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`WooCommerce respondeu HTTP ${response.status} na página ${page}.`);
  if (!response.headers.has("X-WP-Total") || !response.headers.has("X-WP-TotalPages")) throw new Error("Paginação ausente no catálogo.");
  total ??= Number(response.headers.get("X-WP-Total"));
  pages ??= Number(response.headers.get("X-WP-TotalPages"));
  for (const { id, slug, description } of await response.json()) {
    if (!Number.isSafeInteger(id) || ids.has(id)) throw new Error(`ID inválido ou repetido na página ${page}.`);
    ids.add(id);
    const blocks = await readProductEditorial(description, slug, true);
    if (!blocks.some(block => block.tag !== "comment")) continue;
    const html = blocks.map(block => block.html).join("\n");
    rows.push(`${id},"${html.replaceAll('"', '""')}"`);
  }
}
if (ids.size !== total) throw new Error("O catálogo mudou durante a consulta. Gere a revisão novamente.");
await mkdir(directory, { recursive: true });
await writeFile(`${directory}/descricoes-revisao.csv`, "\ufeff" + rows.join("\r\n") + "\r\n", "utf8");
console.log(`${rows.length - 1} descrições em ${directory}/descricoes-revisao.csv. Catálogo consultado: ${ids.size} produtos.`);
