import { expect, test } from '@playwright/test';

test('the first-screen research snapshot explains the measured conclusion', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /what did the experiment actually show/i })).toBeVisible();
  await expect(page.getByText('0.374', { exact: true })).toBeVisible();
  await expect(page.getByText('No verified checkpoint')).toBeVisible();
});

test('the command palette opens with Ctrl+K and navigates to a matching section', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Search the research workspace' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Search sections and glossary' }).fill('latent space');
  const result = dialog.getByRole('option', { name: /latent space/i });
  await expect(result).toBeVisible();
  await result.click();
  await expect(page.locator('#latent-space')).toBeVisible();
});
