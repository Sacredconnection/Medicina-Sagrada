import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test.describe("rotação automática", () => {
  test.use({ reducedMotion: "no-preference" });

  test("preserva o foco no link quando o ponteiro sai do banner", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const second = page.getByRole("button", { name: "Mostrar banner 2 de 2" });
    await second.click();
    await expect(second).toHaveAttribute("aria-pressed", "true");
    const link = page.locator(".home-hero-slide.is-active a");
    await link.hover();
    await link.focus();
    await page.mouse.move(0, 0);
    await page.clock.fastForward(8000);
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await expect(link).toBeFocused();

    await page.getByRole("button", { name: "Buscar produtos" }).focus();
    await page.clock.fastForward(8000);
    await expect(second).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("banner no celular", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("separa deslize, rolagem e toque no link", async ({ page }) => {
    await page.goto("/");
    const first = page.getByRole("button", { name: "Mostrar banner 1 de 2" });
    const second = page.getByRole("button", { name: "Mostrar banner 2 de 2" });
    const link = page.locator(".home-hero-slide.is-active a");
    const session = await page.context().newCDPSession(page);

    async function swipeFromLink(dx: number, dy: number) {
      await link.scrollIntoViewIfNeeded();
      const bounds = (await link.boundingBox())!;
      const x = bounds.x + bounds.width / 2;
      const y = bounds.y + bounds.height / 2;
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (const fraction of [0.25, 0.5, 0.75, 1]) {
        await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * fraction, y: y + dy * fraction }] });
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }

    await second.tap();
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await swipeFromLink(80, 0);
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await swipeFromLink(-80, 0);
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/\/$/);

    await link.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await swipeFromLink(0, -100);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBefore);
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await link.tap();
    await expect(page).toHaveURL(/\/product-category\/acessorios\/$/);
  });
});

test("arrastar com mouse troca o banner e Enter abre o link ativo", async ({ page }) => {
  await page.goto("/");
  const second = page.getByRole("button", { name: "Mostrar banner 2 de 2" });
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  const link = page.locator(".home-hero-slide.is-active a");
  await link.hover();
  const bounds = (await link.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 + 90, bounds.y + bounds.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Mostrar banner 1 de 2" })).toHaveAttribute("aria-pressed", "true");
  await link.press("Enter");
  await expect(page).toHaveURL(/\/product-category\/rape\/$/);
});
