import { expect, test } from "@playwright/test";

test.skip(process.env.NEXT_PUBLIC_PREVIEW_GTM_ID !== "GTM-LOCALQA", "Requer o contêiner simulado GTM-LOCALQA");

test("consentimento, navegação e alterações confirmadas da sacola", async ({ page }) => {
  let loads = 0;
  await page.route("https://www.googletagmanager.com/**", route => {
    loads++;
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  const events = () => page.evaluate(() => (window.dataLayer ?? []).filter((entry): entry is { event: string } =>
    typeof entry === "object" && entry !== null && "event" in entry).map(entry => entry.event));
  await page.goto("/product/colar-de-sementes/?utm_source=qa&utm_medium=referral");
  await page.getByRole("button", {name: "Recusar", exact:true}).click();
  expect(loads).toBe(0);
  expect(await events()).toEqual([]);
  await page.getByRole("button", {name: "Preferências de cookies"}).click();
  await page.getByRole("button", {name: "Aceitar", exact:true}).click();
  await expect.poll(events).toEqual(["gtm.js","page_view","view_item"]);
  await page.getByRole("button", {name:"Adicionar à sacola", exact:true}).first().click();
  await page.getByRole("dialog").getByRole("link", {name:"Ver minha sacola"}).click();
  await expect.poll(events).toEqual(["gtm.js","page_view","view_item","add_to_cart","page_view","view_cart"]);
  await page.getByRole("button", {name:/Aumentar quantidade/}).click();
  await page.getByRole("button", {name:/Diminuir quantidade/}).click();
  await expect.poll(events).toEqual(["gtm.js","page_view","view_item","add_to_cart","page_view","view_cart","add_to_cart","remove_from_cart"]);
  expect(loads).toBe(1);
  await page.route("**/api/cart/", async route => {
    if (route.request().method() === "POST") return route.fulfill({status:409, json:{error:"Estoque alterado."}});
    await route.continue();
  });
  await page.getByRole("button", {name:/Aumentar quantidade/}).click();
  await expect(page.getByRole("alert").filter({hasText:"Estoque alterado."})).toBeVisible();
  await expect.poll(events).toEqual(["gtm.js","page_view","view_item","add_to_cart","page_view","view_cart","add_to_cart","remove_from_cart"]);
  await page.getByRole("button", {name:"Preferências de cookies"}).click();
  await page.getByRole("button", {name:"Recusar", exact:true}).click();
  await expect.poll(events).toEqual([]);
  expect(loads).toBe(1);
});
