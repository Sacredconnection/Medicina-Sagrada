import { expect, test } from "@playwright/test";

test("catálogo filtra, ordena e preserva a consulta na paginação", async ({ page }) => {
  await page.goto("/busca/?q=Artesanato&ordem=menor_preco");
  await expect(page.getByRole("button", { name: "Filtros +" })).not.toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(12);
  await expect(page.getByRole("link", { name: "Próxima página" })).toHaveCount(0);
  await expect(page.locator(".product-card h2").first()).toHaveText("Artesanato 1");
  const sort = page.getByRole("combobox", { name: /Ordenar por/ });
  await sort.focus();
  await sort.selectOption("maior_preco");
  await expect(page.locator(".product-card h2").first()).toHaveText("Artesanato 12");
  await expect(sort).toBeFocused();
  await page.goBack();
  await expect(sort).toHaveValue("menor_preco");
  await page.goForward();
  await expect(sort).toHaveValue("maior_preco");
  await page.getByLabel("Mínimo", { exact: true }).fill("30");
  await page.getByLabel("Máximo", { exact: true }).fill("60");
  await page.getByLabel("Em oferta", { exact: true }).check();
  await expect.poll(() => {
    const params = new URL(page.url()).searchParams;
    return [params.get("min"), params.get("max"), params.get("oferta")];
  }).toEqual(["30", "60", "1"]);
  await expect(page.locator(".product-card")).toHaveCount(2);
  await expect(page.locator(".product-card h2").first()).toHaveText("Artesanato 5");
  await page.goto("/busca/?estoque=1&ordem=menor_preco");
  await page.getByRole("link", { name: "Próxima página" }).click();
  await expect(page).toHaveURL(/estoque=1/);
  await expect(page).toHaveURL(/pagina=2/);
  await expect(page.locator(".product-card")).toHaveCount(1);
});

