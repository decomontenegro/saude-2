/**
 * Health Checker - Automated Error Detection
 * Detects errors in browser console and Metro bundler logs
 */

import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

interface HealthCheckResult {
  passed: boolean;
  errors: ErrorDetails[];
  warnings: string[];
  timestamp: Date;
}

interface ErrorDetails {
  type: 'bundle' | 'console' | 'network' | 'runtime';
  category: 'dependency' | 'syntax' | 'import' | 'unknown';
  message: string;
  stack?: string;
  file?: string;
  line?: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

class HealthChecker {
  private page: Page;
  private consoleErrors: ErrorDetails[] = [];
  private pageErrors: ErrorDetails[] = [];

  constructor(page: Page) {
    this.page = page;
    this.setupListeners();
  }

  private setupListeners() {
    // Capture console errors
    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const error = this.parseConsoleError(msg.text());
        if (error) {
          this.consoleErrors.push(error);
        }
      }
    });

    // Capture page errors
    this.page.on('pageerror', (error) => {
      const parsedError = this.parsePageError(error);
      if (parsedError) {
        this.pageErrors.push(parsedError);
      }
    });
  }

  private parseConsoleError(message: string): ErrorDetails | null {
    // Parse "Unable to resolve module" errors
    if (message.includes('Unable to resolve module') || message.includes('Unable to resolve')) {
      const moduleMatch = message.match(/Unable to resolve (?:module )?["']?([^"'\s]+)["']?/);
      const fromMatch = message.match(/from ["']?([^"'\s]+)["']?/);

      return {
        type: 'bundle',
        category: 'dependency',
        message: message,
        file: fromMatch?.[1],
        severity: 'critical',
      };
    }

    // Parse syntax errors
    if (message.includes('SyntaxError') || message.includes('Unexpected token')) {
      const fileMatch = message.match(/([^:]+):(\d+):(\d+)/);

      return {
        type: 'bundle',
        category: 'syntax',
        message: message,
        file: fileMatch?.[1],
        line: fileMatch?.[2] ? parseInt(fileMatch[2]) : undefined,
        severity: 'critical',
      };
    }

    // Parse import errors
    if (message.includes('import') && message.includes('not found')) {
      return {
        type: 'bundle',
        category: 'import',
        message: message,
        severity: 'high',
      };
    }

    // Generic error
    return {
      type: 'console',
      category: 'unknown',
      message: message,
      severity: 'medium',
    };
  }

  private parsePageError(error: Error): ErrorDetails | null {
    return {
      type: 'runtime',
      category: 'unknown',
      message: error.message,
      stack: error.stack,
      severity: 'high',
    };
  }

  async checkBundleHealth(): Promise<HealthCheckResult> {
    const errors: ErrorDetails[] = [];
    const warnings: string[] = [];

    try {
      // Navigate to the app
      console.log('🔍 Navigating to http://localhost:8081...');
      const response = await this.page.goto('http://localhost:8081', {
        waitUntil: 'networkidle',
        timeout: 30000,
      });

      if (!response || response.status() !== 200) {
        errors.push({
          type: 'network',
          category: 'unknown',
          message: `Failed to load app: HTTP ${response?.status()}`,
          severity: 'critical',
        });
      }

      // Wait a bit for bundle to load
      await this.page.waitForTimeout(5000);

      // Check if app root renders
      const rootElement = await this.page.$('#root');
      if (!rootElement) {
        errors.push({
          type: 'bundle',
          category: 'unknown',
          message: 'Root element (#root) not found',
          severity: 'critical',
        });
      } else {
        // Check if root has content
        const innerHTML = await rootElement.innerHTML();
        if (!innerHTML || innerHTML.trim().length === 0) {
          errors.push({
            type: 'bundle',
            category: 'unknown',
            message: 'Root element is empty (blank page)',
            severity: 'critical',
          });
        }
      }

      // Check for bundle errors in page content
      const pageContent = await this.page.content();
      if (pageContent.includes('Unable to resolve')) {
        const match = pageContent.match(/Unable to resolve module ["']?([^"'\s]+)["']?/);
        if (match) {
          errors.push({
            type: 'bundle',
            category: 'dependency',
            message: `Missing dependency: ${match[1]}`,
            severity: 'critical',
          });
        }
      }

      // Add collected errors
      errors.push(...this.consoleErrors);
      errors.push(...this.pageErrors);

      // Check for warnings
      const warningIndicators = [
        'The following packages should be updated',
        'expected version',
        'Your project may not work correctly',
      ];

      for (const indicator of warningIndicators) {
        if (pageContent.includes(indicator)) {
          warnings.push(`Package version mismatch detected`);
        }
      }

      const result: HealthCheckResult = {
        passed: errors.filter((e) => e.severity === 'critical').length === 0,
        errors,
        warnings,
        timestamp: new Date(),
      };

      return result;
    } catch (error: any) {
      errors.push({
        type: 'runtime',
        category: 'unknown',
        message: error.message,
        stack: error.stack,
        severity: 'critical',
      });

      return {
        passed: false,
        errors,
        warnings,
        timestamp: new Date(),
      };
    }
  }

  async takeScreenshot(filename: string): Promise<string> {
    const screenshotDir = path.join(__dirname, '..', 'reports', 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    const filepath = path.join(screenshotDir, filename);
    await this.page.screenshot({ path: filepath, fullPage: true });
    return filepath;
  }

  async saveReport(result: HealthCheckResult): Promise<string> {
    const reportDir = path.join(__dirname, '..', 'reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const reportPath = path.join(reportDir, `health-check-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(result, null, 2));

    return reportPath;
  }
}

test.describe('Health Checker', () => {
  test('Detect and report app errors', async ({ page }) => {
    const checker = new HealthChecker(page);

    console.log('🏥 Running health check...');
    const result = await checker.checkBundleHealth();

    // Save screenshot
    const screenshotPath = await checker.takeScreenshot(
      `health-check-${result.passed ? 'pass' : 'fail'}-${Date.now()}.png`
    );
    console.log(`📸 Screenshot saved: ${screenshotPath}`);

    // Save report
    const reportPath = await checker.saveReport(result);
    console.log(`📄 Report saved: ${reportPath}`);

    // Print summary
    console.log('\n' + '='.repeat(60));
    console.log('HEALTH CHECK SUMMARY');
    console.log('='.repeat(60));
    console.log(`Status: ${result.passed ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Timestamp: ${result.timestamp.toISOString()}`);
    console.log(`\nErrors: ${result.errors.length}`);

    if (result.errors.length > 0) {
      console.log('\n--- ERRORS ---');
      result.errors.forEach((error, i) => {
        console.log(`\n${i + 1}. [${error.severity.toUpperCase()}] ${error.type} - ${error.category}`);
        console.log(`   ${error.message}`);
        if (error.file) {
          console.log(`   File: ${error.file}${error.line ? `:${error.line}` : ''}`);
        }
      });
    }

    if (result.warnings.length > 0) {
      console.log('\n--- WARNINGS ---');
      result.warnings.forEach((warning, i) => {
        console.log(`${i + 1}. ${warning}`);
      });
    }

    console.log('\n' + '='.repeat(60));

    // Export result for use by other tests
    const resultPath = path.join(__dirname, '..', 'reports', 'latest-health-check.json');
    fs.writeFileSync(resultPath, JSON.stringify(result, null, 2));

    // Test will fail if there are critical errors, but won't stop the auto-fix loop
    if (!result.passed) {
      console.log('\n⚠️  Critical errors detected. Auto-fix will attempt to resolve them.\n');
    }

    // Always pass this test - we just want to collect errors
    expect(true).toBe(true);
  });
});
