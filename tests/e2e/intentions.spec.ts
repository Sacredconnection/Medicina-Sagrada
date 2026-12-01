import { expect, test } from "@playwright/test";

test("intenção inclui principais e secundárias, preserva paginação e aparece no produto", async ({ page }) => {
  await page.goto("/busca/");
  await page.getByLabel("Buscar por intenção").selectOption("foco-e-clareza");
  await expect(page).toHaveURL(/intencao=foco-e-clareza/);
  await expect(page.locator(".catalog-toolbar")).toContainText("13 produtos encontrados");
  await expect(page.locator(".product-card")).toHaveCount(12);
  await page.goBack();
  await expect(page.getByRole("combobox", { name: /Buscar por intenção/ })).toHaveValue("");
  await page.goForward();
  await expect(page.getByRole("combobox", { name: /Buscar por intenção/ })).toHaveValue("foco-e-clareza");
  await page.getByRole("link", { name: "Próxima página" }).click();
  await expect(page).toHaveURL(/intencao=foco-e-clareza/);
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("link", { name: "Página anterior" }).click();
  await page.locator('.product-card a[href="/product/colar-de-sementes/"]').click();
  await expect(page.locator(".product-intention-panel")).toContainText("Foco e clareza");
  await expect(page.locator(".product-intention-panel")).toContainText("Coração e conexão");
  await page.locator(".product-intention-panel").getByRole("link", { name: "Coração e conexão" }).click();
  await expect(page).toHaveURL(/\/intencoes\/coracao-e-conexao\//, { timeout: 15_000 });
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-card-intentions")).toContainText("Coração e conexão");
  const sidebar = page.getByRole("navigation", { name: "Escolher intenção", exact: true });
  await expect(sidebar.getByRole("link", { name: "Coração e conexão", exact: true })).toHaveAttribute("aria-current", "page");
  await sidebar.getByRole("link", { name: "Foco e clareza", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Foco e clareza");
  await expect(page.locator(".product-card")).toHaveCount(13);
  await expect(sidebar.getByRole("link", { name: "Foco e clareza", exact: true })).toHaveAttribute("aria-current", "page");
  await page.screenshot({ path: "test-results/intention-sidebar-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(sidebar).toBeHidden();
  await page.locator(".intention-sidebar-mobile summary").click();
  await expect(sidebar.getByRole("link")).toHaveCount(9);
  await page.screenshot({ path: "test-results/intention-sidebar-mobile-open.png" });
  await sidebar.getByRole("link", { name: "Coração e conexão", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Coração e conexão");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".intention-sidebar-mobile")).not.toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/intention-mobile.png", fullPage: true });
});

test("índice reúne oito intenções e conecta Força e coragem à jornada compartilhada", async ({ page }) => {
  await page.goto("/intencoes/");
  await expect(page.locator(".intention-card")).toHaveCount(8);
  await page.locator('.intention-card[href="/intencoes/forca-e-coragem/"]').click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Força e coragem");
  await page.goto("/intencoes/");
  await expect(page.locator(".intentions-list .intention-card")).toHaveCount(8);
  await expect(page.locator("#descubra-seu-rape")).toHaveCount(0);
  await page.getByRole("link", { name: "Responder ao questionário", exact: true }).click();
  await expect(page).toHaveURL(/\/questionario\/$/);
  const matcher = page.locator("#descubra-seu-rape");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("O que você busca despertar hoje?");
  await expect(matcher.locator(".matcher-intro")).toHaveCount(0);
  await expect(matcher.locator("button.matcher-intention-card")).toHaveCount(8);
  await matcher.getByRole("button", { name: /Força e\s+coragem/i }).click();
  await matcher.getByRole("button", { name: /Iniciante/ }).click();
  await expect(matcher.getByRole("link", { name: "Conheça esta intenção e seus produtos" })).toHaveAttribute("href", "/intencoes/forca-e-coragem/");
  await page.goto("/busca/");
  await page.getByLabel("Buscar por intenção").selectOption("forca-e-coragem");
  await expect(page).toHaveURL(/intencao=forca-e-coragem/);
});

test("convites levam ao questionário e separam escolhas guiadas das intenções de catálogo", async ({ page }) => {
  for (const [route, width] of [["/", 1440], ["/intencoes/", 390], ["/product/colar-de-sementes/", 390], ["/aprenda/primeiro-rape/", 390]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await page.getByRole("link", { name: "Responder ao questionário", exact: true }).click();
    await expect(page).toHaveURL(/\/questionario\/$/);
    const matcher = page.locator("#descubra-seu-rape");
    await expect(matcher.getByRole("heading", { level: 1 })).toHaveText("O que você busca despertar hoje?");
    await matcher.getByRole("button", { name: /Aterramento e\s+presença/i }).click();
    await expect(matcher.getByRole("heading", { level: 1 })).toHaveText("Qual a sua relação com a medicina?");
    const beginner = route === "/";
    await matcher.getByRole("button", { name: beginner ? /Iniciante/ : /Já pratico/ }).click();
    await expect(matcher.getByRole("heading", { level: 1 })).toHaveText(beginner ? "Ritual de Aterramento e presença" : "Ritual de Aterramento e Firmeza");
    await expect(matcher.getByText("Medicina principal", { exact: true })).toBeVisible();
    await expect(matcher.getByText("Aplicador sugerido", { exact: true })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `output/playwright/questionnaire-flow-${width}.png`, fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
