import { test, expect } from "@playwright/test";

test.describe("Workflow showcase animation", () => {
  test("renders the canvas and lets visitors step through all 5 scenes", async ({ page }) => {
    await page.goto("/");

    const region = page.getByRole("region", { name: "Lawnotation workflow animation" });
    await expect(region).toBeVisible();

    const canvas = region.locator("canvas");
    const size = await canvas.evaluate((el) => ({
      width: (el as HTMLCanvasElement).width,
      height: (el as HTMLCanvasElement).height,
    }));
    expect(size.width).toBeGreaterThan(0);
    expect(size.height).toBeGreaterThan(0);

    // Playwright configures reducedMotion: "reduce", so it starts paused on Compare.
    const playToggle = region.getByRole("button", { name: "Play workflow animation" });
    await expect(playToggle).toBeVisible();
    await expect(playToggle).toHaveAttribute("aria-pressed", "false");
    await expect(region.getByTestId("showcase-caption")).toContainText("measures how well annotators agree");

    const steps = [
      { label: "Upload", caption: "Upload legal documents" },
      { label: "Assign", caption: "Assign them to a team of annotators" },
      { label: "Annotate", caption: "Annotators label what matters in the text." },
      { label: "Compare", caption: "measures how well annotators agree" },
      { label: "Publish", caption: "Export the annotations as JSON" },
    ];

    const snapshots = new Set<string>();
    for (const step of steps) {
      const btn = region.getByRole("button", { name: step.label });
      await btn.click();
      await expect(btn).toHaveAttribute("aria-current", "step");
      await expect(region.getByTestId("showcase-caption")).toContainText(step.caption);

      const frameHash = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL("image/png"));
      snapshots.add(frameHash);
    }

    // Every chapter renders distinct artwork on the canvas.
    expect(snapshots.size).toBe(steps.length);

    // Visitors can explicitly start and pause playback even with reduced motion enabled.
    await playToggle.click();
    const pauseToggle = region.getByRole("button", { name: "Pause workflow animation" });
    await expect(pauseToggle).toBeVisible();
    await expect(pauseToggle).toHaveAttribute("aria-pressed", "true");

    await pauseToggle.click();
    await expect(playToggle).toBeVisible();
  });

  test("sits beside the hero title on desktop and below How it works on narrower viewports", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const heroRegion = page.locator("#home").getByRole("region", { name: "Lawnotation workflow animation" });
    const howRegion = page.locator("#how-it-works").getByRole("region", { name: "Lawnotation workflow animation" });
    await expect(heroRegion).toBeVisible();
    await expect(howRegion).toBeHidden();

    const h1Box = await page.locator("#home h1").boundingBox();
    const heroBox = await heroRegion.boundingBox();
    expect(h1Box).not.toBeNull();
    expect(heroBox).not.toBeNull();
    expect(heroBox!.x).toBeGreaterThan(h1Box!.x + h1Box!.width / 2);

    for (const width of [390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(heroRegion).toBeHidden();
      await expect(howRegion).toBeVisible();

      const stepsListBox = await page.locator("#how-it-works ol").boundingBox();
      const fallbackBox = await howRegion.boundingBox();
      expect(stepsListBox).not.toBeNull();
      expect(fallbackBox).not.toBeNull();
      expect(fallbackBox!.y).toBeGreaterThanOrEqual(stepsListBox!.y + stepsListBox!.height - 1);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }
  });

  test("keeps a constant height across all captions on mobile and compact desktop", async ({ page }) => {
    for (const width of [360, 390, 1024]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");

      const region = page.getByRole("region", { name: "Lawnotation workflow animation" });
      await expect(region).toBeVisible();

      const heights: number[] = [];
      for (const label of ["Upload", "Assign", "Annotate", "Compare", "Publish"]) {
        await region.getByRole("button", { name: label }).click();
        const box = await region.boundingBox();
        expect(box).not.toBeNull();
        heights.push(box!.height);
      }

      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(0.5);
    }
  });
});
