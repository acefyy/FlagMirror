#!/usr/bin/env node

import { Command } from 'commander';
import pc from 'picocolors';
import path from 'path';
import fs from 'fs';
import { 
  FlagsmithClient, 
  CodeScanner, 
  FlagAnalyzer, 
  CodeRefactorer,
  FlagAnalysisResult 
} from '@flagguard/core';
import { printBanner, formatScanTable, calculateHealthScore } from './formatter';
import { GitPrService } from './git-pr';

const program = new Command();

program
  .name('flagguard')
  .description('🚩 Automated technical debt janitor and AST refactoring engine for Flagsmith')
  .version('1.0.0');

// Helper to resolve scan directory
function resolveTargetDir(inputDir?: string): string {
  if (inputDir) return path.resolve(inputDir);
  if (fs.existsSync(path.resolve('demo-app'))) return path.resolve('demo-app');
  return process.cwd();
}

async function runScan(targetDir: string, options: any): Promise<FlagAnalysisResult[]> {
  const staleDays = parseInt(options.staleDays || '30', 10);
  const client = new FlagsmithClient({
    apiUrl: options.apiUrl,
    environmentKey: options.envKey,
    mockMode: options.mock ?? (!options.apiUrl && !options.envKey)
  });

  const scanner = new CodeScanner();
  const occurrences = await scanner.scanDirectory(targetDir);
  const flagsmithFeatures = await client.getFeatures();

  return FlagAnalyzer.analyze(occurrences, flagsmithFeatures, staleDays);
}

program
  .command('scan')
  .description('Scan codebase for Flagsmith flags and check debt health against Flagsmith API')
  .argument('[directory]', 'Target directory to scan (defaults to demo-app or current directory)')
  .option('-s, --stale-days <days>', 'Threshold in days to classify flag as stale', '30')
  .option('-m, --mock', 'Force local mock Flagsmith dataset')
  .option('-u, --api-url <url>', 'Flagsmith API base URL (self-hosted or cloud)')
  .option('-e, --env-key <key>', 'Flagsmith Environment API Key')
  .option('--json', 'Output results as JSON')
  .action(async (dir, options) => {
    const targetDir = resolveTargetDir(dir);
    if (!options.json) {
      printBanner();
      console.log(pc.dim(`🔍 Scanning directory: ${pc.bold(targetDir)}`));
      console.log(pc.dim(`⚙ Stale threshold: ${pc.bold(options.staleDays)} days\n`));
    }

    const results = await runScan(targetDir, options);

    if (options.json) {
      console.log(JSON.stringify(results, null, 2));
      return;
    }

    formatScanTable(results);

    const { score, summary } = calculateHealthScore(results);
    console.log('\n' + '─'.repeat(70));
    const scoreColor = score >= 80 ? pc.green : (score >= 50 ? pc.yellow : pc.red);
    console.log(scoreColor(`📊 Codebase Flag Health Score: ${pc.bold(score + '/100')} (${summary})`));

    const actionable = results.filter((r) => r.safeToAutoRefactor);
    if (actionable.length > 0) {
      console.log(pc.cyan('\n💡 Next Steps:'));
      for (const a of actionable) {
        console.log(`   👉 Run: ${pc.bold(pc.white(`npx flagguard prune "${a.flagName}" --write`))}`);
      }
      console.log(`   👉 Or run: ${pc.bold(pc.white('npx flagguard prune-all --write'))} to clean all in one pass!\n`);
    } else {
      console.log(pc.green('\n🎉 Excellent! No stale feature flag debt detected in this codebase.\n'));
    }
  });

program
  .command('audit')
  .description('CI gate: check feature flag debt and exit with error code if stale/ghost flags exist')
  .argument('[directory]', 'Target directory to scan')
  .option('-s, --stale-days <days>', 'Threshold in days to classify flag as stale', '30')
  .action(async (dir, options) => {
    const targetDir = resolveTargetDir(dir);
    printBanner();
    console.log(pc.dim(`🛡️ Running CI Feature Flag Audit on: ${targetDir}\n`));

    const results = await runScan(targetDir, options);
    formatScanTable(results);

    const staleCount = results.filter((r) => r.category === 'SHIPPED' || r.category === 'KILLED').length;
    const ghostCount = results.filter((r) => r.category === 'GHOST').length;

    if (staleCount > 0 || ghostCount > 0) {
      console.log(pc.red(`\n❌ CI Audit Failed: Found ${staleCount} stale flag(s) and ${ghostCount} ghost flag(s).`));
      console.log(pc.yellow('Run "npx flagguard prune <flag-name>" to refactor stale flags before merging.\n'));
      process.exit(1);
    } else {
      console.log(pc.green('\n✔ CI Audit Passed: All feature flags are healthy!\n'));
    }
  });

