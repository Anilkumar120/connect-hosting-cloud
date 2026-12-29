import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const requiredFiles = [
  'package.json',
  'apps/customer-portal/package.json',
  'apps/customer-portal/next.config.ts',
  'apps/customer-portal/src/app/layout.tsx',
  'apps/customer-portal/src/app/page.tsx',
  'apps/customer-portal/src/app/api/health/route.ts',
  'apps/customer-portal/src/app/api/health/database/route.ts',
  'apps/customer-portal/src/lib/prisma.ts',
  'database/schema/schema.prisma',
  '.env.example',
  '.gitignore',
];
const missing = requiredFiles.filter((file) => !existsSync(resolve(file)));
if (missing.length) {
  console.error('Phase 2 verification failed. Missing files:');
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}
const rootPackage = JSON.parse(readFileSync('package.json', 'utf8'));
const appPackage = JSON.parse(readFileSync('apps/customer-portal/package.json', 'utf8'));
if (!rootPackage.workspaces?.includes('apps/*')) throw new Error('npm workspace apps/* is missing');
if (!appPackage.dependencies?.next || !appPackage.dependencies?.react) throw new Error('Next.js/React dependencies are missing');
const schema = readFileSync('database/schema/schema.prisma', 'utf8');
if (!schema.includes('provider = "postgresql"') || !schema.includes('env("DATABASE_URL")')) throw new Error('PostgreSQL schema configuration is missing');
console.log('Phase 2 structure check passed.');
console.log(`Verified ${requiredFiles.length} required files, workspace configuration and PostgreSQL schema declaration.`);
console.log('This does not prove database connectivity, build success, or production security.');
