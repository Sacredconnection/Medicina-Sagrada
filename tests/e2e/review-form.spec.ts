import { expect, test } from "@playwright/test";

test("o CTA de avaliação acompanha a sessão da conta", async ({ page, context, baseURL }) => {
  const session = { name: "ms_customer_session", domain: new URL(baseURL!).hostname, path: "/account", httpOnly: true };
  await context.addCookies([{ ...session, value: "account-edit-test" }]);
  await page.goto("/product/colar-de-sementes/");
  const link = page.locator(".review-compose a");
  await expect(link).toHaveText("Avaliar produto");
  await expect(link).toHaveAttribute("href", "http://127.0.0.1:4010/product/colar-de-sementes/#reviews");
  await context.addCookies([{ ...session, value: "expired" }]);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(link).toHaveText("Faça login para avaliar");
});

for (const width of [1280, 390]) {
  test(`avaliação usa a página original e não coleta credenciais (${width})`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/product/colar-de-sementes/");
    const compose = page.locator(".review-compose");
    await expect(compose.getByRole("link", { name: "Faça login para avaliar" })).toHaveAttribute("href", "http://127.0.0.1:4010/product/colar-de-sementes/#reviews");
    await expect(compose.locator("input, textarea, form")).toHaveCount(0);
    const response = await request.post("/api/reviews/", { data: {} });
    expect(response.status()).toBe(401);
    expect((await response.json()).loginUrl).toBe("/account/");
  });
}
