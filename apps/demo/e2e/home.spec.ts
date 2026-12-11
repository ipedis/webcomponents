import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('shows the home page instead of redirecting', async ({ page }) => {
    await page.goto('fr');

    await expect(page).toHaveURL(/\/fr$/);
    await expect(page).toHaveTitle(/Composants web accessibles/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Composants web accessibles');
  });

  test('links to the design system documentation', async ({ page }) => {
    await page.goto('en');

    await expect(
      page.getByRole('link', { name: 'Read the design system documentation' }),
    ).toHaveAttribute('href', /\/en\/web-components\/$/);
  });

  test('lists the demos and opens one', async ({ page }) => {
    await page.goto('fr');

    const demos = page.locator('.demos a');
    expect(await demos.count()).toBeGreaterThan(10);
    // Every card shows a loaded preview.
    for (const preview of await page.locator('.demos img').all()) {
      await preview.scrollIntoViewIfNeeded();
      await expect(preview).toHaveJSProperty('complete', true);
      expect(
        await preview.evaluate((img: HTMLImageElement) => img.naturalWidth),
      ).toBeGreaterThan(0);
    }

    await page.locator('.demos a[href$="/accordion"]').click();
    await expect(page).toHaveURL(/\/fr\/accordion$/);
  });

  test('shows the Ipedis logo', async ({ page }) => {
    await page.goto('fr');

    await expect(page.getByRole('img', { name: 'Ipedis' })).toHaveAttribute(
      'src',
      /logo-ipedis-typo-bleue\.svg$/,
    );
  });
});
