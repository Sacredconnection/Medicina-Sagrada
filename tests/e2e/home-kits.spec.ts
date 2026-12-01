import { expect, test, type APIRequestContext } from "@playwright/test";

test.skip(process.env.HOME_KITS_FIXTURE !== "1", "Requires the home kits fixture.");

// Both catalogs use the same local WooCommerce URL and Next fetch cache.
async function invalidateCatalog({ request }: { request: APIRequestContext }) {
  const response = await request.post("/api/revalidate/", {
    headers: { Authorization: "Bearer test-only-revalidation-secret-not-for-production" },
    data: { path: "/" },
  });
  expect(response.ok()).toBe(true);
}
test.beforeAll(invalidateCatalog);
test.afterAll(invalidateCatalog);

test("a home alterna os kits ao recarregar e ao voltar da categoria", async ({ page, request }) => {
  const response = await request.get("http://127.0.0.1:4010/wp-json/wc/store/v1/products?category=12");
  expect(response.ok()).toBe(true);
  const kits: { id: number; permalink: string }[] = await response.json();
  expect(kits).toHaveLength(7);
  const paths = new Map(kits.map(kit => [String(kit.id), new URL(kit.permalink).pathname]));
  const cards = page.locator(".kits-grid .kit-card-item");
  async function selectionAfterVisit(distinctKits: number) {
    const readHistory = () => page.evaluate((): string[] => JSON.parse(
      localStorage.getItem("medicina-sagrada:home-kits") ?? "[]",
    ));
    await expect.poll(readHistory).toHaveLength(distinctKits);
    const selection = (await readHistory()).slice(-3);
    const expectedLinks = selection.map(id => paths.get(id));
    await expect.poll(() => cards.evaluateAll(items => items.map(item => item.getAttribute("href")))).toEqual(expectedLinks);
    return selection;
  }

  await page.goto("/");
  const first = await selectionAfterVisit(3);
  await page.reload();
  const second = await selectionAfterVisit(6);
  expect(second.every(id => !first.includes(id))).toBe(true);
  await page.getByRole("link", { name: "Explorar todos os kits" }).click();
  await expect(page).toHaveURL(/\/product-category\/kits\//);
  await page.goBack();
  const third = await selectionAfterVisit(7);
  expect(third.every(id => !second.includes(id))).toBe(true);
  expect(new Set([...first, ...second, ...third]).size).toBe(7);
});
