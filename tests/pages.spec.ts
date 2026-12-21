import AxeBuilder from '@axe-core/playwright';
import { test, expect, AXE_TAGS, describeViolations, horizontalOverflow } from './fixtures';

// One of each kind of page. Each runs at phone, tablet and desktop width.
const PAGES = [
  '/',
  '/calculate/6-people-30min/',
  '/calculate/50-people-2h/',
  '/calculate/engineers/',
  '/blog/',
  '/blog/how-much-do-meetings-cost/',
  '/blog/meeting-cost-by-company-size/',
  '/blog/how-long-should-a-meeting-be/',
  '/blog/how-many-hours-of-meetings-is-normal/',
  '/privacy/',
  '/404.html',
];

for (const path of PAGES) {
  test(`${path} fits the screen and passes accessibility checks`, async ({ page, errors }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('main'), 'one <main> landmark').toHaveCount(1);
    await expect(page.locator('h1'), 'one <h1> heading').toHaveCount(1);
    expect(await horizontalOverflow(page), 'content is wider than the screen by this many pixels').toBeLessThanOrEqual(0);

    const brokenImages = await page.locator('img').evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src),
    );
    expect(brokenImages, 'images that failed to load').toEqual([]);

    // The calculator inside the page has its own checks in calculator.spec.ts.
    const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).exclude('#calcFrame').analyze();
    expect(describeViolations(axe.violations), 'accessibility problems').toEqual([]);

    expect(errors, 'JavaScript errors').toEqual([]);
  });
}
