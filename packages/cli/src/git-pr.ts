import { execSync } from 'child_process';
import pc from 'picocolors';
import { RefactorResult, FlagAnalysisResult } from '@flagguard/core';

export class GitPrService {
  static createBranchAndCommit(result: RefactorResult, analysis: FlagAnalysisResult): { branchName: string; prBody: string } {
    const flagName = result.flagName;
    const branchName = `flagguard/purge-${flagName.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}`;

    const prTitle = `chore(flagsmith): auto-purge stale feature flag \`${flagName}\``;
    const prBody = `## 🚩 FlagGuard Automated Feature Flag Purge

### Summary
This automated PR cleans up feature flag technical debt for **\`${flagName}\`** using AST static refactoring.

- **Flagsmith State**: ${analysis.flagsmithState?.enabled ? '100% Enabled (Permanent)' : '0% Disabled (Killed)'}
- **Last Modified in Flagsmith**: ${analysis.daysSinceUpdate} days ago
- **Action Taken**: ${result.action === 'UNWRAP_ENABLED' ? 'Unwrapped permanent code branch & removed condition' : 'Purged dead code branch'}
- **Files Refactored**: ${result.modifiedFiles.length} file(s)
- **Unused Imports Removed**: ${result.removedImportsCount} import(s)

### Modified Files:
${result.modifiedFiles.map((f) => `- \`${f.filePath}\``).join('\n')}

---
*Generated automatically by [FlagGuard](https://github.com/flagsmith-hackathon/flagguard) for Flagsmith.*
`;

    try {
      // Check if git repository exists
      execSync('git rev-parse --is-inside-work-tree', { stdio: 'ignore' });

      // Create and switch branch
      execSync(`git checkout -b ${branchName}`, { stdio: 'pipe' });

      // Add modified files
      for (const f of result.modifiedFiles) {
        execSync(`git add "${f.filePath}"`, { stdio: 'pipe' });
      }

      // Commit
      const commitMsg = `${prTitle}\n\n${prBody.replace(/"/g, '\\"')}`;
      execSync(`git commit -m "${prTitle}"`, { stdio: 'pipe' });

      console.log(pc.green(`\n✔ Created git branch: ${pc.bold(branchName)}`));
      console.log(pc.green(`✔ Committed refactored changes cleanly.`));
    } catch (err: any) {
      console.log(pc.yellow(`\nℹ Note: Git branch/commit skipped or not in a git repo (${err.message}).`));
    }

    return { branchName, prBody };
  }
}
