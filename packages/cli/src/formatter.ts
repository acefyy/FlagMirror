import Table from 'cli-table3';
import pc from 'picocolors';
import { FlagAnalysisResult } from '@flagguard/core';

export function printBanner(): void {
  console.log(pc.cyan(`
  ███████╗██╗      █████╗  ██████╗  ██████╗ ██╗   ██╗ █████╗ ██████╗ ██████╗ 
  ██╔════╝██║     ██╔══██╗██╔════╝ ██╔════╝ ██║   ██║██╔══██╗██╔══██╗██╔══██╗
  █████╗  ██║     ███████║██║  ███╗██║  ███╗██║   ██║███████║██████╔╝██║  ██║
  ██╔══╝  ██║     ██╔══██║██║   ██║██║   ██║██║   ██║██╔══██║██╔══██╗██║  ██║
  ██║     ███████╗██║  ██║╚██████╔╝╚██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝
  ╚═╝     ╚══════╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ 
  `));
  console.log(pc.bold(pc.white('  🚩 Flagsmith Feature Flag Debt & AST Refactoring Engine\n')));
}

export function formatScanTable(results: FlagAnalysisResult[]): void {
  const table = new Table({
    head: [
      pc.bold(pc.white('Flag Name')),
      pc.bold(pc.white('Flagsmith State')),
      pc.bold(pc.white('References')),
      pc.bold(pc.white('Age')),
      pc.bold(pc.white('Category')),
      pc.bold(pc.white('Action / Recommendation'))
    ],
    style: { head: [], border: [] }
  });

  for (const item of results) {
    let categoryBadge = '';
    switch (item.category) {
      case 'SHIPPED':
        categoryBadge = pc.bgGreen(pc.black(' 🚀 SHIPPED '));
        break;
      case 'KILLED':
        categoryBadge = pc.bgRed(pc.white(' 💀 KILLED '));
        break;
      case 'GHOST':
        categoryBadge = pc.bgMagenta(pc.white(' 👻 GHOST '));
        break;
      case 'ZOMBIE':
        categoryBadge = pc.bgYellow(pc.black(' 🧟 ZOMBIE '));
        break;
      case 'ACTIVE_EXPERIMENT':
        categoryBadge = pc.bgBlue(pc.white(' 🟢 EXPERIMENT '));
        break;
      default:
        categoryBadge = pc.green(' ✅ HEALTHY ');
        break;
    }

    let stateStr = pc.gray('Missing (N/A)');
    if (item.flagsmithState) {
      if (item.flagsmithState.isMultivariate) {
        stateStr = pc.blue(`A/B Test (${item.flagsmithState.rolloutPercentage}%)`);
      } else if (item.flagsmithState.enabled) {
        stateStr = pc.green(`100% Enabled`);
      } else {
        stateStr = pc.red(`0% Disabled`);
      }
    }

    const refCount = item.codeOccurrences.length;
    const refStr = refCount === 0 ? pc.gray('0 files') : pc.yellow(`${refCount} call(s)`);
    const ageStr = item.daysSinceUpdate > 0 ? `${item.daysSinceUpdate}d ago` : pc.gray('<1d');

    table.push([
      pc.bold(pc.cyan(item.flagName)),
      stateStr,
      refStr,
      ageStr,
      categoryBadge,
      item.recommendation
    ]);
  }

  console.log(table.toString());
}

export function calculateHealthScore(results: FlagAnalysisResult[]): { score: number; summary: string } {
  let penalty = 0;
  let staleCount = 0;
  let ghostCount = 0;
  let zombieCount = 0;

  for (const r of results) {
    if (r.category === 'SHIPPED' || r.category === 'KILLED') {
      penalty += 15;
      staleCount++;
    } else if (r.category === 'GHOST') {
      penalty += 20;
      ghostCount++;
    } else if (r.category === 'ZOMBIE') {
      penalty += 10;
      zombieCount++;
    }
  }

  const score = Math.max(0, 100 - penalty);
  const summary = `${staleCount} stale flag(s), ${ghostCount} ghost flag(s), ${zombieCount} zombie flag(s)`;
  return { score, summary };
}
