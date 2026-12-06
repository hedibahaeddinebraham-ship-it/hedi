import { test, expect } from '@playwright/test';

test.describe('4H2M Portfolio E2E (Desktop & Mobile)', () => {
  test('first visit modal -> assistant -> question -> answer with sources, plus routes & mobile', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Première visite : modale visible -> Démarrer la visite -> ouvre 4H2M AI
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.getByRole('button', { name: /Démarrer la visite/i }).click();
    await expect(dialog).toBeHidden();

    // Assistant ouvert -> poser une question -> vérifier réponse + sources
    const aiInput = page.getByPlaceholder(/Question sur 4H2M/i);
    await expect(aiInput).toBeVisible();
    await aiInput.fill('Fréquences SKF 6312');
    await aiInput.press('Enter');
    await expect(page.getByText(/121,75|121\.75/).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
    await page.getByRole('button', { name: /Fermer 4H2M AI/i }).click();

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