test("checkboxes acumulam categorias, estoque e oferta sem botão aplicar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/busca/?ordem=menor_preco");
  await page.getByRole("button", { name: "Filtros +" }).click();
  await page.getByRole("checkbox", { name: "Colares (12)", exact: true }).check();
  await expect(page).toHaveURL(/categoria=11/);
  await expect(page.getByRole("button", { name: "Filtros −" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Artesanato (14)", exact: true }).check();
  await expect.poll(() => new URL(page.url()).searchParams.getAll("categoria").sort()).toEqual(["10", "11"]);
  const stock = page.getByRole("checkbox", { name: "Somente em estoque" });
  await stock.focus();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(/estoque=1/);
  await expect(stock).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("checkbox", { name: "Em oferta", exact: true })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(/oferta=1/);
  await expect(page.locator(".product-card")).toHaveCount(5);
  await expect(page.locator(".catalog-toolbar").getByRole("status")).toContainText("5 produtos encontrados");
  await expect(page.getByRole("checkbox", { name: "Colares (12)", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Artesanato (14)", exact: true })).toBeChecked();
  await page.screenshot({ path: "test-results/incremental-filters-mobile.png" });
  await page.getByRole("checkbox", { name: "Artesanato (14)", exact: true }).uncheck();
  await expect.poll(() => new URL(page.url()).searchParams.getAll("categoria")).toEqual(["11"]);
  await expect(page.getByRole("checkbox", { name: "Em oferta", exact: true })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole("checkbox", { name: "Artesanato (14)", exact: true })).toBeChecked();
});

test("subcategorias refinam a categoria atual e não escapam dela", async ({ page }) => {
  await page.goto("/product-category/artesanato/?categoria=999");
  await page.getByRole("checkbox", { name: "Colares (12)", exact: true }).check();
  await expect(page).toHaveURL(/categoria=11/);
  await expect(page.locator(".catalog-toolbar")).toContainText("13 produtos encontrados");
  await page.getByRole("link", { name: "Próxima página" }).click();
  await expect(page).toHaveURL(/page\/2\/\?categoria=11/);
  await page.getByRole("checkbox", { name: "Somente em estoque" }).check();
  await expect(page).not.toHaveURL(/page\/2/);
  await expect(page.getByRole("checkbox", { name: "Colares (12)", exact: true })).toBeChecked();
});

test("falha ao carregar mais avaliações oferece nova tentativa sem duplicar", async ({ page }) => {
  await page.goto("/product/colar-de-sementes/");
  await page.route("**/api/reviews/**", route => route.fulfill({ status: 503, json: { error: "indisponível" } }));
  await page.getByRole("button", { name: "Carregar mais avaliações" }).click();
  await expect(page.locator("#avaliacoes [role=alert]")).toContainText("Tente novamente");
  await expect(page.locator(".review")).toHaveCount(5);
  await page.unroute("**/api/reviews/**");
  await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
  await expect(page.locator(".review")).toHaveCount(7);
});

test("API de avaliações valida parâmetros e exige autenticação para envio", async ({ request }) => {
  expect((await request.get("/api/reviews/?product=-1")).status()).toBe(400);
  expect((await request.post("/api/reviews/", { data: { productId: 100, rating: 5 } })).status()).toBe(401);
  expect((await request.post("/api/reviews/", {
    headers: { Origin: "http://127.0.0.1:3017" },
    data: { productId: 100, rating: 5, comment: "Avaliação simulada sem credenciais." },
  })).status()).toBe(401);
  const response = await request.get("/api/reviews/?product=100");
  expect(response.status()).toBe(200);
  expect(response.headers()["set-cookie"]).toBeUndefined();
  const result = await response.json();
  expect(Object.keys(result.data[0]).sort()).toEqual(["date", "id", "rating", "review", "reviewer", "verified"]);
});

test("categoria usa URL canônica, filtros no celular e estado vazio recuperável", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/product-category/artesanato/colares/");
  await expect(page.getByRole("button", { name: "Aplicar filtros" })).not.toBeVisible();
  await page.getByRole("button", { name: "Filtros +" }).click();
  const minimum = page.getByLabel("Mínimo", { exact: true });
  await minimum.fill("5");
  // A pause longer than the former auto-submit delay must allow continued typing.
  await page.waitForTimeout(1000);
  await expect(minimum).toBeFocused();
  await page.keyboard.type("0");
  await expect(minimum).toHaveValue("50");
  expect(new URL(page.url()).searchParams.has("min")).toBe(false);
  await page.getByRole("button", { name: "Aplicar preço" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("min")).toBe("50");
  await minimum.fill("999");
  await minimum.press("Enter");
  await expect.poll(() => new URL(page.url()).searchParams.get("min")).toBe("999");
  await expect(page.getByRole("heading", { name: "Nenhum produto encontrado" })).toBeVisible();
  await page.getByRole("link", { name: "Recomeçar a busca" }).click();
  await expect(page.locator(".product-card")).toHaveCount(12);
  await page.screenshot({ path: "test-results/catalog-mobile.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("produto mostra galeria, avaliações da API e acesso seguro para avaliar", async ({ page }) => {
  await page.goto("/product/colar-de-sementes/");
  await expect(page.locator(".breadcrumbs").getByRole("link", { name: "Colares" })).toHaveAttribute("href", "/product-category/artesanato/colares/");
  await page.getByRole("button", { name: "Ver imagem 2 de Colar de sementes" }).click();
  await expect(page.getByRole("button", { name: "Ver imagem 2 de Colar de sementes" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".review")).toHaveCount(5);
  await expect(page.locator(".review-stars").first()).toHaveAttribute("aria-label", "1 de 5 estrelas");
  await expect(page.locator(".review").first()).not.toContainText("Compra verificada");
  await expect(page.locator(".review").first()).not.toContainText("alert(");
  await page.getByRole("button", { name: "Carregar mais avaliações" }).click();
  await expect(page.locator(".review")).toHaveCount(7);
  await expect(page.getByRole("heading", { name: "Compartilhe sua experiência" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Acessar a loja para avaliar" })).toHaveAttribute("href", "http://127.0.0.1:4010/product/colar-de-sementes/#reviews");
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});

test("variação muda preço e quantidade pode ser editada no side cart", async ({ page }) => {
  await page.goto("/product/pulseira-artesanal/");
  await expect(page.getByText("Selecione uma opção para ver o preço exato.")).toBeVisible();
  await page.getByRole("radio", { name: /P R\$ 39,00/ }).check();
  await expect(page.locator(".purchase-price")).toContainText("39,00");
  await page.getByRole("button", { name: "Adicionar à sacola" }).click();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Aumentar quantidade de Pulseira artesanal" }).click();
  await expect(drawer).toContainText("Quantidade: 2");
  await expect(drawer).toContainText("78,00");
});
