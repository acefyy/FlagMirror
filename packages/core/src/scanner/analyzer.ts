import { FlagAnalysisResult, FlagsmithFeatureState, CodeOccurrence, FlagStatusCategory } from '../types';

export class FlagAnalyzer {
  static analyze(
    codeOccurrences: CodeOccurrence[],
    flagsmithFeatures: FlagsmithFeatureState[],
    staleThresholdDays: number = 30
  ): FlagAnalysisResult[] {
    const results: FlagAnalysisResult[] = [];
    const occurrencesByFlag = new Map<string, CodeOccurrence[]>();

    for (const occ of codeOccurrences) {
      const list = occurrencesByFlag.get(occ.flagName) || [];
      list.push(occ);
      occurrencesByFlag.set(occ.flagName, list);
    }

    const flagsmithMap = new Map<string, FlagsmithFeatureState>();
    for (const f of flagsmithFeatures) {
      flagsmithMap.set(f.name.toLowerCase(), f);
    }

    const allFlagNames = new Set<string>([
      ...Array.from(occurrencesByFlag.keys()),
      ...flagsmithFeatures.map((f) => f.name)
    ]);

    for (const flagName of allFlagNames) {
      const codeList = occurrencesByFlag.get(flagName) || [];
      const flagsmithState = flagsmithMap.get(flagName.toLowerCase()) || null;

      let category: FlagStatusCategory = 'HEALTHY';
      let recommendation = '';
      let safeToAutoRefactor = false;
      let daysSinceUpdate = 0;

      if (flagsmithState) {
        const updateTime = new Date(flagsmithState.updatedAt).getTime();
        const now = Date.now();
        daysSinceUpdate = Math.max(0, Math.floor((now - updateTime) / (1000 * 60 * 60 * 24)));
      }

      // Check conditions
      if (!flagsmithState && codeList.length > 0) {
        // Flag in code but missing from Flagsmith
        category = 'GHOST';
        recommendation = '👻 Ghost Flag: Referenced in code, but missing from Flagsmith API.';
        safeToAutoRefactor = false;
      } else if (flagsmithState && codeList.length === 0) {
        // Flag in Flagsmith but never referenced in code
        category = 'ZOMBIE';
        recommendation = '🧟 Zombie Flag: Exists in Flagsmith, but no references found in codebase.';
        safeToAutoRefactor = false;
      } else if (flagsmithState && (flagsmithState.isMultivariate || (flagsmithState.rolloutPercentage > 0 && flagsmithState.rolloutPercentage < 100))) {
        // Active A/B test or partial rollout
        category = 'ACTIVE_EXPERIMENT';
        recommendation = `🟢 Active Experiment (${flagsmithState.rolloutPercentage}% rollout). Preserved; test in progress.`;
        safeToAutoRefactor = false;
      } else if (flagsmithState && flagsmithState.enabled && flagsmithState.rolloutPercentage === 100) {
        // 100% enabled
        if (daysSinceUpdate >= staleThresholdDays) {
          category = 'SHIPPED';
          recommendation = `🚀 100% Shipped (${daysSinceUpdate}d unchanged). Safe to unwrap permanent branch and remove conditionals.`;
          safeToAutoRefactor = true;
        } else {
          category = 'HEALTHY';
          recommendation = `✅ Recently enabled (${daysSinceUpdate}d ago). Monitor until stale threshold (${staleThresholdDays}d).`;
        }
      } else if (flagsmithState && (!flagsmithState.enabled || flagsmithState.rolloutPercentage === 0)) {
        // 0% disabled
        if (daysSinceUpdate >= staleThresholdDays) {
          category = 'KILLED';
          recommendation = `💀 Killed/Abandoned (${daysSinceUpdate}d unchanged). Safe to purge dead code branch.`;
          safeToAutoRefactor = true;
        } else {
          category = 'HEALTHY';
          recommendation = `✅ Recently disabled (${daysSinceUpdate}d ago). Not yet stale.`;
        }
      }

      results.push({
        flagName,
        category,
        flagsmithState,
        codeOccurrences: codeList,
        daysSinceUpdate,
        recommendation,
        safeToAutoRefactor
      });
    }

    return results;
  }
}
