import assert from "node:assert/strict";
import test from "node:test";
import { getCategoryDescription } from "../lib/category-descriptions.ts";
import { ethnicityThemes } from "../lib/ethnicity-colors.ts";

test("uses the local Rapé introduction and preserves other catalog descriptions", () => {
  const fallback = "<p>Descrição original.</p>";
  const description = getCategoryDescription("/product-category/rape/", fallback);

  assert.match(description, /saberes ancestrais que atravessam gerações/);
  assert.match(description, /respeito, presença e consciência/);
  assert.doesNotMatch(description, /cura/i);
  assert.equal(
    getCategoryDescription("/product-category/sananga/", fallback),
    fallback,
  );
});

test("all ethnicity categories and their aliases have a local editorial introduction", () => {
  const fallback = "<p>Texto do catálogo.</p>";
  for (const { name, aliases } of ethnicityThemes) {
    const intro = getCategoryDescription(`/product-category/rape/${aliases[0]}/`, fallback);
    assert.match(intro, /^<p>.+<\/p>/u);
    assert.ok(intro.toLocaleLowerCase("pt-BR").includes(name.toLocaleLowerCase("pt-BR")));
    for (const slug of aliases) {
      assert.equal(getCategoryDescription(`/product-category/rape/${slug}`, fallback), intro);
    }
  }
  assert.equal(getCategoryDescription("/product-category/rape/rape-xamanico/", fallback), fallback);
});
