import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const required = [
  'apps/customer-portal/src/app/page.tsx',
  'apps/customer-portal/src/app/login/page.tsx',
  'apps/customer-portal/src/app/register/page.tsx',
  'apps/customer-portal/src/app/verify-email/page.tsx',
  'apps/customer-portal/src/app/account/page.tsx',
  'apps/customer-portal/src/app/api/auth/register/route.ts',
  'apps/customer-portal/src/app/api/auth/login/route.ts',
  'apps/customer-portal/src/app/api/auth/logout/route.ts',
  'apps/customer-portal/src/app/api/auth/me/route.ts',
  'apps/customer-portal/src/app/api/auth/verify-email/route.ts',
  'apps/customer-portal/src/lib/auth/password.ts',
  'apps/customer-portal/src/lib/auth/session.ts',
  'apps/customer-portal/src/lib/auth/rate-limit.ts',
  'database/schema/schema.prisma',
  'database/schema/migrations/20261228130000_init_core/migration.sql',
  'database/schema/migrations/20261228140000_add_auth_sessions/migration.sql',
  '.env.example',
];
const missing = required.filter((file) => !existsSync(resolve(file)));
if (missing.length) {
  console.error('Phase 2.3 verification failed. Missing files:');
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}
const schema = readFileSync('database/schema/schema.prisma', 'utf8');
for (const model of ['Session', 'EmailVerificationToken', 'AuthRateLimit']) {
  if (!schema.includes(`model ${model} {`)) throw new Error(`Prisma model ${model} is missing.`);
}
const dashboard = readFileSync('apps/customer-portal/src/app/page.tsx', 'utf8');
const dashboardClient = readFileSync('apps/customer-portal/src/app/DashboardClient.tsx', 'utf8');
if (!dashboard.includes('DashboardClient') || !dashboardClient.includes('href="/account"')) {
  throw new Error('Dashboard client or account link is missing.');
}
console.log('Phase 2.3 files and authentication schema checks passed.');
console.log(`Verified ${required.length} required files.`);
console.log('This check does not test PostgreSQL connectivity, runtime behavior or production security.');
