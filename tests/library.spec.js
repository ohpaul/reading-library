import { test, expect } from "@playwright/test";

test("browse an organized collection without search or topic controls", async ({
  page,
}) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Library", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".entry-card")).toHaveCount(3);
  await expect(
    page.getByRole("link", { name: "GitHub", exact: true }),
  ).toHaveCount(0, { timeout: 100 });
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(
    page.locator(".filters, .tools, .book, .intro, .about"),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Enterprise sales", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText("A PERSONAL COMMONPLACE BOOK")).toHaveCount(0);
  await expect(page.getByText("A NOTE FROM THE SHELF")).toHaveCount(0);
  const fonts = await page
    .locator("body, h1, h2, a, time, p")
    .evaluateAll((elements) => [
      ...new Set(
        elements.map((element) => getComputedStyle(element).fontFamily),
      ),
    ]);
  expect(fonts).toHaveLength(1);
  expect(fonts[0]).toContain("Georgia");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("open Scott Wu, read every section, see original images and save reading status", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await page
    .getByRole("link", { name: /How to sell to the biggest companies/ })
    .click();
  await expect(page.locator("article h1")).toContainText("How to sell");
  await expect(page.locator(".reading-section")).toHaveCount(8);
  await expect(
    page.getByRole("link", { name: "Original post on X" }),
  ).toHaveAttribute(
    "href",
    "https://x.com/Founder_Mode_/status/2129711325924442266/photo/1",
  );
  await page.getByText("Original image panels", { exact: true }).click();
  const images = page.locator(".source-images img");
  await expect(images).toHaveCount(2);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0))
      .toBe(true);
  }
  await page.getByRole("button", { name: "Mark as read", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Read", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Back to library" }).click();
  await expect(
    page.locator(".entry-card").filter({ hasText: "Scott Wu" }),
  ).toContainText("Read");
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("David article has complete notes and working direct URL", async ({
  page,
}) => {
  await page.goto("read/building-consumer-apps.html");
  await expect(page.locator("article h1")).toContainText("consumer apps");
  await expect(page.locator(".reading-section")).toHaveCount(9);
  await expect(
    page.getByRole("link", { name: "Original article on X" }),
  ).toHaveAttribute("href", "https://x.com/i/article/2101604783157108736");
  await expect(page.locator("article")).toContainText("Shipper");
  await expect(page.locator("article")).toContainText("438,122");
  await expect(page.locator("article")).toContainText(
    "not independently verified",
  );
});

test("static reading works with JavaScript disabled", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(page.locator(".entry-card")).toHaveCount(3);
  await page
    .getByRole("link", { name: /How to sell to the biggest companies/ })
    .click();
  await expect(page.locator(".reading-section")).toHaveCount(8);
  await context.close();
});

test("restricted local storage does not prevent browsing", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage blocked");
      },
    }),
  );
  await page.goto("./");
  await expect(page.locator(".entry-card:visible")).toHaveCount(3);
  await page
    .getByRole("link", { name: /How to sell to the biggest companies/ })
    .click();
  await expect(page.locator(".reading-section")).toHaveCount(8);
});

test("an older cached stylesheet cannot restore blue links or collapse metadata", async ({
  page,
}) => {
  await page.route("**/assets/style.css", (route) =>
    route.fulfill({
      contentType: "text/css",
      body: "a,a:visited{color:blue} .entry-meta{display:block}",
    }),
  );
  await page.goto("./");
  await expect(page.locator('link[rel="stylesheet"]')).toHaveAttribute(
    "href",
    /assets\/style\.[a-f0-9]{12}\.css/,
  );
  const appearance = await page
    .locator(".entry-card h2 a")
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        color: style.color,
        weight: style.fontWeight,
        decoration: style.textDecorationLine,
      };
    });
  expect(appearance).toEqual({
    color: "rgb(32, 32, 32)",
    weight: "400",
    decoration: "none",
  });
  const author = await page.locator(".entry-meta > span").first().boundingBox();
  const date = await page.locator(".entry-meta time").first().boundingBox();
  expect(date.x - author.x - author.width).toBeGreaterThanOrEqual(16);
  await expect(page.locator(".entry-meta").first()).toHaveText(
    /Scott Wu\s+Dec 6, 2026/,
    { useInnerText: true },
  );
});


test("Paul Graham essay keeps its source and month-only date", async ({ page }) => {
  await page.goto("./");
  const entry = page.locator(".entry-card").filter({ hasText: "Paul Graham" });
  await expect(entry.locator("time")).toHaveText("Jul 2009");
  await entry.getByRole("link", { name: "Maker’s Schedule, Manager’s Schedule" }).click();
  await expect(page.locator(".reading-section")).toHaveCount(4);
  await expect(page.getByRole("link", { name: "Read the original essay" })).toHaveAttribute("href", "https://www.paulgraham.com/makersschedule.html");
  await expect(page.locator(".reader-meta")).toHaveText("Paul Graham · Jul 2009");
  await expect(page.locator("article")).toContainText("Paraphrased notes");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
