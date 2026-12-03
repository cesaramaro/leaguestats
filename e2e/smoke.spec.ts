import { expect, test } from "@playwright/test";

test("home searches a Riot ID and opens the profile", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("nerf this.", { exact: true }).first()).toBeVisible();
  await page.getByLabel("Riot ID").fill("Midnights TS#7777");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/na\/Midnights%20TS-7777$/);
  // After a client-side navigation, Next's route announcer also reads out the title, unseen.
  await expect(page.getByText("Midnights TS #7777", { exact: true }).filter({ visible: true })).toBeVisible();
});

test("a profile shows rank and recent games", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  await expect(page).toHaveTitle(/Midnights TS #7777/);
  await expect(page.getByText("PLATINUM II")).toBeVisible();
  await expect(page.getByText("21 LP")).toBeVisible();
  await expect(page.getByText("12/3/9")).toHaveCount(2);
  await expect(page.getByText("31m 04s").first()).toBeVisible();
});

test("a profile arrives tinted by the main champion's splash art", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  const [champ, fallback] = await page
    .getByText("Midnights TS #7777", { exact: true })
    .evaluate((el) => [
      getComputedStyle(el).getPropertyValue("--champ").trim(),
      getComputedStyle(document.documentElement).getPropertyValue("--champ").trim(),
    ]);
  expect(champ).toMatch(/^#[\da-f]{6}$/);
  expect(champ).not.toBe(fallback); // the tokens' default violet
});

test("about renders with Riot's legal line", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText(/isn't endorsed by Riot Games/)).toBeVisible();
});

test("an unknown Riot ID gets the not-found screen", async ({ page }) => {
  await page.goto("/na/nobody-NA1");
  await expect(page.getByText(/couldn't find that summoner/)).toBeVisible();
});

test("the not-found page keeps the search to fix it", async ({ page }) => {
  await page.goto("/na/nobody-NA1");
  await expect(page.getByLabel("Riot ID")).toHaveValue("nobody#NA1");
});

test("search reads the region from the tag and is one keystroke away", async ({ page }) => {
  await page.goto("/");
  await page.locator("body").press("/");
  await expect(page.getByLabel("Riot ID")).toBeFocused();
  await page.keyboard.type("Caps#EUW");
  await expect(page.getByLabel("Region")).toHaveValue("euw");
  await expect(page.getByText("Region set to EUW from the tag.")).toBeVisible();
});

test("an unknown region is a 404", async ({ page }) => {
  const res = await page.goto("/xx/Midnights%20TS-7777");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("This page doesn't exist.")).toBeVisible();
});

test("old /region/ links redirect to NA", async ({ page }) => {
  await page.goto("/region/Midnights%20TS-7777");
  await expect(page).toHaveURL(/\/na\/Midnights%20TS-7777$/);
  await expect(page.getByText("Midnights TS #7777", { exact: true })).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("search still opens the profile", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Riot ID").fill("Midnights TS#7777");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/\/na\/Midnights%20TS-7777$/);
    // The profile streams in after the loading screen, and showing it in place of the skeleton takes
    // React's inline script, so without JavaScript it's in the page but hidden. Check it arrived.
    await expect(page.getByText("Midnights TS #7777", { exact: true })).toBeAttached();
  });

  test("a search that can't go anywhere keeps the input and says why", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Riot ID").fill("Faker#");
    await page.getByLabel("Region").selectOption("kr");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByRole("search").getByRole("alert")).toHaveText("Enter a Riot ID, like Name#NA1.");
    await expect(page.getByLabel("Riot ID")).toHaveValue("Faker#");
    await expect(page.getByLabel("Region")).toHaveValue("kr");
  });
});

test("a search that can't go anywhere keeps the input and says why", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Riot ID").fill("Faker#");
  await page.getByLabel("Region").selectOption("kr");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("search").getByRole("alert")).toHaveText("Enter a Riot ID, like Name#NA1.");
  await expect(page.getByLabel("Riot ID")).toHaveValue("Faker#");
  await expect(page.getByLabel("Region")).toHaveValue("kr");
});
