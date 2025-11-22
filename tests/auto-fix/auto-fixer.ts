/**
 * Auto-Fixer - Automated Fix Execution Engine
 * Orchestrates error detection and automated fixes
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  FixStrategyEngine,
  FixStrategy,
  FixResult,
  ErrorDetails,
  prioritizeStrategies,
  getCriticalErrors,
  groupErrorsByCategory,
} from './fix-strategies';

interface HealthCheckResult {
  passed: boolean;
  errors: ErrorDetails[];
  warnings: string[];
  timestamp: Date;
}

interface AutoFixReport {
  iteration: number;
  timestamp: Date;
  healthCheck: HealthCheckResult;
  fixes: FixAttempt[];
  finalStatus: 'resolved' | 'partially-resolved' | 'failed' | 'no-errors';
  summary: string;
}

interface FixAttempt {
  error: ErrorDetails;
  strategies: FixStrategy[];
  selectedStrategy?: FixStrategy;
  result?: FixResult;
  success: boolean;
}

export class AutoFixer {
  private strategyEngine: FixStrategyEngine;
  private maxIterations: number;
  private reportsDir: string;

  constructor(maxIterations: number = 5) {
    this.strategyEngine = new FixStrategyEngine();
    this.maxIterations = maxIterations;
    this.reportsDir = path.join(__dirname, '..', 'reports');

    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  /**
   * Main auto-fix loop
   */
  async run(): Promise<AutoFixReport[]> {
    const reports: AutoFixReport[] = [];
    let iteration = 0;

    console.log('\n' + '='.repeat(80));
    console.log('🤖 AUTO-FIXER STARTED');
    console.log('='.repeat(80));
    console.log(`Max iterations: ${this.maxIterations}\n`);

    while (iteration < this.maxIterations) {
      iteration++;
      console.log(`\n${'─'.repeat(80)}`);
      console.log(`📍 ITERATION ${iteration}/${this.maxIterations}`);
      console.log('─'.repeat(80));

      // Load latest health check
      const healthCheck = this.loadLatestHealthCheck();
      if (!healthCheck) {
        console.log('❌ No health check results found. Run health-checker first.');
        break;
      }

      console.log(`\nHealth Check: ${healthCheck.passed ? '✅ PASSED' : '❌ FAILED'}`);
      console.log(`Errors: ${healthCheck.errors.length}`);
      console.log(`Warnings: ${healthCheck.warnings.length}`);

      // If no critical errors, we're done
      const criticalErrors = getCriticalErrors(healthCheck.errors);
      if (criticalErrors.length === 0) {
        console.log('\n✅ No critical errors found. System is healthy!');

        const report: AutoFixReport = {
          iteration,
          timestamp: new Date(),
          healthCheck,
          fixes: [],
          finalStatus: healthCheck.errors.length === 0 ? 'no-errors' : 'partially-resolved',
          summary: 'No critical errors detected',
        };

        reports.push(report);
        this.saveReport(report);
        break;
      }

      console.log(`\n🔍 Found ${criticalErrors.length} critical error(s) to fix:`);
      criticalErrors.forEach((error, i) => {
        console.log(`   ${i + 1}. [${error.category}] ${error.message.substring(0, 100)}...`);
      });

      // Attempt to fix errors
      const fixes = await this.attemptFixes(criticalErrors);

      // Generate report
      const resolvedCount = fixes.filter((f) => f.success).length;
      const failedCount = fixes.filter((f) => !f.success).length;

      let finalStatus: AutoFixReport['finalStatus'];
      if (resolvedCount === criticalErrors.length) {
        finalStatus = 'resolved';
      } else if (resolvedCount > 0) {
        finalStatus = 'partially-resolved';
      } else {
        finalStatus = 'failed';
      }

      const report: AutoFixReport = {
        iteration,
        timestamp: new Date(),
        healthCheck,
        fixes,
        finalStatus,
        summary: `Resolved ${resolvedCount}/${criticalErrors.length} errors`,
      };

      reports.push(report);
      this.saveReport(report);

      console.log(`\n📊 Iteration ${iteration} Summary:`);
      console.log(`   Resolved: ${resolvedCount}`);
      console.log(`   Failed: ${failedCount}`);
      console.log(`   Status: ${finalStatus.toUpperCase()}`);

      // If all errors resolved, exit loop
      if (finalStatus === 'resolved') {
        console.log('\n✅ All critical errors resolved!');
        break;
      }

      // If no progress, exit to avoid infinite loop
      if (resolvedCount === 0) {
        console.log('\n⚠️  No fixes succeeded. Manual intervention required.');
        break;
      }

      // Wait before next iteration (let Metro restart)
      if (iteration < this.maxIterations) {
        console.log('\n⏳ Waiting 15 seconds for Metro to restart...');
        await this.sleep(15000);
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('🏁 AUTO-FIXER COMPLETED');
    console.log('='.repeat(80));
    console.log(`Total iterations: ${iteration}`);
    console.log(`Final status: ${reports[reports.length - 1]?.finalStatus || 'unknown'}`);
    console.log('='.repeat(80) + '\n');

    // Generate summary report
    this.generateSummaryReport(reports);

    return reports;
  }

  /**
   * Attempt to fix errors
   */
  private async attemptFixes(errors: ErrorDetails[]): Promise<FixAttempt[]> {
    const fixes: FixAttempt[] = [];

    // Group errors by category to avoid redundant fixes
    const grouped = groupErrorsByCategory(errors);

    console.log(`\n🔧 Attempting fixes for ${errors.length} error(s)...\n`);

    for (const error of errors) {
      console.log(`\n📝 Analyzing: ${error.message.substring(0, 80)}...`);

      // Get applicable fix strategies
      const strategies = this.strategyEngine.getStrategies(error);
      const prioritized = prioritizeStrategies(strategies);

      console.log(`   Found ${prioritized.length} possible fix strategy(ies)`);

      const fixAttempt: FixAttempt = {
        error,
        strategies: prioritized,
        success: false,
      };

      // Try strategies in order of priority
      for (const strategy of prioritized) {
        // Auto-execute high confidence fixes
        if (this.strategyEngine.shouldAutoExecute(strategy)) {
          console.log(`   🚀 Auto-executing: ${strategy.name}`);

          fixAttempt.selectedStrategy = strategy;
          fixAttempt.result = await this.strategyEngine.executeFix(strategy);
          fixAttempt.success = fixAttempt.result.success;

          if (fixAttempt.success) {
            // Restart Metro if needed
            if (strategy.requiresRestart) {
              await this.strategyEngine.restartMetro();
            }
            break;
          }
        } else {
          console.log(`   ⏭️  Skipping low-confidence strategy: ${strategy.name}`);
        }
      }

      if (!fixAttempt.success && fixAttempt.strategies.length > 0) {
        console.log(`   ⚠️  No high-confidence fixes available. Manual intervention needed.`);
      }

      fixes.push(fixAttempt);
    }

    return fixes;
  }

  /**
   * Load latest health check result
   */
  private loadLatestHealthCheck(): HealthCheckResult | null {
    const latestPath = path.join(this.reportsDir, 'latest-health-check.json');

    if (!fs.existsSync(latestPath)) {
      return null;
    }

    try {
      const content = fs.readFileSync(latestPath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.error('Failed to load health check:', error);
      return null;
    }
  }

  /**
   * Save iteration report
   */
  private saveReport(report: AutoFixReport): void {
    const filename = `auto-fix-iteration-${report.iteration}-${Date.now()}.json`;
    const filepath = path.join(this.reportsDir, filename);

    fs.writeFileSync(filepath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Report saved: ${filepath}`);

    // Also save as latest
    const latestPath = path.join(this.reportsDir, 'latest-auto-fix.json');
    fs.writeFileSync(latestPath, JSON.stringify(report, null, 2));
  }

  /**
   * Generate summary report
   */
  private generateSummaryReport(reports: AutoFixReport[]): void {
    const summaryPath = path.join(this.reportsDir, `auto-fix-summary-${Date.now()}.json`);

    const summary = {
      totalIterations: reports.length,
      startTime: reports[0]?.timestamp,
      endTime: reports[reports.length - 1]?.timestamp,
      finalStatus: reports[reports.length - 1]?.finalStatus,
      totalErrors: reports[0]?.healthCheck.errors.length || 0,
      totalFixed: reports.reduce((sum, r) => sum + r.fixes.filter((f) => f.success).length, 0),
      iterations: reports.map((r) => ({
        iteration: r.iteration,
        timestamp: r.timestamp,
        status: r.finalStatus,
        errorsFound: r.healthCheck.errors.length,
        fixesAttempted: r.fixes.length,
        fixesSucceeded: r.fixes.filter((f) => f.success).length,
      })),
    };

    fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

    console.log(`\n📋 Summary report saved: ${summaryPath}`);
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
