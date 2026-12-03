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

test("home is a launcher: picking a splash swaps the art and re-tints the page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "nerf this." })).toBeVisible();
  const champ = () =>
    page.getByText("League of Legends stats").evaluate((el) => getComputedStyle(el).getPropertyValue("--champ").trim());
  const art = page.getByTestId("backdrop-art").locator("img");
  await expect(art).toHaveAttribute("src", /beemo/);
  const before = await champ();
  await page.getByRole("radio", { name: "Vex" }).locator("visible=true").click();
  await expect(art).toHaveAttribute("src", /vex/);
  expect(await champ()).not.toBe(before);
});

test("home offers the profiles you looked at as Recent chips", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  await expect(page.getByRole("heading", { level: 1, name: "Midnights TS #7777" })).toBeVisible();
  // The profile is remembered once the page runs, which can be after the heading shows.
  await page.waitForFunction(() => localStorage.getItem("nt-recent-searches"));
  await page.goto("/");
  const recent = page.getByRole("navigation", { name: "Recent searches" });
  await recent.getByRole("link", { name: /Midnights TS/ }).click();
  await expect(page).toHaveURL(/\/na\/Midnights%20TS-7777$/);
});

test("a profile shows rank and recent games", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  await expect(page).toHaveTitle(/Midnights TS #7777/);
  await expect(page.getByRole("heading", { level: 1, name: "Midnights TS #7777" })).toBeVisible();
  await expect(page.getByText("Ahri main")).toBeVisible();
  // Solo/Duo by its queue, though Riot lists Flex first.
  await expect(page.getByRole("region", { name: "Rank" })).toContainText("Platinum II");
  await expect(page.getByRole("region", { name: "Rank" })).toContainText("79 LP to Platinum I");
  await expect(page.getByRole("region", { name: "Rank" })).toContainText("Gold I");
  await expect(page.getByRole("article")).toHaveCount(5);
  await expect(page.getByRole("article", { name: "Victory as Ahri" }).first()).toContainText("nerf this.");
  await expect(page.getByRole("article", { name: "Defeat as Vex" })).toContainText("buff me.");
  await expect(page.getByRole("region", { name: "Played with" })).toContainText("Duo");
});

test("a profile's games filter by queue", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  await page.getByRole("navigation", { name: "Queue" }).getByRole("link", { name: /ARAM/ }).click();
  await expect(page).toHaveURL(/\?queue=aram$/);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Showing 1 of 5")).toBeVisible();
});

test("each match card is tinted by its own champion", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  const champ = (name: string) =>
    page
      .getByRole("article", { name })
      .first()
      .evaluate((el) => getComputedStyle(el).getPropertyValue("--champ").trim());
  expect(await champ("Victory as Ahri")).not.toBe(await champ("Defeat as Vex"));
});

test("the section tabs stick under the top bar with the player and Refresh", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto("/na/Midnights%20TS-7777");
  const tabs = page.getByRole("navigation", { name: "Profile sections" });
  await expect(tabs.getByRole("link", { name: "Summary" })).toHaveAttribute("aria-current", "page");
  await page.mouse.wheel(0, 1200);
  await expect(page.getByRole("button", { name: "Refresh" })).toHaveCount(2);
  const box = await tabs.boundingBox();
  expect(box?.y).toBeLessThan(140);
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
  await expect(page.getByRole("heading", { name: "We couldn't find nobody#NA1 in North America" })).toBeVisible();
  await page.getByRole("navigation", { name: "Try in another region" }).getByRole("link", { name: "euw" }).click();
  await expect(page).toHaveURL(/\/euw\/nobody-NA1$/);
});

test("Search again puts the cursor back in the search", async ({ page }) => {
  await page.goto("/na/nobody-NA1");
  await page.getByRole("button", { name: "Search again" }).click();
  await expect(page.getByLabel("Riot ID")).toBeFocused();
});

test("an empty queue says so and leads back to every queue", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777?queue=arena");
  await expect(page.getByRole("heading", { name: "No Arena games yet" })).toBeVisible();
  await page.getByRole("link", { name: "Show all queues" }).click();
  await expect(page.getByRole("article")).toHaveCount(5);
});

test("Refresh says it's working, then what it found", async ({ page }) => {
  await page.goto("/na/Midnights%20TS-7777");
  await page.getByRole("button", { name: "Refresh" }).first().click();
  await expect(page.getByText("Up to date")).toBeVisible();
});

test("Riot being down gets the error screen, which owns it and retries", async ({ page }) => {
  await page.goto("/na/Busy-7777");
  await expect(page.getByRole("heading", { name: "League's servers aren't answering" })).toBeVisible();
  await expect(page.getByText(/We'll try again in \d+s/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("a slow profile loads behind skeletons and says what it's loading", async ({ page }, testInfo) => {
  const name = `Slow${testInfo.project.name}${Date.now()}`;
  await page.goto(`/na/${name}-7777`, { waitUntil: "commit" });
  await expect(page.getByRole("progressbar", { name: "Loading the profile" })).toBeVisible();
  await expect(page.getByText("Loading the last 10 games…")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: `${name} #7777` })).toBeVisible({ timeout: 10_000 });
});

test("the profile hydrates without warnings", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(message.text());
    }
  });
  await page.goto("/na/Midnights%20TS-7777");
  await expect(page.getByRole("heading", { level: 1, name: "Midnights TS #7777" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(problems.filter((p) => /hydrat|did not match/i.test(p))).toEqual([]);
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
    await expect(page).toHaveURL(/\/na\/Midnights%20TS-7777(\?nojs=)?$/);
    // The profile streams in behind the loading screen, which can't be swapped out without JavaScript,
    // so the loading screen reloads the page whole (?nojs).
    await expect(page.getByRole("heading", { level: 1, name: "Midnights TS #7777" })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Loading the profile" })).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("queue tabs still filter, since the reload keeps the query", async ({ page }) => {
    await page.goto("/na/Midnights%20TS-7777?queue=aram");
    await expect(page).toHaveURL(/\?queue=aram&nojs=$/);
    await expect(page.getByRole("article")).toHaveCount(1);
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

test.describe("layout", () => {
  for (const width of [390, 768, 1280]) {
    test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/about", "/na/Midnights%20TS-7777", "/na/nobody-NA1", "/xx/nowhere"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
    });
  }

  test("the skip link comes first and jumps to the content", async ({ page }) => {
    await page.goto("/na/Midnights%20TS-7777");
    // Wait for the profile to replace its loading screen, which has its own skip target.
    await expect(page.getByText("Midnights TS #7777", { exact: true })).toBeVisible();
    await expect(page.locator("main#main")).toHaveCount(1);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await skip.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });

  test("the top bar stays pinned to the top while a profile scrolls", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto("/na/Midnights%20TS-7777");
    await expect(page.getByText("Midnights TS #7777", { exact: true })).toBeVisible();
    await page.mouse.wheel(0, 2000);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    const bar = await page.getByRole("banner").boundingBox();
    expect(bar?.y).toBeLessThanOrEqual(1);
  });

  test("About and GitHub stay reachable on phones, in the footer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    for (const path of ["/na/Midnights%20TS-7777", "/na/nobody-NA1", "/xx/nowhere"]) {
      await page.goto(path);
      const footer = page.getByRole("contentinfo");
      await expect(footer.getByRole("link", { name: "About" }), path).toBeAttached();
      await expect(footer.getByRole("link", { name: "GitHub" }), path).toBeAttached();
    }
  });

  test("the splash is preloaded as the page's main image", async ({ page }) => {
    await page.goto("/na/Midnights%20TS-7777");
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1);
  });
});
