// End-to-end tests for NFT marketplace
const { test, expect } = require('@playwright/test');

test.describe('NFT Marketplace E2E Tests', () => {
  test('should allow user to create and list NFT', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to create page
    await page.click('text=Create');
    
    // Fill NFT creation form
    await page.fill('[name="name"]', 'Test NFT');
    await page.fill('[name="description"]', 'A test NFT for e2e testing');
    await page.fill('[name="image"]', 'https://example.com/test.png');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Verify NFT was created
    await expect(page.locator('text=NFT created successfully')).toBeVisible();
  });
});
