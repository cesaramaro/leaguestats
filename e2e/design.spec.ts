import { expect, test } from "@playwright/test";

test.describe("design system preview", () => {
  test("a --champ set on an element re-tints everything inside it", async ({ page }) => {
    await page.goto("/design");
    const fill = (tint: string) => page.getByTestId(`tint-${tint}`).getByTestId("tint-fill");
    await expect(fill("default")).toHaveCSS("background-color", "rgb(180, 156, 255)");
    await expect(fill("#ff9a6b")).toHaveCSS("background-color", "rgb(255, 154, 107)");
    await expect(fill("#6be0ff")).toHaveCSS("background-color", "rgb(107, 224, 255)");
  });

  test("the page uses the design fonts", async ({ page }) => {
    await page.goto("/design");
    const body = await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily);
    expect(body).toMatch(/Geist/);
    await expect(page.getByText("nerf this.", { exact: true }).first()).toHaveCSS("font-stretch", "125%");
  });
});

test.describe("signature utilities", () => {
  test("chamfered controls cut their corners and focus with an inset champ ring", async ({ page }) => {
    await page.goto("/design");
    const button = page.getByTestId("chamfer-focus");
    await expect(button).toHaveCSS("clip-path", /^polygon\(10px 0px/);
    await button.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(button).toHaveCSS("box-shadow", "rgb(180, 156, 255) 0px 0px 0px 2px inset");
  });

  test("animations run, and stop when the visitor prefers reduced motion", async ({ page }) => {
    await page.goto("/design");
    const shimmer = page.getByTestId("shimmer");
    await expect(shimmer).toHaveCSS("animation-iteration-count", "infinite");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(shimmer).toHaveCSS("animation-iteration-count", "1");
  });
});
