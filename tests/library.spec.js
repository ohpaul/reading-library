import { test, expect } from "@playwright/test";

test("browse, search full text, filter and reset the collection", async ({
  page,
}) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "A library of things worth keeping." }),
  ).toBeVisible();
  await expect(page.locator(".entry-card")).toHaveCount(2);
  await page.getByRole("searchbox").fill("brutally");
  await expect(page.locator(".entry-card:visible")).toHaveCount(1);
  await expect(page.locator(".entry-card:visible")).toContainText("Scott Wu");
  await page.getByRole("searchbox").fill("DAVID CH");
  await expect(page.locator(".entry-card:visible")).toHaveCount(1);
  await expect(page.locator(".entry-card:visible")).toContainText("David Ch");
  await page.getByRole("searchbox").fill("");
  await page
    .getByRole("button", { name: "Enterprise sales", exact: true })
    .click();
  await expect(page.locator(".entry-card:visible")).toHaveCount(1);
  await page.getByRole("searchbox").fill("nothing-matches-this");
  await expect(page.getByText("Nothing on this shelf yet.")).toBeVisible();
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(page.locator(".entry-card:visible")).toHaveCount(2);
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator("#entries")).toHaveAttribute("data-view", "list");
  await page.getByRole("button", { name: "Shelf view" }).click();
  await expect(page.locator("#entries")).toHaveAttribute("data-view", "shelf");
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
  await expect(page.locator(".entry-card")).toHaveCount(2);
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
  await page.getByRole("searchbox").fill("Scott");
  await expect(page.locator(".entry-card:visible")).toHaveCount(1);
});
