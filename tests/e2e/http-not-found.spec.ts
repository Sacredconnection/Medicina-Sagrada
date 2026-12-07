import { expect, test } from "@playwright/test";

test("rotas ausentes devolvem HTTP 404 e a página de erro da loja", async ({ request }) => {
  for (const path of [
    "/produto/inexistente-xyz/",
    "/product/inexistente-xyz/",
    "/blog/page/9999/",
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).toContain("Esta página não foi encontrada.");
  }
});

test("produto e listagem do blog válidos continuam retornando 200", async ({ request }) => {
  for (const path of ["/product/colar-de-sementes/", "/blog/"]) {
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(200);
  }
});
