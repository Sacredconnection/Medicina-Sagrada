import { expect, test } from "@playwright/test";

test("consulta de preço identifica o produto e acompanha a variação selecionada", async ({ page }) => {
  const consult = page.getByRole("link", { name: "Consultar preço pelo WhatsApp" });
  const add = page.getByRole("button", { name: "Adicionar à sacola", exact: true });
  const unavailable = page.getByRole("button", { name: "Produto indisponível", exact: true });
  await page.goto("/product/colar-sob-consulta/");
  await expect(consult).toBeVisible();
  const simpleUrl = new URL((await consult.getAttribute("href"))!);
  expect(simpleUrl.origin + simpleUrl.pathname).toBe("https://wa.me/5522992289365");
  expect(simpleUrl.searchParams.get("text")).toContain("Colar & sementes");
  await expect(unavailable).toBeDisabled();

  await page.goto("/product/pulseira-colorida/");
  await expect(consult).toHaveCount(0);
  await page.getByRole("radio", { name: /Açaí & areia/ }).check();
  await expect(consult).toBeVisible();
  const variantUrl = new URL((await consult.getAttribute("href"))!);
  expect(variantUrl.searchParams.get("text")).toContain("Pulseira colorida (Cor: Açaí & areia)");
  await expect(unavailable).toBeDisabled();
  await page.getByRole("radio", { name: /Verde/ }).check();
  await expect(consult).toHaveCount(0);
  await expect(add).toBeEnabled();
  await expect(page.locator(".purchase-total")).toContainText("25,00");
});

for (const width of [1280, 390, 320]) {
  test(`preço, variação e compra preservados após reduzir JavaScript (${width})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/product/pulseira-artesanal/");
    await expect(page.locator(".purchase-price .product-price")).toContainText("39,00");
    const choose = page.getByRole("button", { name: "Escolher opção" });
    await expect(choose).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(choose).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".purchase-bar")).toBeVisible();
    await page.locator(".purchase-anchor").evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(page.locator(".purchase-inline button")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".purchase-bar")).toHaveCount(0);
    await choose.click();
    await expect(page.getByRole("radio", { name: /P R\$ 39,00/ })).toBeFocused();
    await page.getByRole("radio", { name: /P R\$ 39,00/ }).check();
    await expect(page.locator(".purchase-price .product-price")).toContainText("39,00");
    const quantity = page.getByLabel("Quantidade", { exact: true });
    await quantity.fill("");
    await expect(quantity).toHaveValue("");
    await expect(quantity).toHaveAccessibleDescription(/quantidade inteira de 1 a 3/);
    await quantity.press("2");
    await expect(page.locator(".purchase-total")).toContainText("78,00");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".product-summary").screenshot({ path: `test-results/frontend-purchase-${width}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByText(/Até \d+ unidades? por compra/)).toHaveCount(0);
    const navigation = page.getByRole("navigation", { name: "Informações do produto" });
    await expect(navigation.getByRole("link")).toHaveText(["Descrição", "Avaliações", "Relacionados"]);
    for (const [name, id] of [["Descrição", "descricao"], ["Avaliações", "avaliacoes"], ["Relacionados", "relacionados"]]) {
      await navigation.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
    const sectionOrder = await page.locator("#descricao, #avaliacoes, #relacionados").evaluateAll(sections => sections.map(section => section.id));
    expect(sectionOrder).toEqual(["descricao", "avaliacoes", "relacionados"]);
    await navigation.scrollIntoViewIfNeeded();
    await navigation.screenshot({ path: `test-results/product-tabs-${width}.png` });
    await page.getByRole("button", { name: "Adicionar à sacola", exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText("Pulseira artesanal");
    await expect(page.getByRole("dialog")).toContainText("Quantidade: 2");
    await expect(page.getByRole("dialog")).toContainText("78,00");
  });
}

test("quantidade inválida bloqueia compra e frete até a correção no produto simples", async ({ page }) => {
  await page.goto("/product/colar-de-sementes/");
  await page.locator("details.product-delivery > summary").click();
  const quantity = page.getByRole("spinbutton", { name: "Quantidade" });
  const add = page.getByRole("button", { name: "Adicionar à sacola", exact: true });
  const calculate = page.getByRole("button", { name: "Calcular", exact: true });
  for (const value of ["", "0", "4", "1.5"]) {
    await quantity.fill(value);
    await expect(quantity).toHaveValue(value);
    await expect(quantity).toHaveAttribute("aria-invalid", "true");
    await expect(quantity).toHaveAccessibleDescription(/quantidade inteira de 1 a 3/);
    await expect(page.locator(".purchase-total strong")).toHaveText("—");
    await expect(add).toBeDisabled();
    await expect(calculate).toBeDisabled();
  }
  await quantity.fill("3");
  await expect(quantity).toHaveAccessibleDescription("");
  await expect(add).toBeEnabled();
  await expect(calculate).toBeEnabled();
});
