import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const axe = async (page, where) => {
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const found = violations.map((v) => `${where}: ${v.id} ${v.nodes.map((n) => n.target + " " + n.failureSummary).join(" | ")}`);
  expect.soft(found).toEqual([]);
};
const fits = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

// opens the page and collects anything that goes wrong, including any request to another host
async function open(page, { reduced = true } = {}) {
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  page.on("request", (r) => !/^(http:\/\/localhost|data:|blob:)/.test(r.url()) && problems.push(`outside: ${r.url()}`));
  await page.goto("/");
  return problems;
}

test("the circle waits to be lit, then opens onto the room", async ({ page }) => {
  const problems = await open(page, { reduced: false });
  await expect(page.locator("#g0")).toBeVisible();
  await axe(page, "circle");
  await page.locator("#g0").click();
  await page.locator("#skip").click();
  await expect(page.locator("#mb")).toBeVisible();
  await page.locator("#pb").click();
  await axe(page, "room");
  await fits(page);
  expect(problems).toEqual([]);
});

test("every chapter opens, fits and passes axe", async ({ page }) => {
  test.setTimeout(240_000);
  const problems = await open(page);
  await page.locator("#mb").click();
  await axe(page, "contents");
  const names = await page.locator("#m1 button").allTextContents();
  expect(names).toHaveLength(10);
  for (const name of names) {
    if (!(await page.locator("#menu").isVisible())) await page.locator("#mb").click();
    await page.locator("#m1 button").filter({ hasText: name }).first().click();
    await expect(page.locator(".scr.on")).toHaveCount(1);
    await expect(page.locator(".scr.on h2").first()).toBeFocused();
    await axe(page, name);
    await fits(page);
    await page.keyboard.press("Escape");
    await expect(page.locator("#stage")).toBeHidden();
  }
  expect(problems).toEqual([]);
});

test("every label stays inside its own hexagon", async ({ page }) => {
  await open(page);
  await page.locator("#mb").waitFor();
  // measured flat, before the room tilts them: each line of text against the slanted sides of the glass
  const out = await page.evaluate(() =>
    [...document.querySelectorAll(".w:not(#sky)")].flatMap((w) => {
      w.style.transform = "none";
      const o = w.getBoundingClientRect();
      const r = document.createRange();
      return [...w.querySelectorAll("b, .st")].flatMap((e) => {
        r.selectNodeContents(e);
        return [...r.getClientRects()]
          .filter((q) => {
            const half = Math.max(o.left + 150 - q.left, q.right - o.left - 150) / 300,
              low = Math.max(0, (q.bottom - o.top) / o.height - 0.728);
            return half > 0.455 - low * 2 || q.top < o.top + 0.3 * o.height;
          })
          .map(() => e.textContent);
      });
    }),
  );
  expect(out).toEqual([]);
});

test("every chapter can be quit with q or its button", async ({ page, isMobile }) => {
  await open(page);
  await page.locator("#mb").click();
  await page.locator("#m1 button").filter({ hasText: "Meet the Clairs" }).click();
  // touch screens have no q key, so they get "Back to the room" instead
  await page.locator(isMobile ? "#back" : ".scr.on .quit").click();
  await expect(page.locator("#stage")).toBeHidden();
  await page.locator("#mb").click();
  await page.locator("#m1 button").filter({ hasText: "Getting Started" }).click();
  await expect(page.locator(".scr.on h2")).toBeFocused();
  await page.keyboard.press("q");
  await expect(page.locator("#stage")).toBeHidden();
});

test("open sites are real links and closed ones are not", async ({ page }) => {
  await open(page);
  await page.locator("#mb").click();
  const links = await page.locator("#m2 a").evaluateAll((a) => a.map((x) => x.href));
  expect(links).toHaveLength(14);
  for (const link of links) expect(link).toMatch(/^https:\/\/((grim\.)?chibimuere\.com|claude\.ai)\//);
  await expect(page.locator("#m2 .no")).toHaveCount(0);
});

test("the salt sound pad opens from its own folder, plays and passes axe", async ({ page }) => {
  const problems = await open(page);
  await page.goto("/salt-beat/");
  await page.locator(".pad").first().click();
  await page.locator("#ready button").first().click();
  await expect(page.locator("#loop")).toHaveAttribute("aria-pressed", "true");
  await axe(page, "salt pad");
  await fits(page);
  expect(problems).toEqual([]);
});

test("aura farming opens from its own folder, locks chapters until answered and passes axe", async ({ page }) => {
  const problems = await open(page);
  await page.goto("/aura-farming/");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText("Aura Farming 101");
  await axe(page, "aura cover");
  await page.locator("#enter").click();
  await page.locator('nav [data-v="aura"]').click();
  await expect(page.locator('nav [data-v="chakras"]')).toHaveAttribute("aria-disabled", "true");
  await axe(page, "aura chapter");
  const next = page.locator("#on");
  while (await next.isVisible()) await next.click();
  await page.locator('[data-a="0"]').click();
  await expect(page.locator('nav [data-v="chakras"]')).not.toHaveAttribute("aria-disabled", "true");
  await fits(page);
  expect(problems).toEqual([]);
});

test("sacred geometry opens from its own folder, explains its music and passes axe", async ({ page }) => {
  const problems = await open(page);
  await page.goto("/sacred-geometry/");
  await axe(page, "geometry opening");
  await page.locator("#quiet").click();
  await expect(page.locator("#name")).toBeVisible();
  await expect(page.locator("#welcome")).toBeHidden();
  await axe(page, "geometry shape");
  await page.locator("#sound").click();
  await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#about").click();
  await expect(page.locator("#notes")).toBeVisible();
  await axe(page, "geometry notes");
  await page.locator("#healing summary").click();
  await expect(page.locator("#healing-tones button")).toHaveCount(3);
  await axe(page, "geometry healing tones");
  await page.keyboard.press("Escape");
  await expect(page.locator("#about")).toBeFocused();
  await fits(page);
  expect(problems).toEqual([]);
});

test("sacred geometry grows through its whole family tree", async ({ page }) => {
  test.slow(); // eleven shapes, each painted in software on the test machine
  const problems = await open(page);
  await page.goto("/sacred-geometry/");
  await page.locator("#quiet").click();
  await expect(page.locator("#name")).toHaveText("Rose of Venus");
  await page.locator("#grow").click();
  await expect(page.locator("#name")).toHaveText("The Circle");
  for (const name of ["Vesica Piscis", "Triquetra", "Seed of Life", "Egg of Life", "Flower of Life", "Fruit of Life", "Metatron’s Cube", "Five Solids", "Merkaba", "The Circle"]) {
    await page.locator("#grow").click();
    await expect(page.locator("#name")).toHaveText(name);
  }
  await axe(page, "geometry family tree");
  await fits(page);
  expect(problems).toEqual([]);
});

test("without JavaScript the chapters are one long page", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".nojs")).toBeVisible();
  await expect(page.locator(".scr h2").first()).toBeVisible();
  await expect(page.locator("#s12 .tv")).toBeVisible();
  await context.close();
});
