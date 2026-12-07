import { test as base, expect } from "@playwright/test";
import { AnnotatorDemo, SAMPLE_ANNOTATIONS } from "./support/annotator-demo";

const test = base.extend<{ demo: AnnotatorDemo }>({
  demo: async ({ page }, use) => {
    const demo = new AnnotatorDemo(page);
    await demo.goto();
    await use(demo);
  },
});

const withoutAnnotation = (text: string) => SAMPLE_ANNOTATIONS.filter((a) => a.text !== text);

test.describe("Annotator demo", () => {
  test("loads the GDPR Art. 17 sample", async ({ demo }) => {
    await expect(demo.root.getByText("GDPR Article 17 — Right to erasure")).toBeVisible();
    await expect(demo.root.locator(".label__name")).toHaveText(["Duty", "Condition", "Exception"]);
    await demo.expectSampleState();
    expect(await demo.readDraft()).toBeNull();
  });

  test.describe("reset", () => {
    test("restores a deleted annotation and its highlight", async ({ demo }) => {
      const target = SAMPLE_ANNOTATIONS[2].text;

      await demo.deleteAnnotation(target);
      await demo.expectAnnotations(withoutAnnotation(target));

      await demo.reset();
      await demo.expectSampleState();
    });

    test("restores a deleted relation", async ({ demo }) => {
      await demo.deleteFirstRelation();
      await expect(demo.relationsHeading).toHaveText("Relations (0)");
      await expect(demo.relationItems).toHaveCount(0);

      await demo.reset();
      await demo.expectSampleState();
    });

    test("removes an annotation the visitor added", async ({ demo }) => {
      await demo.annotate("unlawfully processed", "Exception");
      await expect(demo.annotationsHeading).toHaveText(`Annotations (${SAMPLE_ANNOTATIONS.length + 1})`);
      await expect(demo.annotationItems.last().locator(".region__label")).toHaveText("Exception");
      await expect(demo.annotationItems.last().locator(".region__text")).toContainText("unlawfully processed");

      await demo.reset();
      await demo.expectSampleState();
    });

    test("restores everything after several edits", async ({ demo }) => {
      await demo.deleteFirstRelation();
      for (const { text } of SAMPLE_ANNOTATIONS) await demo.deleteAnnotation(text);
      await demo.annotate("unlawfully processed", "Duty");
      await expect(demo.annotationsHeading).toHaveText("Annotations (1)");

      await demo.reset();
      await demo.expectSampleState();
    });

    // Regression: the sample assignment used to be mutated in place by the kit,
    // so after a reset, further edits leaked into the "fresh" sample.
    test("works repeatedly", async ({ demo }) => {
      for (const { text } of SAMPLE_ANNOTATIONS.slice(0, 3)) {
        await demo.deleteAnnotation(text);
        await demo.expectAnnotations(withoutAnnotation(text));

        await demo.reset();
        await demo.expectSampleState();
      }
    });
  });

  test.describe("draft persistence", () => {
    test("keeps edits across a reload", async ({ demo, page }) => {
      const target = SAMPLE_ANNOTATIONS[0].text;
      await demo.deleteAnnotation(target);
      await expect.poll(() => demo.readDraft()).not.toBeNull();

      await page.reload();
      await expect(demo.annotationsHeading).toBeVisible();
      await demo.expectAnnotations(withoutAnnotation(target));
    });

    test("reset discards the saved draft", async ({ demo, page }) => {
      await demo.deleteAnnotation(SAMPLE_ANNOTATIONS[0].text);
      await expect.poll(() => demo.readDraft()).not.toBeNull();

      await demo.reset();
      await demo.expectSampleState();

      await page.reload();
      await expect(demo.annotationsHeading).toBeVisible();
      await demo.expectSampleState();
    });
  });
});

// The demo needs a 900px-wide frame plus the page gutter, so it is only
// rendered from 964px up. Below that it must stay entirely hidden rather than
// being clipped by its horizontal scroller.
for (const width of [390, 667, 768, 963]) {
  test.describe(`Annotator demo below the 964px threshold (${width}px)`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("is hidden", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Reset demo" })).toBeHidden();
      await expect(page.getByRole("region", { name: "Interactive annotation demo" })).toBeHidden();
    });
  });
}

test.describe("Annotator demo at the 964px threshold", () => {
  test.use({ viewport: { width: 964, height: 900 } });

  test("is shown and fits without horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const demo = new AnnotatorDemo(page);
    await expect(demo.resetButton).toBeVisible();
    await expect(demo.documentText).toBeVisible();

    const overflow = await demo.root.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
