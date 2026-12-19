import AxeBuilder from '@axe-core/playwright';
import type { Frame, FrameLocator, Page } from '@playwright/test';
import { test, expect, AXE_TAGS, describeViolations, horizontalOverflow } from './fixtures';

// The calculator is public/calculator.html, shown on the home page and the /calculate/ pages in an iframe.

const calcFrame = (page: Page): Frame => page.frame({ url: /calculator\.html/ })!;
const stepper = (calc: FrameLocator | Page, id: string) => calc.locator(`.stepper:has(#${id})`);

test.describe('behaviour', { tag: '@desktop' }, () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  for (const path of ['/', '/calculate/6-people-30min/']) {
    test(`quick estimate on ${path}`, async ({ page, errors }) => {
      await page.goto(path);
      const calc = page.frameLocator('#calcFrame');
      const people = calc.locator('#qPeople');
      const rate = calc.locator('#qRate');
      const minutes = calc.locator('#qDur');
      const cam = calc.locator('#cam');

      // 5 people × €35 × 30 minutes previews as "Adds up".
      await expect(people).toHaveValue('5');
      await expect(cam).toHaveAttribute('data-heat', '1');

      // The iframe grows to fit the calculator, so it never scrolls inside the page.
      const fits = async () => {
        const frameHeight = await page.locator('#calcFrame').evaluate((el) => (el as HTMLElement).offsetHeight);
        const contentHeight = await calcFrame(page).evaluate(() => Math.ceil(document.querySelector('.container')!.getBoundingClientRect().height));
        return Math.abs(frameHeight - contentHeight);
      };
      await expect.poll(fits, { message: 'iframe height matches the calculator' }).toBeLessThanOrEqual(1);
      const setupHeight = await page.locator('#calcFrame').evaluate((el) => (el as HTMLElement).offsetHeight);

      // Arrows: one step each, snapping to the field's step.
      await stepper(calc, 'qPeople').locator('.inc').click();
      await stepper(calc, 'qPeople').locator('.inc').click();
      await expect(people).toHaveValue('7');
      await stepper(calc, 'qPeople').locator('.dec').click();
      await expect(people).toHaveValue('6');
      await rate.fill('37');
      await stepper(calc, 'qRate').locator('.inc').click();
      await expect(rate, '€37 steps up to the next €5').toHaveValue('40');
      await stepper(calc, 'qRate').locator('.dec').click();
      await expect(rate).toHaveValue('35');

      // Holding an arrow keeps stepping.
      // hover() scrolls the arrow into view and waits for it to stop moving before the mouse goes there.
      await stepper(calc, 'qDur').locator('.inc').hover();
      await page.mouse.down();
      await expect(minutes, 'pressing steps once straight away').toHaveValue('35');
      await page.waitForTimeout(1000);
      await page.mouse.up();
      expect(Number(await minutes.inputValue()), 'minutes after holding the arrow for a second').toBeGreaterThanOrEqual(45);

      // Dragging a number sideways changes it, 14 px per person.
      await people.fill('5');
      await people.hover();
      const box = await people.boundingBox();
      await page.mouse.down();
      await page.mouse.move(box!.x + box!.width / 2 + 60, box!.y + box!.height / 2, { steps: 8 });
      await page.mouse.up();
      await expect(people, 'dragging 60 px right adds 4 people').toHaveValue('9');

      // Typing a number out of range is pulled back to the limit.
      await people.fill('500');
      await people.dispatchEvent('change');
      await expect(people).toHaveValue('100');

      // Presets and duration chips fill the form.
      await calc.locator('.preset').nth(1).click();
      await expect(people).toHaveValue('6');
      await expect(rate).toHaveValue('40');
      await expect(minutes).toHaveValue('30');
      await calc.locator('#durChips .chip[data-min="60"]').click();
      await expect(minutes).toHaveValue('60');
      await expect(calc.locator('.preset').nth(1)).toHaveAttribute('aria-pressed', 'false');

      // Result: 6 × €40 × 60 minutes = €240.
      await calc.locator('#quickSetup .go').click();
      await expect(calc.locator('#qCost')).toHaveText('€240.00');
      await expect(cam).toHaveAttribute('data-heat', '2');
      await expect(calc.locator('#qResultScale .word-text')).toHaveText('Pricey');
      await expect(calc.locator('#qPerMin')).toHaveText('€4.00');
      await expect(calc.locator('#qPerPerson')).toHaveText('€40.00');
      await expect(calc.locator('#qYearly')).toHaveText('€57,600');
      await calc.locator('#qFreq').selectOption('1');
      await expect(calc.locator('#qYearly'), 'weekly').toHaveText('€11,520');
      await expect(calc.locator('#qResultHead'), 'focus moves to the result').toBeFocused();
      await expect.poll(fits, { message: 'iframe resizes for the result' }).toBeLessThanOrEqual(1);
      expect(await page.locator('#calcFrame').evaluate((el) => (el as HTMLElement).offsetHeight)).not.toBe(setupHeight);

      // Switching to dollars updates everything.
      await calc.locator('.cur-btn[data-cur="USD"]').click();
      await expect(calc.locator('#qCost')).toHaveText('$240.00');
      await expect(calc.locator('#qSummary')).toContainText('$40/hr');

      // Copy summary.
      await calc.locator('#copyQuick').click();
      await expect(calc.locator('#toast')).toHaveText('Summary copied');
      const copied = await calcFrame(page).evaluate(() => navigator.clipboard.readText());
      expect(copied).toContain('⚡ Meeting Cost Report');
      expect(copied).toContain('6 people × $40/hr');
      expect(copied).toContain('$240.00');

      // "Share it on your socials" opens a menu of places to post, with the result in the text.
      const share = calc.locator('#shareQuick');
      const menu = calc.locator('#shareQuickMenu');
      await expect(share).toHaveAttribute('aria-expanded', 'false');
      await share.click();
      await expect(menu).toBeVisible();
      await expect(share).toHaveAttribute('aria-expanded', 'true');
      await expect(menu.locator('[data-net="linkedin"]'), 'focus moves into the menu').toBeFocused();
      await expect(menu.locator('.share-text')).toHaveText("This meeting costs $240.00: 6 people × $40/hr × 60 min. If it happens weekly, that's $11,520 a year. What do yours cost?");
      await expect(menu.locator('[data-net="linkedin"]')).toHaveAttribute('href', 'https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fmeetcost.co%2F');
      await expect(menu.locator('[data-net="x"]')).toHaveAttribute('href', /^https:\/\/twitter\.com\/intent\/tweet\?text=This%20meeting%20costs%20%24240\.00.*&url=https%3A%2F%2Fmeetcost\.co%2F$/);
      await expect(menu.locator('[data-net="whatsapp"]')).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=This%20meeting%20costs%20%24240\.00.*https%3A%2F%2Fmeetcost\.co%2F$/);
      await expect(menu.locator('[data-net="facebook"]')).toHaveAttribute('href', 'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fmeetcost.co%2F');
      await expect(menu.locator('[data-net="email"]')).toHaveAttribute('href', /^mailto:\?subject=This%20meeting%20costs%20%24240\.00&body=/);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(share, 'Escape returns focus to the button').toBeFocused();
      await share.click();
      await calc.locator('#qCost').click();
      await expect(menu, 'clicking elsewhere closes the menu').toBeHidden();
      await share.click();
      await menu.locator('[data-net="copy"]').click();
      await expect(calc.locator('#toast')).toHaveText('Link copied');
      expect(await calcFrame(page).evaluate(() => navigator.clipboard.readText())).toBe('https://meetcost.co/');
      await expect(menu).toBeHidden();

      // A big meeting hits Meltdown.
      await calc.locator('#resetQuick').click();
      await expect(calc.locator('#quickSetup')).toBeVisible();
      await people.fill('20');
      await rate.fill('100');
      await minutes.fill('90');
      await calc.locator('#quickSetup .go').click();
      await expect(calc.locator('#qCost')).toHaveText('$3,000');
      await expect(cam).toHaveAttribute('data-heat', '4');

      expect(errors, 'JavaScript errors').toEqual([]);
    });
  }

  test('live timer', async ({ page, errors }) => {
    await page.goto('/');
    const calc = page.frameLocator('#calcFrame');
    await calc.locator('#tabLive').click();
    await expect(calc.locator('#tabLive')).toHaveAttribute('aria-selected', 'true');
    await calc.locator('.cur-btn[data-cur="USD"]').click();
    await calc.locator('#lPeople').fill('12');
    await calc.locator('#lRate').fill('90');
    await calc.locator('#liveSetup .go').click();

    await expect(calc.locator('#liveCost')).toHaveText(/^\$0\.\d\d$/);
    await expect(calc.locator('#livePerMin')).toHaveText('Burning $18.00 a minute');
    await expect(calc.locator('#tabQuick'), 'tabs are locked while the meeting runs').toBeDisabled();

    // Jump the clock 40 minutes ahead: 12 × $90 × 40 min = $720.
    await calcFrame(page).evaluate(() => {
      const realNow = Date.now;
      Date.now = () => realNow() + 40 * 60 * 1000;
    });
    await expect(calc.locator('#liveCost')).toHaveText(/^\$720\./);
    await expect(calc.locator('#elapsed')).toHaveText(/^00:40:0/);
    await expect(calc.locator('#cam')).toHaveAttribute('data-heat', '3');

    await calc.locator('#pauseBtn').click();
    await expect(calc.locator('#timerSection')).toHaveAttribute('data-state', 'paused');
    await expect(calc.locator('#pauseLabel')).toHaveText('Resume');
    const paused = await calc.locator('#liveCost').textContent();
    await page.waitForTimeout(500);
    await expect(calc.locator('#liveCost'), 'cost stays put while paused').toHaveText(paused!);
    await calc.locator('#pauseBtn').click();
    await expect(calc.locator('#timerSection')).toHaveAttribute('data-state', 'live');

    await calc.locator('#stopBtn').click();
    await expect(calc.locator('#liveBadgeText')).toHaveText('Meeting ended');
    await expect(calc.locator('#tabQuick')).toBeEnabled();
    await calc.locator('#shareLive').click();
    await expect(calc.locator('#shareLiveMenu .share-text')).toHaveText(/^Our meeting just cost \$720\.\d\d: 12 people, 40 minutes\. What do yours cost\?$/);
    await calc.locator('#resetLive').click();
    await expect(calc.locator('#shareLiveMenu'), 'starting over closes the menu').toBeHidden();
    await expect(calc.locator('#liveSetup')).toBeVisible();

    expect(errors, 'JavaScript errors').toEqual([]);
  });

  test('keyboard', async ({ page }) => {
    await page.goto('/calculator.html');
    await page.locator('#tabQuick').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tabLive')).toBeFocused();
    await expect(page.locator('#tabLive')).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Tab');
    await expect(page.locator('#qPeople'), 'Tab goes from the tabs to the first number, skipping the arrows').toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#qPeople')).toHaveValue('6');
    await page.keyboard.press('Enter');
    await expect(page.locator('#quickResult'), 'Enter calculates').toBeVisible();
  });

  test('reduced motion shows the total at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/calculator.html');
    await page.locator('#quickSetup .go').click();
    await expect(page.locator('#qCost')).toHaveText('€87.50', { timeout: 300 });
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(running, 'animations running').toBe(0);
  });
});

