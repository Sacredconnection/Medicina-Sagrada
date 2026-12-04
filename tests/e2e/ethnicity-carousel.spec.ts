import { expect, test, type Locator } from "@playwright/test";

test("arrastar foto e nome mantém a posição ao soltar, e o clique abre o produto", async ({ page }) => {
  await page.setViewportSize({ width: 1786, height: 900 });
  await page.goto("/product/carrossel-huni-kuin-1/#mesma-etnia");
  const track = page.locator("#same-ethnicity-track");
  await expect(track).toHaveAttribute("data-scrollable", "true");
  const links = track.getByRole("link");
  await expect(links).toHaveCount(7);
  const card = links.nth(2);
  const scrollLeft = () => track.evaluate(el => el.scrollLeft);

  async function drag(target: Locator, dx: number) {
    await target.scrollIntoViewIfNeeded();
    const box = (await target.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y, { steps: 6 });
    const held = await scrollLeft();
    await page.mouse.up();
    await expect.poll(scrollLeft).toBe(held);
    return held;
  }

  const before = await scrollLeft();
  expect(await drag(card.locator("img"), -32)).toBe(before + 32);
  // Re-enabling mandatory snap here would take a short drag back to the start.
  expect(await track.evaluate(el => getComputedStyle(el).scrollSnapType)).toBe("none");
  expect(await drag(card.locator("span"), 16)).toBe(before + 16);
  await expect(page).toHaveURL(/carrossel-huni-kuin-1\/#mesma-etnia$/);

  await card.focus();
  await page.keyboard.press("ArrowRight");
  await expect(links.nth(3)).toBeFocused();
  const href = await card.getAttribute("href");
  await card.locator("img").click();
  await expect(page).toHaveURL(new URL(href!, page.url()).href);
  await expect(track).toHaveAttribute("data-scrollable", "true");
  await expect.poll(scrollLeft).toBe(0);
});
