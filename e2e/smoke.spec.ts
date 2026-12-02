import { expect, test } from "@playwright/test";

test("home searches a Riot ID and opens the profile", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("nerf this.", { exact: true })).toBeVisible();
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

test("about renders with Riot's legal line", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText(/isn't endorsed by Riot Games/)).toBeVisible();
});

test("an unknown Riot ID gets the not-found screen", async ({ page }) => {
  await page.goto("/na/nobody-NA1");
  await expect(page.getByText(/couldn't find that summoner/)).toBeVisible();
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
