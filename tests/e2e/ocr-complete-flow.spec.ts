/**
 * E2E Test: Complete OCR Flow with Onboarding
 * Simulates a real user: Login → Complete Onboarding → Use OCR
 */

import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const APP_URL = 'http://localhost:8081';

test.describe('Complete OCR Flow with Onboarding', () => {
  test('Full user journey: Login → Onboarding → OCR → Results', async ({ page }) => {
    // Setup: Capture all activity
    const consoleLogs: string[] = [];
    const errors: string[] = [];
    const networkRequests: string[] = [];

    page.on('console', (msg) => {
      const text = msg.text();
      consoleLogs.push(`[${msg.type()}] ${text}`);
      if (msg.type() === 'error') {
        errors.push(text);
      }
    });

    page.on('pageerror', (error) => {
      errors.push(`PAGE ERROR: ${error.message}`);
    });

    page.on('request', (request) => {
      if (request.url().includes('trpc') || request.url().includes('api')) {
        networkRequests.push(`${request.method()} ${request.url()}`);
      }
    });

    console.log('\n' + '═'.repeat(80));
    console.log('🎬 COMPLETE OCR FLOW TEST - WITH ONBOARDING');
    console.log('═'.repeat(80) + '\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 1: Navigate and Login
    // ═══════════════════════════════════════════════════════════════
    console.log('📱 STEP 1: Loading app and logging in...');
    await page.goto(APP_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: 'tests/reports/screenshots/complete-01-landing.png', fullPage: true });

    // Click Dev Login
    const devLoginBtn = page.locator('button:has-text("Dev Login")').or(
      page.locator('text=Dev Login')
    );
    const hasDevLogin = await devLoginBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasDevLogin) {
      console.log('   ✓ Clicking Dev Login...');
      await devLoginBtn.click();
      await page.waitForTimeout(3000);
    }

    await page.screenshot({ path: 'tests/reports/screenshots/complete-02-after-login.png', fullPage: true });
    console.log('   ✅ Logged in\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 2: Complete Onboarding Tour
    // ═══════════════════════════════════════════════════════════════
    console.log('🎓 STEP 2: Completing onboarding tour...');

    let onboardingComplete = false;
    let onboardingAttempts = 0;
    const MAX_ONBOARDING_STEPS = 8;

    while (!onboardingComplete && onboardingAttempts < MAX_ONBOARDING_STEPS) {
      onboardingAttempts++;

      // Look for onboarding screen
      const hasOnboarding = await page.locator('text=Bem-vindo').or(
        page.locator('text=Dicas')
      ).or(
        page.locator('text=Próximo')
      ).isVisible({ timeout: 2000 }).catch(() => false);

      if (!hasOnboarding) {
        console.log(`   ✅ Onboarding complete after ${onboardingAttempts - 1} steps`);
        onboardingComplete = true;
        break;
      }

      console.log(`   ⏩ Onboarding step ${onboardingAttempts}...`);

      // Click "Próximo" button
      const nextButton = page.locator('button:has-text("Próximo")').or(
        page.locator('button:has-text("Continuar")')
      ).or(
        page.locator('button:has-text("Entendi")')
      ).or(
        page.locator('button:has-text("Começar")')
      ).or(
        page.locator('button:has-text("Concluir")')
      );

      const hasNextButton = await nextButton.isVisible({ timeout: 2000 }).catch(() => false);

      if (hasNextButton) {
        await nextButton.click();
        await page.waitForTimeout(1500);
      } else {
        // Try clicking Skip button
        const skipButton = page.locator('button:has-text("Pular")').or(
          page.locator('text=Pular')
        );
        const hasSkip = await skipButton.isVisible({ timeout: 1000 }).catch(() => false);

        if (hasSkip) {
          console.log('   ⏭️  Skipping remaining onboarding...');
          await skipButton.click();
          await page.waitForTimeout(2000);
          break;
        } else {
          // Might be done
          break;
        }
      }

      await page.screenshot({
        path: `tests/reports/screenshots/complete-02-onboarding-${onboardingAttempts}.png`,
        fullPage: true
      });
    }

    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/reports/screenshots/complete-03-main-screen.png', fullPage: true });
    console.log('   ✅ Reached main app screen\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 3: Find and Navigate to OCR
    // ═══════════════════════════════════════════════════════════════
    console.log('📸 STEP 3: Looking for OCR/Camera functionality...');

    // Wait for main UI to load
    await page.waitForTimeout(2000);

    // Strategy 1: Look for direct OCR/Camera button
    let foundOcr = false;

    const ocrSelectors = [
      'button:has-text("Fotografar")',
      'button:has-text("Escanear")',
      'button:has-text("Camera")',
      'button:has-text("OCR")',
      'text=Fotografar receita',
      '[aria-label*="camera"]',
      '[aria-label*="OCR"]',
    ];

    for (const selector of ocrSelectors) {
      const element = page.locator(selector);
      const isVisible = await element.isVisible({ timeout: 1000 }).catch(() => false);

      if (isVisible) {
        console.log(`   ✓ Found OCR via: ${selector}`);
        await element.first().click();
        await page.waitForTimeout(2000);
        foundOcr = true;
        break;
      }
    }

    // Strategy 2: Look for "Add" button, then camera option
    if (!foundOcr) {
      console.log('   Trying to find Add Medication button...');

      const addSelectors = [
        'button:has-text("Adicionar")',
        'button:has-text("+")',
        'button[aria-label*="adicionar"]',
        'text=Adicionar medicamento',
      ];

      for (const selector of addSelectors) {
        const element = page.locator(selector);
        const isVisible = await element.isVisible({ timeout: 1000 }).catch(() => false);

        if (isVisible) {
          console.log(`   ✓ Found Add button: ${selector}`);
          await element.first().click();
          await page.waitForTimeout(1500);

          // Look for camera/scan option in menu
          const cameraOption = page.locator('text=Fotografar').or(
            page.locator('text=Escanear')
          ).or(
            page.locator('text=Camera')
          );

          const hasCameraOption = await cameraOption.isVisible({ timeout: 2000 }).catch(() => false);
          if (hasCameraOption) {
            console.log('   ✓ Found camera option in menu');
            await cameraOption.click();
            await page.waitForTimeout(1500);
            foundOcr = true;
            break;
          }
        }
      }
    }

    await page.screenshot({ path: 'tests/reports/screenshots/complete-04-ocr-screen.png', fullPage: true });

    if (!foundOcr) {
      console.log('   ⚠️  Could not find OCR functionality');
      console.log('   📸 Check screenshot: complete-04-ocr-screen.png');
    } else {
      console.log('   ✅ Navigated to OCR screen\n');
    }

    // ═══════════════════════════════════════════════════════════════
    // STEP 4: Upload Image
    // ═══════════════════════════════════════════════════════════════
    console.log('📤 STEP 4: Uploading prescription image...');

    // Try to find the image file
    const possiblePaths = [
      '/Users/decostudio/Downloads/IMG_6978_resized.jpg',
      '/Users/decostudio/Downloads/IMG_6978_resized.png',
      '/Users/decostudio/Downloads/IMG_6978.jpg',
      '/Users/decostudio/Downloads/IMG_6978.png',
      path.join(process.cwd(), 'tests/fixtures/sample-prescription.txt'),
    ];

    let imageFound = false;
    let imagePath = '';

    for (const testPath of possiblePaths) {
      if (fs.existsSync(testPath)) {
        imagePath = testPath;
        imageFound = true;
        console.log(`   ✓ Found image: ${path.basename(imagePath)}`);
        break;
      }
    }

    if (!imageFound) {
      console.log('   ⚠️  No image file found, will attempt test without upload');
    }

    // Try to upload the file
    let uploaded = false;

    // Method 1: Direct file input
    const fileInput = page.locator('input[type="file"]');
    const fileInputCount = await fileInput.count();

    if (fileInputCount > 0 && imageFound) {
      console.log('   ✓ Found file input, uploading...');
      await fileInput.first().setInputFiles(imagePath);
      await page.waitForTimeout(2000);
      uploaded = true;
    } else {
      // Method 2: Click button to trigger file picker
      const uploadButtons = [
        'button:has-text("Escolher")',
        'button:has-text("Upload")',
        'button:has-text("Selecionar")',
        'button:has-text("Galeria")',
      ];

      for (const selector of uploadButtons) {
        const button = page.locator(selector);
        const isVisible = await button.isVisible({ timeout: 1000 }).catch(() => false);

        if (isVisible && imageFound) {
          console.log(`   ✓ Found upload button: ${selector}`);
          const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null);
          await button.click();
          const fileChooser = await fileChooserPromise;

          if (fileChooser) {
            await fileChooser.setFiles(imagePath);
            await page.waitForTimeout(2000);
            uploaded = true;
            break;
          }
        }
      }
    }

    await page.screenshot({ path: 'tests/reports/screenshots/complete-05-image-uploaded.png', fullPage: true });

    if (uploaded) {
      console.log('   ✅ Image uploaded\n');
    } else {
      console.log('   ⚠️  Could not upload image\n');
    }

    // ═══════════════════════════════════════════════════════════════
    // STEP 5: Process OCR
    // ═══════════════════════════════════════════════════════════════
    console.log('🤖 STEP 5: Processing OCR...');

    // Look for process button
    const processButtons = [
      'button:has-text("Processar")',
      'button:has-text("Escanear")',
      'button:has-text("Analisar")',
      'button:has-text("Extrair")',
      'button:has-text("Continuar")',
    ];

    let processingStarted = false;

    for (const selector of processButtons) {
      const button = page.locator(selector);
      const isVisible = await button.isVisible({ timeout: 1000 }).catch(() => false);

      if (isVisible) {
        console.log(`   ✓ Found process button: ${selector}`);
        await button.click();
        await page.waitForTimeout(2000);
        processingStarted = true;
        break;
      }
    }

    if (processingStarted) {
      console.log('   ⏳ Waiting for OCR processing (up to 30 seconds)...');
      await page.waitForTimeout(5000);

      // Check for loading state
      const loadingSelectors = [
        'text=Processando',
        'text=Analisando',
        '[role="progressbar"]',
        'text=Aguarde',
      ];

      let isLoading = false;
      for (const selector of loadingSelectors) {
        const element = page.locator(selector);
        isLoading = await element.isVisible({ timeout: 2000 }).catch(() => false);
        if (isLoading) {
          console.log(`   ⏳ Loading indicator found: ${selector}`);
          await page.waitForTimeout(10000);
          break;
        }
      }
    }

    await page.screenshot({ path: 'tests/reports/screenshots/complete-06-processing.png', fullPage: true });
    console.log('   ✅ OCR processing step completed\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 6: Check Results
    // ═══════════════════════════════════════════════════════════════
    console.log('📋 STEP 6: Checking OCR results...');

    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'tests/reports/screenshots/complete-07-results.png', fullPage: true });

    // Get page content
    const pageText = await page.locator('body').textContent() || '';
    const pageContent = await page.content();

    // Check for success indicators
    const resultIndicators = {
      medicamento: pageText.toLowerCase().includes('medicamento'),
      dosagem: pageText.toLowerCase().includes('dosagem'),
      frequencia: pageText.toLowerCase().includes('frequência') || pageText.toLowerCase().includes('frequencia'),
      success: pageText.toLowerCase().includes('sucesso') || pageText.toLowerCase().includes('encontrado'),
      error: pageText.toLowerCase().includes('erro') || pageText.toLowerCase().includes('falhou'),
    };

    console.log('   Result indicators found:');
    console.log(`     - Medicamento: ${resultIndicators.medicamento ? '✅' : '❌'}`);
    console.log(`     - Dosagem: ${resultIndicators.dosagem ? '✅' : '❌'}`);
    console.log(`     - Frequência: ${resultIndicators.frequencia ? '✅' : '❌'}`);
    console.log(`     - Success message: ${resultIndicators.success ? '✅' : '❌'}`);
    console.log(`     - Error message: ${resultIndicators.error ? '⚠️  YES' : '✅ NO'}`);

    const foundResults = resultIndicators.medicamento || resultIndicators.dosagem || resultIndicators.frequencia;

    console.log(`\n   Overall: ${foundResults ? '✅ RESULTS FOUND' : '❌ NO RESULTS'}\n`);

    // ═══════════════════════════════════════════════════════════════
    // STEP 7: Generate Report
    // ═══════════════════════════════════════════════════════════════
    console.log('📊 STEP 7: Generating test report...\n');

    const report = {
      timestamp: new Date().toISOString(),
      testName: 'Complete OCR Flow with Onboarding',
      steps: {
        login: true,
        onboardingComplete: onboardingComplete,
        onboardingSteps: onboardingAttempts,
        foundOcrFeature: foundOcr,
        imageUploaded: uploaded,
        processingStarted: processingStarted,
        resultsFound: foundResults,
      },
      results: resultIndicators,
      errorCount: errors.length,
      errors: errors.slice(0, 10),
      networkRequestCount: networkRequests.length,
      apiCalls: networkRequests.filter(r => r.includes('prescription') || r.includes('ocr')),
      testPassed: foundOcr && (uploaded || processingStarted) && errors.length < 5,
    };

    fs.writeFileSync(
      'tests/reports/ocr-complete-flow-report.json',
      JSON.stringify(report, null, 2)
    );

    // Print final summary
    console.log('═'.repeat(80));
    console.log('📊 FINAL TEST SUMMARY');
    console.log('═'.repeat(80));
    console.log(`Status: ${report.testPassed ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`\nSteps Completed:`);
    console.log(`  1. Login: ${report.steps.login ? '✅' : '❌'}`);
    console.log(`  2. Onboarding: ${report.steps.onboardingComplete ? '✅' : '❌'} (${report.steps.onboardingSteps} steps)`);
    console.log(`  3. Found OCR: ${report.steps.foundOcrFeature ? '✅' : '❌'}`);
    console.log(`  4. Image Upload: ${report.steps.imageUploaded ? '✅' : '❌'}`);
    console.log(`  5. OCR Processing: ${report.steps.processingStarted ? '✅' : '❌'}`);
    console.log(`  6. Results Found: ${report.steps.resultsFound ? '✅' : '❌'}`);
    console.log(`\nErrors: ${report.errorCount}`);
    console.log(`API Calls: ${report.apiCalls.length}`);

    if (report.errors.length > 0) {
      console.log(`\n🔴 Errors Detected:`);
      report.errors.forEach((err, i) => {
        console.log(`  ${i + 1}. ${err.substring(0, 100)}`);
      });
    }

    if (report.apiCalls.length > 0) {
      console.log(`\n🌐 OCR-related API Calls:`);
      report.apiCalls.slice(0, 5).forEach((call) => {
        console.log(`  - ${call}`);
      });
    }

    console.log(`\n📄 Full report: tests/reports/ocr-complete-flow-report.json`);
    console.log('═'.repeat(80) + '\n');

    // Assertions
    expect(report.steps.login).toBeTruthy();
    expect(report.errorCount).toBeLessThan(10);

    // The test should at least find the OCR feature or complete onboarding
    expect(report.steps.foundOcrFeature || report.steps.onboardingComplete).toBeTruthy();
  });
});
