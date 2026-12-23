import { execFileSync } from 'node:child_process';
import { validateSiteEnvironment, disableServerFeatures } from './site-only.js';

validateSiteEnvironment(process.env);
// This entry point runs inside the prepared Linux image, never builds on the VPS. It is started
// next to the running API, so migrations finish and free their memory before seeding begins and
// neither goes through npm or a TypeScript loader.
execFileSync(
  'node_modules/.bin/prisma',
  ['migrate', 'deploy', '--config', 'packages/database/prisma.config.ts'],
  { stdio: 'inherit', env: process.env },
);
const { db } = await import('./index.js');
const { seedContent } = await import('./seed-content.js');
try {
  await seedContent();
  await disableServerFeatures(db);
  console.log('Site-only initialization complete. Server checking and AI are disabled.');
} finally {
  await db.$disconnect();
}
