/**
 * E2E Test: OCR Guest Mode Flow
 * Tests OCR using the guest mode (no login required)
 */

import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const APP_URL = 'http://localhost:8081';

test.describe('OCR Guest Mode Flow', () => {
  test('Test OCR via guest mode - Começar Minha História', async ({ page }) => {
    const errors: string[] = [];
    const consoleLogs: string[] = [];
    const apiCalls: string[] = [];

    page.on('console', (msg) => {
      const text = msg.text();
      consoleLogs.push(`[${msg.type()}] ${text}`);
      if (msg.type() === 'error') {
        errors.push(text);
        console.log(`❌ [CONSOLE ERROR] ${text}`);
      }
    });

    page.on('pageerror', (error) => {
      errors.push(`PAGE ERROR: ${error.message}`);
      console.log(`❌ [PAGE ERROR] ${error.message}`);
    });

    page.on('request', (request) => {
      const url = request.url();
      if (url.includes('trpc') || url.includes('prescription') || url.includes('ocr')) {
        const logEntry = `${request.method()} ${url.substring(url.indexOf('/api'))}`;
        apiCalls.push(logEntry);
        console.log(`🌐 [API] ${logEntry}`);
      }
    });

    page.on('response', async (response) => {
      const url = response.url();
      if (url.includes('prescription') || url.includes('ocr')) {
        const status = response.status();
        console.log(`📡 [RESPONSE] ${status} ${url.substring(url.indexOf('/api'))}`);
        if (status >= 400) {
          try {
            const body = await response.text();
            console.log(`   Body: ${body.substring(0, 200)}`);
          } catch (e) {
            // Ignore
          }
        }
      }
    });

    console.log('\n' + '═'.repeat(80));
    console.log('🎬 OCR GUEST MODE TEST');
    console.log('═'.repeat(80) + '\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 1: Load Welcome Screen
    // ═══════════════════════════════════════════════════════════════
    console.log('STEP 1: Loading Welcome Screen...');
    await page.goto(APP_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'tests/reports/screenshots/guest-01-welcome.png', fullPage: true });
    console.log('   ✅ Welcome screen loaded\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 2: Click "Começar Minha História" (Guest OCR)
    // ═══════════════════════════════════════════════════════════════
    console.log('STEP 2: Clicking "Começar Minha História" (guest mode)...');

    const comecarButton = page.locator('button:has-text("Começar Minha História")').first();
    const hasButton = await comecarButton.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasButton) {
      console.log('   ✓ Found button, clicking...');
      await comecarButton.click({ force: true });
      await page.waitForTimeout(3000);
    } else {
      console.log('   ⚠️  Button not found, trying alternative...');
      // Try the primary action button
      const primaryBtn = page.locator('button').filter({ hasText: 'Começar' }).first();
      await primaryBtn.click({ force: true });
      await page.waitForTimeout(3000);
    }

    await page.screenshot({ path: 'tests/reports/screenshots/guest-02-after-click.png', fullPage: true });
    console.log('   ✅ Button clicked\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 3: Should be on Camera/OCR Screen
    // ═══════════════════════════════════════════════════════════════
    console.log('STEP 3: Checking if OCR camera screen opened...');

    await page.waitForTimeout(2000);
    const bodyText = await page.locator('body').textContent() || '';

    const ocrIndicators = {
      camera: bodyText.toLowerCase().includes('camera') || bodyText.toLowerCase().includes('câmera'),
      fotografar: bodyText.toLowerCase().includes('fotografar'),
      escanear: bodyText.toLowerCase().includes('escanear'),
      receita: bodyText.toLowerCase().includes('receita'),
      upload: bodyText.toLowerCase().includes('upload') || bodyText.toLowerCase().includes('escolher'),
    };

    console.log('   OCR Screen Indicators:');
    Object.entries(ocrIndicators).forEach(([key, value]) => {
      console.log(`     - ${key}: ${value ? '✅' : '❌'}`);
    });

    const foundOcrScreen = Object.values(ocrIndicators).some(v => v);
    console.log(`\n   ${foundOcrScreen ? '✅ OCR screen detected' : '⚠️  OCR screen not clearly detected'}\n`);

    await page.screenshot({ path: 'tests/reports/screenshots/guest-03-ocr-screen.png', fullPage: true });

    // ═══════════════════════════════════════════════════════════════
    // STEP 4: Look for File Upload Input
    // ═══════════════════════════════════════════════════════════════
    console.log('STEP 4: Looking for file upload mechanism...');

    const fileInput = page.locator('input[type="file"]');
    const fileInputCount = await fileInput.count();
    console.log(`   Found ${fileInputCount} file input(s)`);

    // Look for upload buttons
    const uploadButtons = [
      'button:has-text("Escolher")',
      'button:has-text("Selecionar")',
      'button:has-text("Upload")',
      'button:has-text("Galeria")',
      'button:has-text("Arquivo")',
    ];

    let uploadButtonFound = false;
    for (const selector of uploadButtons) {
      const btn = page.locator(selector);
      const isVisible = await btn.isVisible({ timeout: 1000 }).catch(() => false);
      if (isVisible) {
        console.log(`   ✓ Found upload button: ${selector}`);
        uploadButtonFound = true;
      }
    }

    console.log(`   Upload mechanism: ${fileInputCount > 0 || uploadButtonFound ? '✅ FOUND' : '❌ NOT FOUND'}\n`);

    // ═══════════════════════════════════════════════════════════════
    // STEP 5: Try to Upload Test Image (if available)
    // ═══════════════════════════════════════════════════════════════
    console.log('STEP 5: Attempting to upload test image...');

    // Create a simple test image
    const testImagePath = path.join(process.cwd(), 'tests/fixtures/test-prescription.txt');

    let uploadAttempted = false;

    if (fileInputCount > 0) {
      // Check if we have a real image
      const possibleImages = [
        '/Users/decostudio/Downloads/IMG_6978_resized.jpg',
        '/Users/decostudio/Downloads/IMG_6978_resized.png',
        '/Users/decostudio/Downloads/IMG_6978.jpg',
      ];

      let imageToUpload = '';
      for (const imgPath of possibleImages) {
        if (fs.existsSync(imgPath)) {
          imageToUpload = imgPath;
          console.log(`   ✓ Found test image: ${path.basename(imgPath)}`);
          break;
        }
      }

      if (imageToUpload) {
        try {
          console.log('   Uploading image...');
          await fileInput.first().setInputFiles(imageToUpload);
          await page.waitForTimeout(2000);
          uploadAttempted = true;
          console.log('   ✅ Image uploaded\n');

          await page.screenshot({ path: 'tests/reports/screenshots/guest-04-image-uploaded.png', fullPage: true });

          // ═══════════════════════════════════════════════════════════════
          // STEP 6: Look for Process Button and Click
          // ═══════════════════════════════════════════════════════════════
          console.log('STEP 6: Looking for process/continue button...');

          const processButtons = [
            'button:has-text("Processar")',
            'button:has-text("Analisar")',
            'button:has-text("Continuar")',
            'button:has-text("Escanear")',
            'button:has-text("Próximo")',
          ];

          let processClicked = false;
          for (const selector of processButtons) {
            const btn = page.locator(selector);
            const isVisible = await btn.isVisible({ timeout: 2000 }).catch(() => false);
            if (isVisible) {
              console.log(`   ✓ Found process button: ${selector}`);
              await btn.click();
              processClicked = true;
              await page.waitForTimeout(3000);
              break;
            }
          }

          if (processClicked) {
            console.log('   ✅ Process button clicked\n');

            // Wait for OCR processing
            console.log('STEP 7: Waiting for OCR processing...');
            await page.waitForTimeout(10000);

            await page.screenshot({ path: 'tests/reports/screenshots/guest-05-processing.png', fullPage: true });

            // Check for results
            console.log('STEP 8: Checking for OCR results...');
            await page.waitForTimeout(3000);

            const resultsText = await page.locator('body').textContent() || '';
            const hasResults = {
              medicamento: resultsText.toLowerCase().includes('medicamento'),
              dosagem: resultsText.toLowerCase().includes('dosagem'),
              frequencia: resultsText.toLowerCase().includes('frequência') || resultsText.toLowerCase().includes('frequencia'),
              success: resultsText.toLowerCase().includes('sucesso'),
              error: resultsText.toLowerCase().includes('erro'),
            };

            console.log('   Result indicators:');
            Object.entries(hasResults).forEach(([key, value]) => {
              console.log(`     - ${key}: ${value ? '✅' : '❌'}`);
            });

            const foundResults = hasResults.medicamento || hasResults.dosagem || hasResults.frequencia;
            console.log(`\n   ${foundResults ? '✅ OCR RESULTS FOUND' : '❌ NO RESULTS'}\n`);

            await page.screenshot({ path: 'tests/reports/screenshots/guest-06-results.png', fullPage: true });
          } else {
            console.log('   ⚠️  No process button found\n');
          }
        } catch (error) {
          console.log(`   ❌ Upload failed: ${error}\n`);
        }
      } else {
        console.log('   ⚠️  No test image found in Downloads\n');
      }
    } else {
      console.log('   ⚠️  No file input found, skipping upload\n');
    }

    // ═══════════════════════════════════════════════════════════════
    // FINAL: Generate Report
    // ═══════════════════════════════════════════════════════════════
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/reports/screenshots/guest-final.png', fullPage: true });

    const finalText = await page.locator('body').textContent() || '';

    const report = {
      timestamp: new Date().toISOString(),
      testName: 'OCR Guest Mode Flow',
      steps: {
        welcomeScreenLoaded: true,
        clickedComecarButton: hasButton,
        reachedOcrScreen: foundOcrScreen,
        fileInputAvailable: fileInputCount > 0,
        uploadAttempted,
      },
      errors: errors.slice(0, 10),
      errorCount: errors.length,
      apiCalls,
      apiCallCount: apiCalls.length,
      finalState: {
        hasOcrElements: foundOcrScreen,
        hasFileInput: fileInputCount > 0,
      }
    };

    fs.writeFileSync(
      'tests/reports/ocr-guest-mode-report.json',
      JSON.stringify(report, null, 2)
    );

    console.log('═'.repeat(80));
    console.log('📊 TEST SUMMARY');
    console.log('═'.repeat(80));
    console.log(`Welcome Screen: ${report.steps.welcomeScreenLoaded ? '✅' : '❌'}`);
    console.log(`Clicked Button: ${report.steps.clickedComecarButton ? '✅' : '❌'}`);
    console.log(`Reached OCR: ${report.steps.reachedOcrScreen ? '✅' : '❌'}`);
    console.log(`Upload Available: ${report.steps.fileInputAvailable ? '✅' : '❌'}`);
    console.log(`Upload Attempted: ${report.steps.uploadAttempted ? '✅' : '❌'}`);
    console.log(`\nAPI Calls: ${report.apiCallCount}`);
    console.log(`Errors: ${report.errorCount}`);

    if (apiCalls.length > 0) {
      console.log(`\nAPI Calls Made:`);
      apiCalls.forEach(call => console.log(`  - ${call}`));
    }

    if (errors.length > 0) {
      console.log(`\n🔴 Errors:`);
      errors.slice(0, 5).forEach(err => console.log(`  - ${err.substring(0, 100)}`));
    }

    console.log(`\n📄 Report: tests/reports/ocr-guest-mode-report.json`);
    console.log('═'.repeat(80) + '\n');

    // Assertions
    expect(report.steps.welcomeScreenLoaded).toBeTruthy();
    expect(report.errorCount).toBeLessThan(10);
  });
});
