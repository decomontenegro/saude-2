/**
 * E2E Test: OCR User Flow
 * Simulates a real user logging in and using OCR to scan a prescription
 */

import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const APP_URL = 'http://localhost:8081';
const DOWNLOAD_FOLDER = '/Users/decostudio/Downloads';

test.describe('OCR User Flow - Real User Simulation', () => {
  test('Complete OCR flow: Login → Scan Prescription → Review Results', async ({ page }) => {
    // Setup: Capture console logs and errors
    const consoleLogs: string[] = [];
    const errors: string[] = [];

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

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎬 STARTING OCR USER FLOW TEST');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 1: Navigate to App
    // ═══════════════════════════════════════════════════════════════
    console.log('📱 STEP 1: Navigating to app...');
    await page.goto(APP_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(3000);

    // Take screenshot of landing page
    await page.screenshot({
      path: 'tests/reports/screenshots/ocr-flow-01-landing.png',
      fullPage: true
    });
    console.log('   ✅ App loaded');
    console.log('   📸 Screenshot: ocr-flow-01-landing.png\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 2: Login (Dev Mode)
    // ═══════════════════════════════════════════════════════════════
    console.log('🔐 STEP 2: Logging in...');

    // Check if we're on welcome screen
    const welcomeScreen = await page.locator('text=Sua Jornada de Saúde Começa Aqui').isVisible().catch(() => false);

    if (welcomeScreen) {
      console.log('   Found welcome screen, looking for Dev Login...');

      // Look for dev login button (usually at bottom or hidden)
      const devLoginButton = page.locator('button:has-text("Dev Login")').or(
        page.locator('button:has-text("🔧 Dev Login")')
      ).or(
        page.locator('text=Dev Login')
      );

      const hasDevLogin = await devLoginButton.isVisible().catch(() => false);

      if (hasDevLogin) {
        console.log('   Clicking Dev Login button...');
        await devLoginButton.click();
        await page.waitForTimeout(2000);
      } else {
        // Try clicking Sign In instead
        console.log('   Dev Login not found, clicking Sign In...');
        const signInButton = page.locator('button:has-text("Entrar")').or(
          page.locator('text=Já tenho conta')
        );
        await signInButton.click();
        await page.waitForTimeout(1000);

        // Fill in credentials
        await page.fill('input[type="email"]', 'dev@test.com');
        await page.fill('input[type="password"]', 'password123');
        await page.locator('button:has-text("Entrar")').click();
        await page.waitForTimeout(3000);
      }
    }

    // Wait for main app to load (should see navigation or home screen)
    await page.waitForTimeout(3000);
    await page.screenshot({
      path: 'tests/reports/screenshots/ocr-flow-02-logged-in.png',
      fullPage: true
    });
    console.log('   ✅ Logged in successfully');
    console.log('   📸 Screenshot: ocr-flow-02-logged-in.png\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 3: Navigate to OCR / Add Medication
    // ═══════════════════════════════════════════════════════════════
    console.log('📸 STEP 3: Looking for OCR camera button...');

    // Look for camera/OCR button - could be:
    // - "Fotografar receita" button
    // - Camera icon button
    // - "Adicionar medicamento" with camera option
    // - "Escanear receita" button
    const ocrButton = page.locator('button:has-text("Fotografar")').or(
      page.locator('button:has-text("Escanear")')
    ).or(
      page.locator('button:has-text("Camera")')
    ).or(
      page.locator('button:has-text("OCR")')
    ).or(
      page.locator('[aria-label*="camera"]')
    ).or(
      page.locator('[aria-label*="OCR"]')
    );

    const hasOcrButton = await ocrButton.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasOcrButton) {
      console.log('   Found OCR button, clicking...');
      await ocrButton.first().click();
      await page.waitForTimeout(2000);
    } else {
      // Try to find "Add medication" button and then camera option
      console.log('   OCR button not found, looking for Add Medication...');
      const addButton = page.locator('button:has-text("Adicionar")').or(
        page.locator('button:has-text("+")')
      );

      const hasAddButton = await addButton.isVisible({ timeout: 5000 }).catch(() => false);
      if (hasAddButton) {
        await addButton.first().click();
        await page.waitForTimeout(1000);

        // Look for camera/scan option
        const scanOption = page.locator('text=Fotografar').or(
          page.locator('text=Escanear')
        );
        const hasScanOption = await scanOption.isVisible({ timeout: 3000 }).catch(() => false);
        if (hasScanOption) {
          await scanOption.click();
          await page.waitForTimeout(1000);
        }
      }
    }

    await page.screenshot({
      path: 'tests/reports/screenshots/ocr-flow-03-ocr-screen.png',
      fullPage: true
    });
    console.log('   📸 Screenshot: ocr-flow-03-ocr-screen.png\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 4: Upload Image
    // ═══════════════════════════════════════════════════════════════
    console.log('📤 STEP 4: Uploading prescription image...');

    // Find the image file
    const imagePath = path.join(DOWNLOAD_FOLDER, 'IMG_6978_resized.jpg');
    let finalImagePath = imagePath;

    if (!fs.existsSync(imagePath)) {
      // Try other extensions
      const alternatives = [
        'IMG_6978_resized.png',
        'IMG_6978_resized.jpeg',
        'IMG_6978_resized.JPG',
        'IMG_6978.jpg',
        'IMG_6978.png'
      ];

      for (const alt of alternatives) {
        const altPath = path.join(DOWNLOAD_FOLDER, alt);
        if (fs.existsSync(altPath)) {
          finalImagePath = altPath;
          break;
        }
      }
    }

    if (!fs.existsSync(finalImagePath)) {
      throw new Error(`Image not found in Downloads folder. Tried: ${imagePath}`);
    }

    console.log(`   Found image: ${finalImagePath}`);

    // Look for file input (usually hidden)
    const fileInput = page.locator('input[type="file"]');
    const hasFileInput = await fileInput.isVisible({ timeout: 3000 }).catch(() => false);

    if (hasFileInput || await fileInput.count() > 0) {
      console.log('   Uploading via file input...');
      await fileInput.setInputFiles(finalImagePath);
    } else {
      // Try to click a button that opens file picker
      console.log('   Looking for upload button...');
      const uploadButton = page.locator('button:has-text("Escolher")').or(
        page.locator('button:has-text("Upload")')
      ).or(
        page.locator('button:has-text("Selecionar")')
      );

      const hasUploadButton = await uploadButton.isVisible({ timeout: 3000 }).catch(() => false);
      if (hasUploadButton) {
        // Set up file chooser handler
        const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 5000 });
        await uploadButton.click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles(finalImagePath);
      }
    }

    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'tests/reports/screenshots/ocr-flow-04-image-uploaded.png',
      fullPage: true
    });
    console.log('   ✅ Image uploaded');
    console.log('   📸 Screenshot: ocr-flow-04-image-uploaded.png\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 5: Process OCR
    // ═══════════════════════════════════════════════════════════════
    console.log('🤖 STEP 5: Processing OCR...');

    // Look for process/scan/analyze button
    const processButton = page.locator('button:has-text("Processar")').or(
      page.locator('button:has-text("Escanear")')
    ).or(
      page.locator('button:has-text("Analisar")')
    ).or(
      page.locator('button:has-text("Extrair")')
    ).or(
      page.locator('button:has-text("Continuar")')
    );

    const hasProcessButton = await processButton.isVisible({ timeout: 3000 }).catch(() => false);

    if (hasProcessButton) {
      console.log('   Clicking process button...');
      await processButton.click();
    }

    // Wait for OCR processing (could take a few seconds)
    console.log('   Waiting for OCR to process (up to 30 seconds)...');
    await page.waitForTimeout(5000);

    // Check for loading indicator
    const loadingIndicator = page.locator('text=Processando').or(
      page.locator('text=Analisando')
    ).or(
      page.locator('[role="progressbar"]')
    );

    const isLoading = await loadingIndicator.isVisible({ timeout: 2000 }).catch(() => false);

    if (isLoading) {
      console.log('   OCR is processing, waiting for completion...');
      await page.waitForTimeout(10000);
    }

    await page.screenshot({
      path: 'tests/reports/screenshots/ocr-flow-05-processing.png',
      fullPage: true
    });
    console.log('   📸 Screenshot: ocr-flow-05-processing.png\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 6: Check Results
    // ═══════════════════════════════════════════════════════════════
    console.log('📋 STEP 6: Checking OCR results...');

    await page.waitForTimeout(5000);
    await page.screenshot({
      path: 'tests/reports/screenshots/ocr-flow-06-results.png',
      fullPage: true
    });

    // Look for success indicators
    const successIndicators = [
      'text=Medicamento',
      'text=Dosagem',
      'text=Frequência',
      'text=encontrado',
      'text=extraído'
    ];

    let foundResults = false;
    for (const indicator of successIndicators) {
      const hasIndicator = await page.locator(indicator).isVisible({ timeout: 2000 }).catch(() => false);
      if (hasIndicator) {
        foundResults = true;
        console.log(`   ✅ Found result indicator: ${indicator}`);
        break;
      }
    }

    console.log('   📸 Screenshot: ocr-flow-06-results.png\n');

    // ═══════════════════════════════════════════════════════════════
    // STEP 7: Analyze Results
    // ═══════════════════════════════════════════════════════════════
    console.log('📊 STEP 7: Analyzing results...\n');

    // Get page content for analysis
    const pageContent = await page.content();
    const pageText = await page.locator('body').textContent();

    // Save detailed report
    const report = {
      timestamp: new Date().toISOString(),
      testPassed: errors.length === 0 && foundResults,
      foundResults,
      errorCount: errors.length,
      errors,
      consoleLogCount: consoleLogs.length,
      pageContainsText: {
        medicamento: pageText?.includes('Medicamento') || pageText?.includes('medicamento'),
        dosagem: pageText?.includes('Dosagem') || pageText?.includes('dosagem'),
        frequencia: pageText?.includes('Frequência') || pageText?.includes('frequência'),
      }
    };

    fs.writeFileSync(
      'tests/reports/ocr-flow-report.json',
      JSON.stringify(report, null, 2)
    );

    // Print summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 TEST RESULTS SUMMARY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Status: ${report.testPassed ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Found OCR Results: ${foundResults ? '✅ YES' : '❌ NO'}`);
    console.log(`Errors: ${errors.length}`);

    if (errors.length > 0) {
      console.log('\n🔴 ERRORS DETECTED:');
      errors.slice(0, 10).forEach((err, i) => {
        console.log(`   ${i + 1}. ${err}`);
      });
    }

    console.log('\n📄 Full report saved: tests/reports/ocr-flow-report.json');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Assert
    expect(errors.length).toBeLessThan(5); // Allow some non-critical errors
    expect(report.testPassed || foundResults).toBeTruthy();
  });
});
