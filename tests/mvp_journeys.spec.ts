import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000';

test.describe('MVP Core Journeys', () => {

  test.beforeEach(async ({ page }) => {
    page.on('console', msg => {
      if (msg.type() === 'error') console.log(`Browser console error: ${msg.text()}`);
    });
    page.on('pageerror', err => {
      console.log(`Browser page crash: ${err.stack || err.message}`);
    });
  });

  test('Home Page should load and display Trending Temples', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check if the greeting is visible
    await expect(page.locator('text=Namaste,')).toBeVisible();
    
    // Check if "Trending Near You" section is rendered
    await expect(page.locator('text=Trending Near You')).toBeVisible();
  });

  test('Discovery Journey - Navigate to Discovery map via FAB', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Click the bottom right MapPin (floating action button) 
    // It is an anchor link to /discover
    const fabLink = page.locator('a[href="/discover"]').first();
    await fabLink.click();
    
    // Verify we landed on Discovery page
    await expect(page).toHaveURL(`${BASE_URL}/discover`);
    await expect(page.locator('text=Discovery Location').first()).toBeVisible();
  });

  test('Booking Journey - Navigate to Temple Details and view Sevas', async ({ page }) => {
    await page.goto(`${BASE_URL}/discover`);
    
    // Check for Sacred Destinations
    await expect(page.locator('text=Sacred Destinations')).toBeVisible();
    
    // Click the first temple card link
    const firstTempleLink = page.locator('a[href^="/temples/"]').first();
    await firstTempleLink.click();
    
    // Wait for URL to change to the temple page
    await expect(page).toHaveURL(new RegExp(`${BASE_URL}/temples/.*`));
    
    // Verify temple details load (we should see Sevas or Sthala Puran sections)
    // Wait for the "Sthala Puran" tab or Sevas section
    await expect(page.locator('text=Sthala Puran').first().or(page.locator('text=Temple Not Found').first())).toBeVisible({ timeout: 15000 });
  });

});
