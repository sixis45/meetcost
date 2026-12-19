import { test as base, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Every test gets a page that never reaches the site's analytics, and a list of the
// JavaScript errors the page threw, which each test expects to be empty.
export const test = base.extend<{ errors: string[] }>({
  context: async ({ context }, use) => {
    // Visits from the checks must not count as real visitors.
    await context.route(/analytics\.matejdoljak\.com|cloudflareinsights\.com|googletagmanager\.com/, (route) =>
      route.fulfill({ status: 204, body: '' }),
    );
    await use(context);
  },
  errors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await use(errors);
  },
});

export { expect };

// WCAG 2.1 A and AA, plus axe's best-practice rules.
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

export function describeViolations(violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) {
  return violations.map((v) => `${v.id}: ${v.help} (${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')})`);
}

// How many pixels the content is wider than the screen. The site hides sideways overflow on <body>,
// which would cut wide content off silently, so this measures with that switched off for a moment.
export async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const { documentElement: html, body } = document;
    const saved = [html.style.overflowX, body.style.overflowX];
    html.style.overflowX = body.style.overflowX = 'visible';
    const overflow = html.scrollWidth - html.clientWidth;
    [html.style.overflowX, body.style.overflowX] = saved;
    return overflow;
  });
}
