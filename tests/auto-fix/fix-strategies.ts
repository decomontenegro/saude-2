/**
 * Fix Strategies - Maps error types to automated fixes
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface ErrorDetails {
  type: 'bundle' | 'console' | 'network' | 'runtime';
  category: 'dependency' | 'syntax' | 'import' | 'unknown';
  message: string;
  stack?: string;
  file?: string;
  line?: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface FixStrategy {
  name: string;
  description: string;
  confidence: 'high' | 'medium' | 'low';
  commands: string[];
  requiresRestart: boolean;
}

export interface FixResult {
  success: boolean;
  strategy: FixStrategy;
  output: string;
  error?: string;
}

export class FixStrategyEngine {
  private mobileDir: string;

  constructor() {
    this.mobileDir = path.join(__dirname, '..', '..', 'apps', 'mobile');
  }

  /**
   * Analyze error and return applicable fix strategies
   */
  getStrategies(error: ErrorDetails): FixStrategy[] {
    const strategies: FixStrategy[] = [];

    // Strategy 1: Missing dependency
    if (error.category === 'dependency' && error.message.includes('Unable to resolve')) {
      const packageName = this.extractPackageName(error.message);
      if (packageName) {
        strategies.push({
          name: `Install missing package: ${packageName}`,
          description: `npm install ${packageName} --legacy-peer-deps`,
          confidence: 'high',
          commands: [
            `cd "${this.mobileDir}"`,
            `npm install ${packageName} --legacy-peer-deps`,
          ],
          requiresRestart: true,
        });
      }
    }

    // Strategy 2: Import at end of file (React, etc)
    if (error.category === 'syntax' && error.message.includes('Unexpected token')) {
      if (error.file) {
        strategies.push({
          name: 'Fix import order',
          description: 'Move React imports to top of file',
          confidence: 'medium',
          commands: [
            `cd "${this.mobileDir}"`,
            `npx eslint --fix "${error.file}"`,
          ],
          requiresRestart: true,
        });
      }
    }

    // Strategy 3: Syntax error - try ESLint fix
    if (error.category === 'syntax') {
      strategies.push({
        name: 'Auto-fix syntax with ESLint',
        description: 'Run ESLint --fix on problematic files',
        confidence: 'medium',
        commands: [
          `cd "${this.mobileDir}"`,
          `npx eslint --fix src/`,
        ],
        requiresRestart: true,
      });
    }

    // Strategy 4: Clear Metro cache
    if (error.type === 'bundle') {
      strategies.push({
        name: 'Clear Metro bundler cache',
        description: 'Remove .expo and Metro cache',
        confidence: 'medium',
        commands: [
          `cd "${this.mobileDir}"`,
          `rm -rf .expo`,
          `rm -rf node_modules/.cache`,
        ],
        requiresRestart: true,
      });
    }

    // Strategy 5: Reinstall node_modules (last resort)
    if (strategies.length === 0) {
      strategies.push({
        name: 'Reinstall dependencies',
        description: 'Clean install all node modules',
        confidence: 'low',
        commands: [
          `cd "${this.mobileDir}"`,
          `rm -rf node_modules`,
          `npm install --legacy-peer-deps`,
        ],
        requiresRestart: true,
      });
    }

    return strategies;
  }

  /**
   * Execute a fix strategy
   */
  async executeFix(strategy: FixStrategy): Promise<FixResult> {
    console.log(`\n🔧 Executing fix: ${strategy.name}`);
    console.log(`   ${strategy.description}`);
    console.log(`   Confidence: ${strategy.confidence}`);

    try {
      let output = '';

      for (const command of strategy.commands) {
        console.log(`   Running: ${command}`);
        const result = execSync(command, {
          encoding: 'utf-8',
          cwd: this.mobileDir,
          stdio: ['pipe', 'pipe', 'pipe'],
        });
        output += result + '\n';
      }

      console.log(`   ✅ Fix completed successfully`);

      return {
        success: true,
        strategy,
        output,
      };
    } catch (error: any) {
      console.log(`   ❌ Fix failed: ${error.message}`);

      return {
        success: false,
        strategy,
        output: error.stdout || '',
        error: error.message,
      };
    }
  }

  /**
   * Restart Metro bundler
   */
  async restartMetro(): Promise<boolean> {
    console.log('\n🔄 Restarting Metro bundler...');

    try {
      // Kill Metro processes
      execSync(`lsof -ti :8081 | xargs kill -9 2>/dev/null || true`, {
        encoding: 'utf-8',
        stdio: 'ignore',
      });

      // Wait a bit
      await this.sleep(2000);

      // Start Metro in background (will be handled by existing test infrastructure)
      console.log('   Metro processes killed. Will restart automatically.');

      return true;
    } catch (error: any) {
      console.error(`   ❌ Failed to restart Metro: ${error.message}`);
      return false;
    }
  }

  /**
   * Extract package name from error message
   */
  private extractPackageName(message: string): string | null {
    // Pattern 1: Unable to resolve module "package-name"
    let match = message.match(/Unable to resolve (?:module )?["']([^"']+)["']/);
    if (match) {
      return match[1];
    }

    // Pattern 2: Unable to resolve package-name from
    match = message.match(/Unable to resolve ([^\s]+) from/);
    if (match) {
      return match[1];
    }

    return null;
  }

  /**
   * Check if a fix should be auto-executed (based on confidence)
   */
  shouldAutoExecute(strategy: FixStrategy): boolean {
    return strategy.confidence === 'high';
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * Prioritize strategies by confidence and type
 */
export function prioritizeStrategies(strategies: FixStrategy[]): FixStrategy[] {
  return strategies.sort((a, b) => {
    // First by confidence
    const confidenceOrder = { high: 3, medium: 2, low: 1 };
    const confidenceDiff = confidenceOrder[b.confidence] - confidenceOrder[a.confidence];

    if (confidenceDiff !== 0) {
      return confidenceDiff;
    }

    // Then by whether it requires restart (prefer non-restart fixes first)
    return a.requiresRestart === b.requiresRestart ? 0 : a.requiresRestart ? 1 : -1;
  });
}

/**
 * Filter critical errors
 */
export function getCriticalErrors(errors: ErrorDetails[]): ErrorDetails[] {
  return errors.filter((e) => e.severity === 'critical' || e.severity === 'high');
}

/**
 * Group errors by category
 */
export function groupErrorsByCategory(
  errors: ErrorDetails[]
): Map<string, ErrorDetails[]> {
  const grouped = new Map<string, ErrorDetails[]>();

  for (const error of errors) {
    const key = error.category;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(error);
  }

  return grouped;
}
