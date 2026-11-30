import { expect, test } from "@playwright/test";

test.skip(process.env.HOME_KITS_FIXTURE !== "1", "Requires the home kits fixture.");

test("a home alterna os kits ao recarregar e ao voltar da categoria", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator(".kits-grid .kit-card-item");
  async function selection() {
    const links = await cards.evaluateAll(items => items.map(item => item.getAttribute("href")));
    return links;
  }
  await expect(cards).toHaveCount(3);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("medicina-sagrada:home-kits"))).not.toBeNull();
  const first = await selection();
  await page.reload();
  await expect.poll(async () => (await selection()).filter(link => !first.includes(link)).length).toBe(3);
  const second = await selection();
  await page.getByRole("link", { name: "Explorar todos os kits" }).click();
  await expect(page).toHaveURL(/\/product-category\/kits\//);
  await page.goBack();
  await expect.poll(async () => {
    const third = await selection();
    return third.length === 3 && third.every(link => !second.includes(link)) && new Set([...first, ...second, ...third]).size === 7;
  }).toBe(true);
});
