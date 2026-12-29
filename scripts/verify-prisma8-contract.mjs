import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const contractPath = resolve('apps/customer-portal/src/prisma/contract.json');
let contract;
try {
  contract = JSON.parse(readFileSync(contractPath, 'utf8'));
} catch (error) {
  console.error(`Cannot read emitted Prisma contract at ${contractPath}. Run npm.cmd run db:contract:emit first.`);
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const capabilities = Array.isArray(contract.requiredCapabilities)
  ? contract.requiredCapabilities
  : [];

console.log('Prisma contract required capabilities:');
for (const capability of capabilities) console.log(` - ${capability}`);

if (!capabilities.includes('conn.interactiveTransactions')) {
  console.error('\nERROR: conn.interactiveTransactions is missing.');
  console.error('The authentication registration and email-verification flows use database transactions.');
  console.error('Check that prisma.config.ts uses postgresDriver in prisma7Schema(), then re-run contract emit.');
  process.exit(1);
}

console.log('\nPrisma contract includes interactive transaction capability.');
