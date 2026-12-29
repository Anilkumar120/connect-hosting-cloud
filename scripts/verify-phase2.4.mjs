import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const required = [
  'prisma.config.ts',
  'apps/customer-portal/src/lib/prisma.ts',
  'apps/customer-portal/src/lib/auth/rate-limit.ts',
  'apps/customer-portal/src/lib/auth/session.ts',
  'apps/customer-portal/src/app/api/auth/login/route.ts',
  'apps/customer-portal/src/app/api/auth/logout/route.ts',
  'apps/customer-portal/src/app/api/auth/register/route.ts',
  'apps/customer-portal/src/app/api/auth/verify-email/route.ts',
  'apps/customer-portal/src/app/api/health/database/route.ts',
  'database/schema/schema.prisma',
  'scripts/set-db-connection.ps1',
];
const missing = required.filter((file) => !existsSync(resolve(file)));
if (missing.length) {
  console.error('Phase 2.4 verification failed. Missing files:');
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
if (!pkg.dependencies?.['@prisma/orm-postgres'] || !pkg.devDependencies?.prisma?.startsWith('^8.')) {
  throw new Error('Prisma ORM 8 package versions are not configured.');
}
for (const [file, source] of [
  ['apps/customer-portal/src/app/api/auth/register/route.ts', readFileSync('apps/customer-portal/src/app/api/auth/register/route.ts', 'utf8')],
]) {
  if (!source.includes('passwordLength < 8 || passwordLength > 12')) {
    throw new Error(`Password policy 8-12 check is missing from ${file}.`);
  }
}
const rateLimit = readFileSync('apps/customer-portal/src/lib/auth/rate-limit.ts', 'utf8');
if (!rateLimit.includes("conflictOn: ['key']")) {
  throw new Error('PostgreSQL AuthRateLimit upsert must specify conflictOn: [key].');
}
const tsconfig = JSON.parse(readFileSync('apps/customer-portal/tsconfig.json', 'utf8'));
if (tsconfig.compilerOptions?.module !== 'preserve' || tsconfig.compilerOptions?.moduleResolution !== 'bundler') {
  throw new Error('Next.js/TypeScript Prisma 8 import configuration is missing.');
}

const oldClientImports = [];
for (const file of required) {
  if (file.endsWith('.ts') && readFileSync(file, 'utf8').includes("from '@prisma/client'")) oldClientImports.push(file);
}
if (oldClientImports.length) throw new Error(`Old @prisma/client imports remain: ${oldClientImports.join(', ')}`);
console.log('Phase 2.4 source and configuration checks passed.');
console.log(`Verified ${required.length} required paths.`);
console.log('This is a source check only. Run npm install, contract emit, typecheck and database tests before use.');
