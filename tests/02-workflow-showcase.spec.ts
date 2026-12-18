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

  test("stays visible without horizontal overflow on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const region = page.getByRole("region", { name: "Lawnotation workflow animation" });
    await expect(region).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
