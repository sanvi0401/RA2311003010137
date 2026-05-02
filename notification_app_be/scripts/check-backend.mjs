import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const expected = [
  'package.json',
  '.env.example',
  'scripts/register.mjs',
  'scripts/auth.mjs',
  'scripts/evaluation-client.mjs',
  'scripts/env-file.mjs',
  'src/config/env.js',
  'src/utils/logger.js',
  'src/services/authService.js',
  'src/services/evaluationHttp.js',
  'src/services/notificationService.js',
  'src/domain/priorityInbox.js',
  'scripts/check-priority.mjs',
  'src/controllers/notificationController.js',
  'src/middleware/errorMiddleware.js',
  'src/routes/notificationRoutes.js',
  'src/app.js',
  'src/server.js'
];
const missing = expected.filter((path) => !existsSync(resolve(process.cwd(), path)));
const forbiddenPattern = ['console', '.'].join('');

if (missing.length > 0) {
  process.stderr.write(`Backend setup is missing:\n${missing.join('\n')}\n`);
  process.exit(1);
}

for (const file of expected.filter((path) => path.endsWith('.mjs') || path.endsWith('.js'))) {
  const source = readFileSync(resolve(process.cwd(), file), 'utf8');

  if (source.includes(forbiddenPattern)) {
    process.stderr.write(`Unexpected console usage found in ${file}.\n`);
    process.exit(1);
  }
}

process.stdout.write('Backend package check passed.\n');
