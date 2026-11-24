import { FlagsmithFeatureState } from '../types';
import { MOCK_FLAGSMITH_FEATURES } from './mock-data';

export interface FlagsmithClientOptions {
  apiUrl?: string;
  environmentKey?: string;
  mockMode?: boolean;
}

export class FlagsmithClient {
  private apiUrl: string;
  private environmentKey: string;
  private mockMode: boolean;

  constructor(options: FlagsmithClientOptions = {}) {
    this.apiUrl = options.apiUrl || process.env.FLAGSMITH_API_URL || 'http://localhost:8000/api/v1';
    this.environmentKey = options.environmentKey || process.env.FLAGSMITH_ENVIRONMENT_KEY || 'mock-env-key';
    this.mockMode = options.mockMode ?? (process.env.FLAGSMITH_MOCK_MODE === 'true' || !process.env.FLAGSMITH_ENVIRONMENT_KEY);
  }

  async getFeatures(): Promise<FlagsmithFeatureState[]> {
    if (this.mockMode) {
      return MOCK_FLAGSMITH_FEATURES;
    }

    try {
      // Attempt real Flagsmith API request
      const endpoint = `${this.apiUrl.replace(/\/+$/, '')}/flags/`;
      const res = await fetch(endpoint, {
        headers: {
          'X-Environment-Key': this.environmentKey,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(3000)
      });

      if (!res.ok) {
        throw new Error(`Flagsmith API returned ${res.status}: ${res.statusText}`);
      }

      const data = await res.json() as any[];
      return data.map((item) => ({
        id: item.id || item.feature?.id,
        name: item.feature?.name || item.name,
        enabled: Boolean(item.enabled),
        value: item.feature_state_value ?? null,
        rolloutPercentage: item.multivariate_feature_state_values?.length ? 50 : (item.enabled ? 100 : 0),
        isMultivariate: (item.multivariate_feature_state_values?.length ?? 0) > 0,
        createdAt: item.created_date || item.feature?.created_date || new Date().toISOString(),
        updatedAt: item.updated_at || item.feature?.updated_at || new Date().toISOString(),
        description: item.feature?.description || ''
      }));
    } catch (err: any) {
      // If live API is unreachable, fall back to mock data with a warning notice
      console.warn(`[FlagGuard] Notice: Flagsmith server at ${this.apiUrl} unreachable (${err.message}). Using local development seed state.`);
      return MOCK_FLAGSMITH_FEATURES;
    }
  }

  async getFeature(flagName: string): Promise<FlagsmithFeatureState | null> {
    const all = await this.getFeatures();
    return all.find((f) => f.name.toLowerCase() === flagName.toLowerCase()) || null;
  }
}
