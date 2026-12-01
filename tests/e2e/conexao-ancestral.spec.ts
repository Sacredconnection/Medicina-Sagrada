import { expect, test } from "@playwright/test";

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`Conexão Ancestral hidrata e exibe o conteúdo com ${reducedMotion}`, async ({ page }) => {
    const hydrationErrors: string[] = [];
    page.on("console", message => {
      if (message.type() === "error" && /hydrat/i.test(message.text())) hydrationErrors.push(message.text());
    });
    page.on("pageerror", error => {
      if (/hydrat/i.test(error.message)) hydrationErrors.push(error.message);
    });
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const copy = page.locator(".ancestral-copy");
    const photos = page.locator(".ancestral-photo");
    await expect(photos).toHaveCount(5);
    await expect(copy).toHaveCSS("opacity", reducedMotion === "reduce" ? "1" : "0");
    if (reducedMotion === "reduce") {
      await expect(photos.first()).toHaveCSS("transform", "none");
      await expect(photos.first()).toHaveCSS("opacity", "1");
    }
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toHaveCSS("opacity", "1");
    await page.locator(".ancestral-gallery").scrollIntoViewIfNeeded();
    for (const photo of await photos.all()) await expect(photo).toHaveCSS("opacity", "1");
    expect(hydrationErrors).toEqual([]);
  });
}
