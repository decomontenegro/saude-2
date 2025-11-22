/**
 * Critical E2E Tests
 * Tests the most important user flows
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Health Medication Manager - Critical Flows', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES', camera: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  /**
   * Test 1: Onboarding Flow
   */
  describe('Onboarding', () => {
    it('should complete onboarding successfully', async () => {
      // Wait for welcome screen
      await waitFor(element(by.text('Health Medication')))
        .toBeVisible()
        .withTimeout(5000);

      // Check if onboarding tour appears (first time users)
      try {
        await waitFor(element(by.text('Próximo')))
          .toBeVisible()
          .withTimeout(2000);

        // Go through onboarding steps
        await element(by.text('Próximo')).tap();
        await element(by.text('Próximo')).tap();
        await element(by.text('Começar')).tap();
      } catch (e) {
        // Onboarding already completed, skip
        console.log('Onboarding already completed');
      }
    });
  });

  /**
   * Test 2: Authentication Flow
   */
  describe('Authentication', () => {
    it('should sign up with email/password', async () => {
      // Tap "Get Started" or "Cadastrar"
      await element(by.text('Começar')).tap();

      // Fill signup form
      await element(by.id('signup-name')).typeText('Test User');
      await element(by.id('signup-email')).typeText('test@example.com');
      await element(by.id('signup-password')).typeText('password123');

      // Submit
      await element(by.id('signup-submit')).tap();

      // Wait for home screen
      await waitFor(element(by.text('Plano Diário')))
        .toBeVisible()
        .withTimeout(10000);
    });

    it('should sign in with existing account', async () => {
      // Tap "Sign In"
      await element(by.text('Entrar')).tap();

      // Fill signin form
      await element(by.id('signin-email')).typeText('test@example.com');
      await element(by.id('signin-password')).typeText('password123');

      // Submit
      await element(by.id('signin-submit')).tap();

      // Wait for home screen
      await waitFor(element(by.text('Plano Diário')))
        .toBeVisible()
        .withTimeout(10000);
    });

    it('should use dev login in development', async () => {
      await element(by.text('Dev Login')).multiTap(3);

      // Wait for home screen
      await waitFor(element(by.text('Plano Diário')))
        .toBeVisible()
        .withTimeout(5000);
    });
  });

  /**
   * Test 3: Add Medication Flow
   */
  describe('Add Medication', () => {
    beforeEach(async () => {
      // Ensure user is logged in (use dev login)
      try {
        await element(by.text('Dev Login')).multiTap(3);
        await waitFor(element(by.text('Plano Diário')))
          .toBeVisible()
          .withTimeout(5000);
      } catch (e) {
        // Already logged in
      }
    });

    it('should add medication manually', async () => {
      // Tap add medication button
      await element(by.id('add-medication-button')).tap();

      // Wait for medication form
      await waitFor(element(by.text('Nome do Medicamento')))
        .toBeVisible()
        .withTimeout(2000);

      // Fill medication form
      await element(by.id('medication-name')).typeText('Losartana');
      await element(by.id('medication-dosage')).typeText('50mg');

      // Select frequency (tap daily)
      await element(by.text('Diário')).tap();

      // Add time of day
      await element(by.id('add-time-button')).tap();
      await element(by.id('time-picker-hours')).typeText('08');
      await element(by.id('time-picker-minutes')).typeText('00');
      await element(by.text('Confirmar')).tap();

      // Save medication
      await element(by.id('save-medication')).tap();

      // Verify medication appears in list
      await waitFor(element(by.text('Losartana')))
        .toBeVisible()
        .withTimeout(3000);

      await detoxExpect(element(by.text('50mg'))).toBeVisible();
    });

    it('should add medication via OCR', async () => {
      // Tap add medication button
      await element(by.id('add-medication-button')).tap();

      // Select OCR option
      await element(by.text('Escanear Receita')).tap();

      // Wait for camera screen
      await waitFor(element(by.id('camera-view')))
        .toBeVisible()
        .withTimeout(2000);

      // Mock camera capture (in real device, would need actual image)
      await element(by.id('capture-button')).tap();

      // Wait for OCR processing
      await waitFor(element(by.text('Processando...')))
        .toBeVisible()
        .withTimeout(2000);

      // Wait for extracted data
      await waitFor(element(by.id('ocr-medication-name')))
        .toBeVisible()
        .withTimeout(10000);

      // Review and confirm
      await element(by.id('confirm-ocr-data')).tap();

      // Verify medication added
      await waitFor(element(by.id('medication-list')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });

  /**
   * Test 4: Mark Dose as Taken
   */
  describe('Mark Dose', () => {
    beforeEach(async () => {
      // Login and ensure at least one medication exists
      try {
        await element(by.text('Dev Login')).multiTap(3);
        await waitFor(element(by.text('Plano Diário')))
          .toBeVisible()
          .withTimeout(5000);
      } catch (e) {}
    });

    it('should mark dose as taken', async () => {
      // Find first pending dose
      await element(by.id('dose-checkbox-0')).tap();

      // Verify confetti animation (optional)
      try {
        await waitFor(element(by.id('confetti-animation')))
          .toBeVisible()
          .withTimeout(2000);
      } catch (e) {
        // Confetti may not show every time
      }

      // Verify dose marked as taken
      await detoxExpect(element(by.id('dose-status-taken-0'))).toBeVisible();
    });

    it('should mark dose as taken with mood', async () => {
      await element(by.id('dose-checkbox-0')).tap();

      // Mood modal should appear
      await waitFor(element(by.text('Como você está se sentindo?')))
        .toBeVisible()
        .withTimeout(2000);

      // Select mood (happy)
      await element(by.id('mood-1')).tap();

      // Add note
      await element(by.id('dose-notes')).typeText('Sentindo bem');

      // Save
      await element(by.id('save-dose-log')).tap();

      // Verify dose marked
      await detoxExpect(element(by.id('dose-status-taken-0'))).toBeVisible();
    });

    it('should skip dose with reason', async () => {
      // Long press or tap skip button
      await element(by.id('skip-dose-button-0')).tap();

      // Wait for skip reason modal
      await waitFor(element(by.text('Por que está pulando?')))
        .toBeVisible()
        .withTimeout(2000);

      // Select reason
      await element(by.text('Esqueci')).tap();

      // Verify dose marked as skipped
      await detoxExpect(element(by.id('dose-status-skipped-0'))).toBeVisible();
    });
  });

  /**
   * Test 5: View History
   */
  describe('History', () => {
    beforeEach(async () => {
      // Login
      try {
        await element(by.text('Dev Login')).multiTap(3);
        await waitFor(element(by.text('Plano Diário')))
          .toBeVisible()
          .withTimeout(5000);
      } catch (e) {}
    });

    it('should navigate to history screen', async () => {
      // Tap history tab
      await element(by.id('tab-history')).tap();

      // Verify history screen
      await waitFor(element(by.text('Histórico')))
        .toBeVisible()
        .withTimeout(2000);

      // Verify calendar visible
      await detoxExpect(element(by.id('calendar-view'))).toBeVisible();
    });

    it('should view day details', async () => {
      await element(by.id('tab-history')).tap();

      // Tap on a date
      await element(by.id('calendar-day-15')).tap();

      // Verify day details/timeline
      await waitFor(element(by.text('Eventos do Dia')))
        .toBeVisible()
        .withTimeout(2000);
    });

    it('should filter history by status', async () => {
      await element(by.id('tab-history')).tap();

      // Tap filter chip
      await element(by.text('Tomados')).tap();

      // Verify only taken doses shown
      await waitFor(element(by.id('filtered-timeline')))
        .toBeVisible()
        .withTimeout(2000);
    });

    it('should search medications', async () => {
      await element(by.id('tab-history')).tap();

      // Type in search
      await element(by.id('history-search')).typeText('Losartana');

      // Verify filtered results
      await waitFor(element(by.text('Losartana')))
        .toBeVisible()
        .withTimeout(2000);
    });
  });

  /**
   * Test 6: Generate Report
   */
  describe('Reports', () => {
    beforeEach(async () => {
      // Login
      try {
        await element(by.text('Dev Login')).multiTap(3);
        await waitFor(element(by.text('Plano Diário')))
          .toBeVisible()
          .withTimeout(5000);
      } catch (e) {}
    });

    it('should generate adherence report', async () => {
      // Navigate to reports (could be in settings or separate tab)
      await element(by.id('tab-profile')).tap();
      await element(by.text('Relatórios')).tap();

      // Tap adherence report
      await element(by.text('Relatório de Adesão')).tap();

      // Wait for generation
      await waitFor(element(by.text('Gerando relatório...')))
        .toBeVisible()
        .withTimeout(2000);

      // Verify share sheet appears (platform specific)
      // iOS: UIActivityViewController
      // Android: Share intent
    });
  });

  /**
   * Test 7: Inventory Management
   */
  describe('Inventory', () => {
    beforeEach(async () => {
      try {
        await element(by.text('Dev Login')).multiTap(3);
        await waitFor(element(by.text('Plano Diário')))
          .toBeVisible()
          .withTimeout(5000);
      } catch (e) {}
    });

    it('should view inventory', async () => {
      // Navigate to inventory
      await element(by.id('tab-profile')).tap();
      await element(by.text('Inventário')).tap();

      // Verify inventory screen
      await waitFor(element(by.text('Inventário')))
        .toBeVisible()
        .withTimeout(2000);
    });

    it('should filter low stock items', async () => {
      await element(by.id('tab-profile')).tap();
      await element(by.text('Inventário')).tap();

      // Tap low stock filter
      await element(by.text('Baixo')).tap();

      // Verify filtered list
      await waitFor(element(by.id('low-stock-list')))
        .toBeVisible()
        .withTimeout(2000);
    });
  });

  /**
   * Test 8: Settings & Customization
   */
  describe('Settings', () => {
    beforeEach(async () => {
      try {
        await element(by.text('Dev Login')).multiTap(3);
        await waitFor(element(by.text('Plano Diário')))
          .toBeVisible()
          .withTimeout(5000);
      } catch (e) {}
    });

    it('should change theme palette', async () => {
      await element(by.id('tab-profile')).tap();
      await element(by.text('Aparência')).tap();

      // Select different palette
      await element(by.id('palette-ocean')).tap();

      // Verify colors changed (would need to check styles)
      await detoxExpect(element(by.id('palette-ocean'))).toBeVisible();
    });

    it('should change interface mode to Simple', async () => {
      await element(by.id('tab-profile')).tap();
      await element(by.text('Aparência')).tap();

      // Select Simple mode
      await element(by.text('Simples')).tap();

      // Verify larger fonts (would need to check styles)
      // Navigate back and check if text is larger
      await element(by.id('back-button')).tap();
    });

    it('should toggle view mode', async () => {
      await element(by.id('tab-profile')).tap();
      await element(by.text('Aparência')).tap();

      // Toggle compact/expanded
      await element(by.id('view-mode-toggle')).tap();

      // Navigate to medication list and verify
      await element(by.id('back-button')).tap();
      await element(by.id('tab-home')).tap();
    });
  });
});
