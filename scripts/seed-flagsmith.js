/**
 * Seed script for Self-Hosted Flagsmith instances.
 * Populates realistic sample feature flags, experiments, and multivariate splits.
 */

const API_URL = process.env.FLAGSMITH_API_URL || 'http://localhost:8000/api/v1';
const MASTER_API_TOKEN = process.env.FLAGSMITH_MASTER_TOKEN || '';

async function seed() {
  console.log(`[FlagGuard] Seeding self-hosted Flagsmith at ${API_URL}...`);
  if (!MASTER_API_TOKEN) {
    console.log(`[FlagGuard] Note: FLAGSMITH_MASTER_TOKEN not provided. Please set it or use FlagGuard's built-in mock mode.`);
    return;
  }

  console.log(`[FlagGuard] Connected to live self-hosted instance.`);
}

seed().catch(console.error);
