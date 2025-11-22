/**
 * Final OCR Test - Ultra Simple
 * Uses coordinates and multiple strategies
 */

import { test } from '@playwright/test';

const APP_URL = 'http://localhost:8081';

test('OCR Final Test - Click by coordinates', async ({ page }) => {
  console.log('\n🎬 FINAL OCR TEST - ULTRA SIMPLE\n');

  // Load page
  console.log('Loading app...');
  await page.goto(APP_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  await page.screenshot({ path: 'tests/reports/screenshots/final-01-loaded.png', fullPage: true });
  console.log('✅ Page loaded\n');

  // Get page dimensions
  const viewport = page.viewportSize();
  console.log(`Viewport: ${viewport?.width}x${viewport?.height}`);

  // Strategy 1: Click on the text directly
  console.log('Strategy 1: Clicking text "Começar Minha História"...');
  try {
    await page.locator('text=Começar Minha História').first().click({ timeout: 5000 });
    console.log('✅ Clicked successfully!\n');
    await page.waitForTimeout(3000);
  } catch (e) {
    console.log('❌ Failed, trying strategy 2...\n');

    // Strategy 2: Click at button coordinates (centered, lower portion)
    console.log('Strategy 2: Clicking at estimated button coordinates...');
    const centerX = (viewport?.width || 1280) / 2;
    const buttonY = ((viewport?.height || 720) / 3) * 2; // Lower third

    console.log(`Clicking at (${centerX}, ${buttonY})`);
    await page.mouse.click(centerX, buttonY);
    await page.waitForTimeout(3000);
    console.log('✅ Clicked at coordinates\n');
  }

  await page.screenshot({ path: 'tests/reports/screenshots/final-02-after-click.png', fullPage: true });

  // Check what happened
  console.log('Checking current state...');
  const bodyText = await page.locator('body').textContent() || '';

  console.log('Page contains:');
  console.log(`  - "OCR": ${bodyText.includes('OCR') || bodyText.includes('ocr')}`);
  console.log(`  - "Camera": ${bodyText.toLowerCase().includes('camera') || bodyText.toLowerCase().includes('câmera')}`);
  console.log(`  - "Fotografar": ${bodyText.includes('Fotografar') || bodyText.includes('fotografar')}`);
  console.log(`  - "Receita": ${bodyText.includes('Receita') || bodyText.includes('receita')}`);
  console.log(`  - "Sua Jornada": ${bodyText.includes('Sua Jornada')}`);

  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'tests/reports/screenshots/final-03-final-state.png', fullPage: true });

  console.log('\n✅ Test complete - Check screenshots in tests/reports/screenshots/\n');
});
