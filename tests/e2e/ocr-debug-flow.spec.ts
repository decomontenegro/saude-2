/**
 * E2E Test: OCR Debug Flow
 * Ultra-detailed test with force clicks and debugging
 */

import { test, expect } from '@playwright/test';

const APP_URL = 'http://localhost:8081';

test.describe('OCR Debug Flow', () => {
  test('Debug OCR flow step by step', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', (msg) => {
      const text = msg.text();
      if (msg.type() === 'error') {
        errors.push(text);
        console.log(`[CONSOLE ERROR] ${text}`);
      }
    });

    page.on('pageerror', (error) => {
      errors.push(`PAGE ERROR: ${error.message}`);
      console.log(`[PAGE ERROR] ${error.message}`);
    });

    console.log('\n' + '═'.repeat(80));
    console.log('🔍 OCR DEBUG FLOW TEST');
    console.log('═'.repeat(80) + '\n');

    // STEP 1: Load and Login
    console.log('STEP 1: Loading app...');
    await page.goto(APP_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'tests/reports/screenshots/debug-01-landing.png', fullPage: true });

    // Click Dev Login
    const devLoginBtn = page.locator('button:has-text("Dev Login")');
    const hasDevLogin = await devLoginBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasDevLogin) {
      console.log('   Clicking Dev Login...');
      await devLoginBtn.click({ force: true });
      await page.waitForTimeout(3000);
    }

    await page.screenshot({ path: 'tests/reports/screenshots/debug-02-after-login.png', fullPage: true });
    console.log('   ✅ Step 1 complete\n');

    // STEP 2: Handle Onboarding - FORCE CLICKS
    console.log('STEP 2: Handling onboarding (with force)...');

    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(1000);

      // Check if onboarding is still showing
      const onboardingTitle = await page.locator('text=Bem-vindo').or(
        page.locator('text=Health Med')
      ).isVisible({ timeout: 1000 }).catch(() => false);

      const proximoButton = page.locator('button:has-text("Próximo")');
      const hasProximo = await proximoButton.isVisible({ timeout: 1000 }).catch(() => false);

      if (!hasProximo && !onboardingTitle) {
        console.log(`   ✅ Onboarding completed after ${i} iterations`);
        break;
      }

      console.log(`   Click ${i + 1}: Looking for Próximo button...`);

      if (hasProximo) {
        console.log(`   Found Próximo, clicking with force...`);
        try {
          await proximoButton.click({ force: true, timeout: 5000 });
        } catch (e) {
          console.log(`   Could not click, trying alternative method...`);
          // Try pressing Enter
          await page.keyboard.press('Enter');
        }
        await page.waitForTimeout(1500);
      } else {
        // Try looking for other completion buttons
        const altButtons = [
          'button:has-text("Começar")',
          'button:has-text("Entendi")',
          'button:has-text("Continuar")',
          'button:has-text("Concluir")',
          'button:has-text("Pular")',
        ];

        let clicked = false;
        for (const selector of altButtons) {
          const btn = page.locator(selector);
          const isVisible = await btn.isVisible({ timeout: 500 }).catch(() => false);
          if (isVisible) {
            console.log(`   Found button: ${selector}, clicking...`);
            await btn.click({ force: true });
            clicked = true;
            await page.waitForTimeout(1500);
            break;
          }
        }

        if (!clicked) {
          console.log(`   No more buttons found, assuming onboarding complete`);
          break;
        }
      }

      await page.screenshot({
        path: `tests/reports/screenshots/debug-02-onboarding-${i}.png`,
        fullPage: true
      });
    }

    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/reports/screenshots/debug-03-after-onboarding.png', fullPage: true });
    console.log('   ✅ Step 2 complete\n');

    // STEP 3: Check what's on screen now
    console.log('STEP 3: Analyzing current screen...');
    const bodyText = await page.locator('body').textContent() || '';

    console.log('   Screen contains:');
    console.log(`     - "Medicamento": ${bodyText.includes('Medicamento') || bodyText.includes('medicamento')}`);
    console.log(`     - "Adicionar": ${bodyText.includes('Adicionar') || bodyText.includes('adicionar')}`);
    console.log(`     - "Fotografar": ${bodyText.includes('Fotografar') || bodyText.includes('fotografar')}`);
    console.log(`     - "Planner": ${bodyText.includes('Planner') || bodyText.includes('planner')}`);
    console.log(`     - "Home": ${bodyText.includes('Home') || bodyText.includes('Início')}`);
    console.log('');

    // STEP 4: Look for ANY clickable elements
    console.log('STEP 4: Finding clickable elements...');

    // Get all buttons
    const allButtons = await page.locator('button').all();
    console.log(`   Found ${allButtons.length} buttons on page`);

    for (let i = 0; i < Math.min(allButtons.length, 15); i++) {
      const button = allButtons[i];
      const text = await button.textContent().catch(() => '');
      const ariaLabel = await button.getAttribute('aria-label').catch(() => '');
      const isVisible = await button.isVisible().catch(() => false);

      if (isVisible && (text || ariaLabel)) {
        console.log(`   Button ${i + 1}: "${text || ariaLabel}" (visible: ${isVisible})`);
      }
    }

    console.log('');

    // STEP 5: Try to find navigation or tabs
    console.log('STEP 5: Looking for navigation/tabs...');

    const navElements = await page.locator('[role="navigation"], nav, [role="tablist"]').all();
    console.log(`   Found ${navElements.length} navigation elements`);

    // Look for bottom tab bar
    const bottomTabs = page.locator('button').filter({ hasText: /Home|Histórico|Perfil|Medicamento/i });
    const tabCount = await bottomTabs.count();
    console.log(`   Found ${tabCount} bottom tab buttons`);

    if (tabCount > 0) {
      for (let i = 0; i < tabCount; i++) {
        const tab = bottomTabs.nth(i);
        const text = await tab.textContent();
        console.log(`     Tab ${i + 1}: ${text}`);
      }
    }

    await page.screenshot({ path: 'tests/reports/screenshots/debug-04-nav-analysis.png', fullPage: true });
    console.log('   ✅ Step 5 complete\n');

    // STEP 6: Look for Add or Camera functionality anywhere
    console.log('STEP 6: Searching for OCR/Camera/Add buttons...');

    const searchTerms = [
      'Adicionar',
      'adicionar',
      '+',
      'Fotografar',
      'fotografar',
      'Camera',
      'camera',
      'Escanear',
      'escanear',
      'OCR',
      'receita',
      'Receita'
    ];

    for (const term of searchTerms) {
      const elements = page.locator(`text=${term}`);
      const count = await elements.count();
      if (count > 0) {
        console.log(`   ✓ Found "${term}" (${count} occurrences)`);

        // Try to click the first one if it's in a button
        const inButton = elements.locator('..').filter({ has: page.locator('button') });
        const buttonCount = await inButton.count();
        if (buttonCount > 0) {
          console.log(`     -> ${buttonCount} in buttons, attempting click...`);
          try {
            await inButton.first().click({ force: true, timeout: 5000 });
            await page.waitForTimeout(2000);
            await page.screenshot({
              path: `tests/reports/screenshots/debug-05-clicked-${term}.png`,
              fullPage: true
            });
            console.log(`     ✅ Clicked successfully`);
            break;
          } catch (e) {
            console.log(`     ❌ Click failed: ${e}`);
          }
        }
      }
    }

    console.log('   ✅ Step 6 complete\n');

    // STEP 7: Final state
    console.log('STEP 7: Final state analysis...');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/reports/screenshots/debug-07-final-state.png', fullPage: true });

    const finalBodyText = await page.locator('body').textContent() || '';
    const report = {
      timestamp: new Date().toISOString(),
      errors: errors,
      errorCount: errors.length,
      finalScreenContains: {
        onboarding: finalBodyText.includes('Bem-vindo'),
        medicamento: finalBodyText.includes('Medicamento') || finalBodyText.includes('medicamento'),
        adicionar: finalBodyText.includes('Adicionar') || finalBodyText.includes('adicionar'),
        fotografar: finalBodyText.includes('Fotografar') || finalBodyText.includes('fotografar'),
        home: finalBodyText.includes('Home') || finalBodyText.includes('Início'),
      }
    };

    console.log('   Final screen state:');
    Object.entries(report.finalScreenContains).forEach(([key, value]) => {
      console.log(`     - ${key}: ${value ? '✅' : '❌'}`);
    });

    console.log('');
    console.log('═'.repeat(80));
    console.log(`Total Errors: ${errors.length}`);
    console.log('═'.repeat(80) + '\n');

    // Save report
    const fs = require('fs');
    fs.writeFileSync(
      'tests/reports/ocr-debug-report.json',
      JSON.stringify(report, null, 2)
    );

    expect(errors.length).toBeLessThan(10);
  });
});