test('arrows work with a finger', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  const calc = page.frameLocator('#calcFrame');
  await stepper(calc, 'qPeople').locator('.inc').tap();
  await expect(calc.locator('#qPeople')).toHaveValue('6');
  await stepper(calc, 'qDur').locator('.dec').tap();
  await expect(calc.locator('#qDur')).toHaveValue('25');
});

// Each view of the calculator must fit its card and pass accessibility checks, at every width.
// Contrast is left out here: axe cannot measure text over the calculator's moving gradient.
test('calculator views fit and pass accessibility checks', async ({ page, errors }) => {
  await page.goto('/calculator.html');
  const views: [string, () => Promise<void>][] = [
    ['quick setup', async () => {}],
    ['quick result', async () => {
      await page.locator('#quickSetup .go').click();
      await expect(page.locator('#qCost')).toHaveText('€87.50');
    }],
    ['share menu open', async () => {
      await page.locator('#shareQuick').click();
      await expect(page.locator('#shareQuickMenu')).toBeVisible();
    }],
    ['largest result', async () => {
      await page.locator('#resetQuick').click();
      await page.locator('#qPeople').fill('100');
      await page.locator('#qRate').fill('1000');
      await page.locator('#qDur').fill('600');
      await page.locator('#quickSetup .go').click();
      await expect(page.locator('#qCost')).toHaveText('€1,000,000');
    }],
    ['live setup', async () => {
      await page.locator('#tabLive').click();
      await expect(page.locator('#liveSetup')).toBeVisible();
    }],
    ['live, ten hours in', async () => {
      await page.locator('#lPeople').fill('100');
      await page.locator('#lRate').fill('1000');
      await page.locator('#liveSetup .go').click();
      await page.evaluate(() => {
        const realNow = Date.now;
        Date.now = () => realNow() + 10 * 3600 * 1000;
      });
      await expect(page.locator('#elapsed')).toHaveText(/^10:00:/);
    }],
  ];

  for (const [name, show] of views) {
    await show();
    // Measure once the heat colours and the scale marker have finished moving (endless background motion aside).
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity),
    );
    const spill = await page.evaluate(() => {
      const card = document.getElementById('cam')!.getBoundingClientRect();
      const out = new Set<string>();
      document.querySelectorAll('#cam .cam-inner *').forEach((el) => {
        if (el.closest('[hidden]')) return;
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > card.right - 1 || r.left < card.left + 1)) out.add(el.id || String(el.className) || el.tagName);
      });
      return [...out];
    });
    expect(spill, `${name}: parts sticking out of the calculator card`).toEqual([]);
    expect(await horizontalOverflow(page), `${name}: content is wider than the screen`).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).disableRules(['color-contrast']).analyze();
    expect(describeViolations(axe.violations), `${name}: accessibility problems`).toEqual([]);
  }
  expect(errors, 'JavaScript errors').toEqual([]);
});
