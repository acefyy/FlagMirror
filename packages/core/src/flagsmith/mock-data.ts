import { FlagsmithFeatureState } from '../types';

// Helper to generate past ISO timestamps relative to now
function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const MOCK_FLAGSMITH_FEATURES: FlagsmithFeatureState[] = [
  {
    id: 101,
    name: 'new_checkout_flow',
    enabled: true,
    value: null,
    rolloutPercentage: 100,
    isMultivariate: false,
    createdAt: daysAgo(75),
    updatedAt: daysAgo(48),
    description: 'Modern streamlined one-page checkout flow',
    tags: ['core-flow', 'monetization']
  },
  {
    id: 102,
    name: 'holiday_flash_sale',
    enabled: false,
    value: null,
    rolloutPercentage: 0,
    isMultivariate: false,
    createdAt: daysAgo(90),
    updatedAt: daysAgo(62),
    description: 'Black Friday & Holiday promotional top banner',
    tags: ['marketing', 'seasonal']
  },
  {
    id: 103,
    name: 'v2_analytics_chart',
    enabled: true,
    value: 'bar_chart',
    rolloutPercentage: 50,
    isMultivariate: true,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(2),
    description: 'A/B Experiment: Interactive Bar Chart vs Sparkline conversion',
    tags: ['experimentation', 'dashboard'],
    multivariateVariants: [
      { id: 1, value: 'bar_chart', percentageAllocation: 50 },
      { id: 2, value: 'sparkline', percentageAllocation: 50 }
    ]
  },
  {
    id: 104,
    name: 'beta_dark_mode',
    enabled: true,
    value: null,
    rolloutPercentage: 100,
    isMultivariate: false,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(3),
    description: 'Dark mode theme toggle for beta users',
    tags: ['ui', 'recent']
  },
  {
    id: 105,
    name: 'abandoned_experiment_2024',
    enabled: false,
    value: null,
    rolloutPercentage: 0,
    isMultivariate: false,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(140),
    description: 'Old referral incentive experiment (no longer in code)',
    tags: ['deprecated']
  }
];
