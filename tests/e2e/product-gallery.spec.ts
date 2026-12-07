import { expect, test } from "@playwright/test";

for (const width of [390, 768, 1920]) {
  test(`galeria usa resolução adequada e preserva miniaturas e zoom (${width})`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3017/product/colar-de-sementes/");
    const main = page.getByRole("button", { name: /^Imagem 1 de 2 de Colar de sementes\./ }).locator("img");
    await expect(main).toBeVisible();
    await expect.poll(() => main.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const firstSource = await main.evaluate(img => (img as HTMLImageElement).currentSrc);
    await expect(page.locator(".product-expanded-image")).toHaveCount(0);
    await main.click();
    const expanded = page.locator(".product-expanded-image");
    await expect.poll(() => expanded.evaluate(img => (img as HTMLImageElement).currentSrc)).toBe(firstSource);
    expect(new URL(firstSource).pathname).not.toContain("/_next/image");
    await expect(main).not.toHaveAttribute("srcset", /.+/);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Ver imagem 2 de Colar de sementes" }).click();
    await expect(page.getByRole("button", { name: "Ver imagem 2 de Colar de sementes" })).toHaveAttribute("aria-pressed", "true");
    const secondPhoto = page.locator(".product-main-image img");
    await expect.poll(() => secondPhoto.evaluate(img => (img as HTMLImageElement).currentSrc)).not.toBe(firstSource);
    await secondPhoto.evaluate(img => (img as HTMLImageElement).decode());
    const secondSource = await secondPhoto.evaluate(img => (img as HTMLImageElement).currentSrc);
    await page.getByRole("button", { name: "Imagem 2 de 2 de Colar de sementes. Use as setas para trocar ou pressione Enter para ampliar." }).click();
    const dialog = page.getByRole("dialog", { name: "Imagem ampliada de Colar de sementes" });
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.locator("img").evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await dialog.locator("img").evaluate(img => (img as HTMLImageElement).currentSrc)).toBe(secondSource);
    await page.evaluate(() => document.fonts.ready);
    await dialog.screenshot({ path: `test-results/gallery-zoom-${width}.png` });
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.locator(".product-expanded-image")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await context.close();
  });
}