program
  .command('prune')
  .description('Refactor and remove a stale feature flag from code using AST transformation')
  .argument('<flagName>', 'Name of the flag to prune (e.g. new_checkout_flow)')
  .argument('[directory]', 'Target directory')
  .option('-s, --stale-days <days>', 'Threshold in days to classify flag as stale', '30')
  .option('-w, --write', 'Write refactored changes to disk (otherwise runs in dry-run mode)')
  .option('--create-pr', 'Automatically create a git branch and commit the refactored code')
  .action(async (flagName, dir, options) => {
    const targetDir = resolveTargetDir(dir);
    printBanner();

    console.log(pc.cyan(`⚡ Pruning flag: ${pc.bold(flagName)} in ${targetDir}\n`));
    const results = await runScan(targetDir, options);
    const flagAnalysis = results.find((r) => r.flagName.toLowerCase() === flagName.toLowerCase());

    if (!flagAnalysis) {
      console.log(pc.red(`Error: Flag "${flagName}" was not found in codebase or Flagsmith.`));
      process.exit(1);
    }

    if (!flagAnalysis.safeToAutoRefactor) {
      console.log(pc.yellow(`⚠️ Warning: Flag "${flagName}" is marked as ${flagAnalysis.category}.`));
      console.log(`Reason: ${flagAnalysis.recommendation}`);
      if (flagAnalysis.category === 'ACTIVE_EXPERIMENT') {
        console.log(pc.red(`Refusal: Cannot prune an active A/B experiment! Let the experiment finish first.`));
        process.exit(1);
      }
    }

    const refactorer = new CodeRefactorer();
    const shouldWrite = Boolean(options.write || options.createPr);
    const result = await refactorer.refactorFlag(targetDir, flagAnalysis, shouldWrite);

    if (result.modifiedFiles.length === 0) {
      console.log(pc.yellow(`No code changes were necessary for flag "${flagName}".`));
      return;
    }

    console.log(pc.bold(pc.green(`✔ Refactor analysis complete for "${flagName}" (${result.action}):`)));
    console.log(`  Modified files: ${result.modifiedFiles.length}`);
    console.log(`  Unused imports cleaned: ${result.removedImportsCount}\n`);

    for (const file of result.modifiedFiles) {
      console.log(pc.cyan(`--- Unified Diff: ${file.filePath} ---`));
      const lines = file.patch.split('\n');
      for (const line of lines) {
        if (line.startsWith('+') && !line.startsWith('+++')) {
          console.log(pc.green(line));
        } else if (line.startsWith('-') && !line.startsWith('---')) {
          console.log(pc.red(line));
        } else {
          console.log(pc.dim(line));
        }
      }
      console.log('');
    }

    if (!shouldWrite) {
      console.log(pc.yellow('ℹ Dry run completed. No files were modified on disk.'));
      console.log(pc.cyan(`👉 To apply these changes, rerun with: ${pc.bold(`npx flagguard prune "${flagName}" --write`)}\n`));
    } else {
      console.log(pc.green(`✔ Successfully wrote changes to disk!`));

      if (options.createPr) {
        const { branchName, prBody } = GitPrService.createBranchAndCommit(result, flagAnalysis);
        console.log(pc.bold(pc.white('\n📋 Pull Request Template:')));
        console.log(pc.dim(prBody));
      }
    }
  });

program
  .command('prune-all')
  .description('Automatically prune all shipped and killed feature flags across the codebase')
  .argument('[directory]', 'Target directory')
  .option('-s, --stale-days <days>', 'Threshold in days to classify flag as stale', '30')
  .option('-w, --write', 'Write refactored changes to disk')
  .action(async (dir, options) => {
    const targetDir = resolveTargetDir(dir);
    printBanner();

    const results = await runScan(targetDir, options);
    const candidates = results.filter((r) => r.safeToAutoRefactor);

    if (candidates.length === 0) {
      console.log(pc.green('✔ No stale flags to prune! Codebase is already clean.\n'));
      return;
    }

    console.log(pc.cyan(`🚀 Found ${candidates.length} candidate flag(s) to prune:`));
    for (const c of candidates) {
      console.log(`   - ${pc.bold(c.flagName)} (${c.category})`);
    }
    console.log('');

    const refactorer = new CodeRefactorer();
    for (const candidate of candidates) {
      console.log(pc.bold(pc.yellow(`Processing ${candidate.flagName}...`)));
      const res = await refactorer.refactorFlag(targetDir, candidate, Boolean(options.write));
      console.log(pc.green(`✔ ${candidate.flagName}: Refactored ${res.modifiedFiles.length} file(s), removed ${res.removedImportsCount} unused import(s).\n`));
    }

    if (options.write) {
      console.log(pc.bold(pc.green('🎉 All stale flags successfully pruned and written to disk!\n')));
    } else {
      console.log(pc.yellow('ℹ Dry run completed. Rerun with --write to apply changes.\n'));
    }
  });

program.parse();
