export interface Persona {
  id: string;
  name: string;
  description: string;
  avatar: string;
  identity: string;
  traits: Record<string, string | number | boolean>;
  badgeColor: string;
}

export interface FlagEvaluationEvent {
  id: string;
  timestamp: number;
  timeFormatted: string;
  flagName: string;
  value: any;
  isMultivariate: boolean;
  traits: Record<string, any>;
  personaName: string;
}

export interface FlagDefinition {
  name: string;
  enabled: boolean;
  value: string | number | boolean | null;
  isMultivariate: boolean;
  variants?: Array<string | number>;
  description?: string;
}

export interface WarpConfig {
  apiUrl?: string;
  environmentKey?: string;
  personas?: Persona[];
  onFlagChange?: (flagName: string, value: any) => void;
  onPersonaChange?: (persona: Persona) => void;
}

export interface QASnapshot {
  version: string;
  timestamp: string;
  activePersona: Persona;
  overrides: Record<string, any>;
  activeFlags: Record<string, any>;
  evaluationHistory: FlagEvaluationEvent[];
  environment: {
    url: string;
    userAgent: string;
    viewport: { width: number; height: number };
  };
}
