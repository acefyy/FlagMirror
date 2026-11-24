import { Persona } from './types';

export const DEFAULT_PERSONAS: Persona[] = [
  {
    id: 'enterprise_us',
    name: 'Sarah Connor',
    description: 'US Enterprise Tech Lead & Admin',
    avatar: '👩‍💼',
    identity: 'sarah_corp_us_9942',
    badgeColor: '#10b981',
    traits: {
      tier: 'enterprise',
      country: 'US',
      beta_tester: true,
      team_size: 45,
      annual_plan: true
    }
  },
  {
    id: 'free_eu',
    name: 'Lukas Schmidt',
    description: 'EU Free Tier Hobbyist',
    avatar: '👨‍💻',
    identity: 'lukas_dev_de_102',
    badgeColor: '#64748b',
    traits: {
      tier: 'free',
      country: 'DE',
      beta_tester: false,
      team_size: 1,
      annual_plan: false
    }
  },
  {
    id: 'beta_pro',
    name: 'Aisha Al-Mansoor',
    description: 'Pro Tier Early Adopter & VIP',
    avatar: '🚀',
    identity: 'aisha_vip_uk_771',
    badgeColor: '#8b5cf6',
    traits: {
      tier: 'pro',
      country: 'UK',
      beta_tester: true,
      team_size: 8,
      annual_plan: true
    }
  },
  {
    id: 'anonymous_visitor',
    name: 'Anonymous Guest',
    description: 'First-time organic landing page visitor',
    avatar: '👤',
    identity: 'anon_visitor_' + Math.floor(Math.random() * 9000 + 1000),
    badgeColor: '#f59e0b',
    traits: {
      tier: 'anonymous',
      country: 'CA',
      beta_tester: false,
      team_size: 0,
      annual_plan: false
    }
  }
];
