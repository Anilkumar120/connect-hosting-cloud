import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const required = [
  'package.json',
  'README.md',
  '.gitignore',
  '.env.example',
  'apps/customer-portal',
  'apps/admin-panel',
  'apps/support-portal',
  'apps/api',
  'packages/ui',
  'packages/shared-types',
  'packages/validation',
  'services/hosting-manager',
  'services/wordpress-manager',
  'infrastructure/server-agent',
  'database/migrations',
  'docs/architecture/ARCHITECTURE.md',
  'docs/security/SECURITY_BASELINE.md',
  'docs/security/THREAT_MODEL.md',
  'tests/security',
];

const missing = required.filter((entry) => !existsSync(resolve(process.cwd(), entry)));
if (missing.length > 0) {
  console.error('Structure check failed. Missing paths:');
  for (const entry of missing) console.error(` - ${entry}`);
  process.exitCode = 1;
} else {
  console.log('Structure check passed.');
  console.log(`Verified ${required.length} required paths.`);
  console.log('Note: this checks the Phase 1 scaffold only, not application or production security.');
}
