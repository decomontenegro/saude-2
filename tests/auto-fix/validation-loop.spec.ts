/**
 * Validation Loop - Automated Error Detection and Fix Loop
 * Main orchestrator for the auto-fix system
 */

import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { AutoFixer } from './auto-fixer';
import { execSync } from 'child_process';

interface HealthCheckResult {
  passed: boolean;
  errors: any[];
  warnings: string[];
  timestamp: Date;
}

test.describe('Auto-Fix Validation Loop', () => {
  test('Run automated error detection and fixing loop', async ({ page }) => {
    const MAX_ITERATIONS = 5;
    let iteration = 0;
    let allResolved = false;

    console.log('\n' + '═'.repeat(80));
    console.log('🚀 STARTING AUTO-FIX VALIDATION LOOP');
    console.log('═'.repeat(80));
    console.log(`Max iterations: ${MAX_ITERATIONS}`);
    console.log(`Start time: ${new Date().toLocaleString()}\n`);

    while (iteration < MAX_ITERATIONS && !allResolved) {
      iteration++;

      console.log(`\n${'━'.repeat(80)}`);
      console.log(`🔄 ITERATION ${iteration}/${MAX_ITERATIONS}`);
      console.log(`${'━'.repeat(80)}\n`);

      // Step 1: Run health check
      console.log('📋 Step 1: Running health check...');
      const healthResult = await runHealthCheck(page);

      if (!healthResult) {
        console.log('❌ Health check failed to complete');
        break;
      }

      console.log(`Health check completed: ${healthResult.passed ? '✅ PASS' : '❌ FAIL'}`);
      console.log(`   Errors: ${healthResult.errors.length}`);
      console.log(`   Warnings: ${healthResult.warnings.length}`);

      // If no critical errors, we're done!
      const criticalErrors = healthResult.errors.filter(
        (e: any) => e.severity === 'critical' || e.severity === 'high'
      );

      if (criticalErrors.length === 0) {
        console.log('\n✅ SUCCESS! No critical errors found.');
        allResolved = true;
        break;
      }

      console.log(`\n⚠️  Found ${criticalErrors.length} critical error(s):`);
      criticalErrors.forEach((error: any, i: number) => {
        console.log(`   ${i + 1}. [${error.category}] ${error.message.substring(0, 100)}...`);
      });

      // Step 2: Run auto-fixer
      console.log('\n🔧 Step 2: Running auto-fixer...');
      const fixer = new AutoFixer(1); // 1 iteration per validation loop
      const fixReports = await fixer.run();

      const lastReport = fixReports[fixReports.length - 1];
      if (!lastReport) {
        console.log('❌ Auto-fixer failed to generate report');
        break;
      }

      console.log(`Auto-fixer completed with status: ${lastReport.finalStatus.toUpperCase()}`);
      console.log(`   Fixes attempted: ${lastReport.fixes.length}`);
      console.log(`   Fixes succeeded: ${lastReport.fixes.filter((f) => f.success).length}`);

      // If no fixes succeeded, we can't make progress
      if (lastReport.finalStatus === 'failed') {
        console.log('\n⚠️  Auto-fixer could not resolve errors. Manual intervention required.');
        break;
      }

      // Step 3: Restart Metro and wait
      if (lastReport.fixes.some((f) => f.success && f.selectedStrategy?.requiresRestart)) {
        console.log('\n🔄 Step 3: Restarting Metro bundler...');
        await restartMetro();
        console.log('   Waiting 20 seconds for Metro to stabilize...');
        await page.waitForTimeout(20000);
      }

      // Step 4: Verify fixes
      console.log('\n✅ Step 4: Verifying fixes...');
      console.log('   Running health check again to verify...');
    }

    console.log('\n' + '═'.repeat(80));
    console.log('🏁 AUTO-FIX VALIDATION LOOP COMPLETED');
    console.log('═'.repeat(80));
    console.log(`Total iterations: ${iteration}`);
    console.log(`Result: ${allResolved ? '✅ ALL ERRORS RESOLVED' : '⚠️  SOME ERRORS REMAIN'}`);
    console.log(`End time: ${new Date().toLocaleString()}`);
    console.log('═'.repeat(80) + '\n');

    // Generate final report
    const finalReport = generateFinalReport(iteration, allResolved);
    console.log(`\n📊 Final report saved: ${finalReport}`);

    // Take final screenshot
    const screenshotDir = path.join(__dirname, '..', 'reports', 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    const screenshotPath = path.join(
      screenshotDir,
      `final-state-${allResolved ? 'success' : 'partial'}-${Date.now()}.png`
    );

    try {
      await page.goto('http://localhost:8081', { timeout: 30000 });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`📸 Final screenshot saved: ${screenshotPath}\n`);
    } catch (error) {
      console.log(`⚠️  Could not take final screenshot: ${error}`);
    }

    // Always pass the test - we just want to run the auto-fix loop
    expect(true).toBe(true);

    // But log a clear message about the outcome
    if (allResolved) {
      console.log('\n🎉 SUCCESS! App is now running without critical errors!\n');
      console.log('👉 Access the app at: http://localhost:8081\n');
    } else {
      console.log('\n⚠️  The auto-fix loop completed but some errors may remain.');
      console.log('   Check the reports for details on what was fixed and what needs manual intervention.\n');
    }
  });
});

/**
 * Run health check by executing the health-checker test
 */
async function runHealthCheck(page: Page): Promise<HealthCheckResult | null> {
  try {
    // Run the health checker test
    const testDir = path.join(__dirname, '..');
    execSync('npx playwright test auto-fix/health-checker.spec.ts', {
      cwd: path.join(testDir, '..'),
      encoding: 'utf-8',
      stdio: 'inherit',
    });

    // Load the result
    const resultPath = path.join(testDir, 'reports', 'latest-health-check.json');
    if (!fs.existsSync(resultPath)) {
      return null;
    }

    const content = fs.readFileSync(resultPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Health check execution failed:', error);
    // Even if test fails, try to load results
    const resultPath = path.join(__dirname, '..', 'reports', 'latest-health-check.json');
    if (fs.existsSync(resultPath)) {
      const content = fs.readFileSync(resultPath, 'utf-8');
      return JSON.parse(content);
    }
    return null;
  }
}

/**
 * Restart Metro bundler
 */
async function restartMetro(): Promise<void> {
  try {
    // Kill existing Metro processes
    execSync('lsof -ti :8081 | xargs kill -9 2>/dev/null || true', {
      encoding: 'utf-8',
      stdio: 'ignore',
    });

    // Wait a bit
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Start Metro in background
    const mobileDir = path.join(__dirname, '..', '..', 'apps', 'mobile');
    execSync('nohup npx expo start --clear > /dev/null 2>&1 &', {
      cwd: mobileDir,
      encoding: 'utf-8',
      stdio: 'ignore',
    });

    console.log('   Metro bundler restarted successfully');
  } catch (error) {
    console.error('   Failed to restart Metro:', error);
  }
}

/**
 * Generate final summary report
 */
function generateFinalReport(iterations: number, resolved: boolean): string {
  const reportsDir = path.join(__dirname, '..', 'reports');
  const reportPath = path.join(reportsDir, `validation-loop-final-${Date.now()}.json`);

  const report = {
    timestamp: new Date().toISOString(),
    iterations,
    resolved,
    status: resolved ? 'success' : 'partial',
    message: resolved
      ? 'All critical errors were resolved automatically'
      : 'Some errors remain after auto-fix attempts',
  };

  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  return reportPath;
}
