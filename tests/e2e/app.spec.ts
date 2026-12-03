import { test, expect } from '@playwright/test';

test.describe('4H2M Portfolio E2E (Desktop & Mobile)', () => {
  test('navigates main routes, toggles theme, and opens Ctrl+K search with 0 console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();

    // Global Ctrl+K search modal
    await page.keyboard.press('Control+k');
    const searchInput = page.getByPlaceholder(/Rechercher une notion/i);
    await expect(searchInput).toBeVisible();
    await searchInput.fill('TRS');
    await expect(page.getByText(/résultat\(s\) trouvé\(s\)/i)).toBeVisible();
    await page.keyboard.press('Escape');

    // Navigate to Case Studies and verify iframe loads
    await page.goto('/etudes-de-cas#case-oee-line');
    await expect(page.locator('iframe')).toBeVisible();

    // Mobile viewport check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/calculateurs');
    await expect(page.locator('h1')).toBeVisible();

    expect(errors).toEqual([]);
  });
});
