export type FlagStatusCategory = 
  | 'SHIPPED'           // 100% enabled everywhere for > staleDays -> Safe to unwrap
  | 'KILLED'            // 0% disabled everywhere for > staleDays -> Safe to purge dead code
  | 'GHOST'             // Referenced in code, but does not exist in Flagsmith API
  | 'ZOMBIE'            // Configured in Flagsmith, but 0 references found in code
  | 'ACTIVE_EXPERIMENT' // Multivariate / A/B test or partial rollout -> Preserve
  | 'HEALTHY';          // In use, recently updated or actively toggled

export interface FlagsmithFeatureState {
  id: number;
  name: string;
  enabled: boolean;
  value: string | number | boolean | null;
  rolloutPercentage: number;
  isMultivariate: boolean;
  createdAt: string;
  updatedAt: string;
  description?: string;
  tags?: string[];
  multivariateVariants?: Array<{
    id: number;
    value: string | number | boolean;
    percentageAllocation: number;
  }>;
}

export interface CodeOccurrence {
  filePath: string;
  line: number;
  column: number;
  flagName: string;
  kind: 'if-statement' | 'ternary' | 'logical-and' | 'call-expression';
  codeSnippet: string;
}

export interface FlagAnalysisResult {
  flagName: string;
  category: FlagStatusCategory;
  flagsmithState: FlagsmithFeatureState | null;
  codeOccurrences: CodeOccurrence[];
  daysSinceUpdate: number;
  recommendation: string;
  safeToAutoRefactor: boolean;
}

export interface FileDiff {
  filePath: string;
  original: string;
  modified: string;
  patch: string;
}

export interface RefactorResult {
  flagName: string;
  action: 'UNWRAP_ENABLED' | 'PURGE_DISABLED';
  modifiedFiles: FileDiff[];
  removedImportsCount: number;
}

export interface FlagGuardConfig {
  apiUrl: string;
  environmentKey: string;
  staleThresholdDays: number;
  include: string[];
  exclude: string[];
  mockMode?: boolean;
}
