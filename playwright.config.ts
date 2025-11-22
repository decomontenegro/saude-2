import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration for Health Medication App
 */
export default defineConfig({
  testDir: './tests',
  timeout: 120000, // 2 minutes for OCR processing with OpenAI Vision
  fullyParallel: false, // Rodar testes em sequência
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Um worker por vez para evitar conflitos
  reporter: [
    ['html', { outputFolder: 'test-results/html-report' }],
    ['list'],
  ],
  use: {
    baseURL: 'http://localhost:8081',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Aumentar timeouts para processar OCR
    actionTimeout: 30000,
    navigationTimeout: 30000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Configuração de diretórios de output
  outputDir: 'test-results/artifacts',
});
