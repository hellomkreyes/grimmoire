// a missing page lands in the back room with the "page cannot be found" modal up
import { test, expect } from "@playwright/test";

test("a missing page opens the 404 modal, and explore closes it", async ({ page }) => {
  await page.goto("/404.html");
  await expect(page).toHaveURL(/\?lost$/);
  const modal = page.locator("#nf");
  await expect(modal).toBeVisible();
  await expect(page.locator("#nf-t")).toHaveText("This page cannot be found");
  await page.locator("#nf-ex").click();
  await expect(modal).toBeHidden();
  await expect(page.locator("#b404")).toBeFocused();
  await page.locator("#b404").click();
  await expect(modal).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
});
