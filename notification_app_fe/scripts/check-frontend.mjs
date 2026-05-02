import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const expected = [
  'package.json',
  '.env.example',
  'index.html',
  'vite.config.js',
  'src/main.jsx',
  'src/App.jsx',
  'src/pages/DashboardPage.jsx',
  'src/styles/global.css',
  'src/config/runtime.js',
  'src/utils/logger.js',
  'src/api/notificationsApi.js',
  'src/components/FilterControls.jsx',
  'src/components/NotificationCard.jsx',
  'src/components/NotificationList.jsx',
  'src/components/PriorityNotificationList.jsx',
  'src/components/StatsCards.jsx'
];
const missing = expected.filter((path) => !existsSync(resolve(process.cwd(), path)));
const forbiddenPattern = ['console', '.'].join('');

if (missing.length > 0) {
  process.stderr.write(`Frontend setup is missing:\n${missing.join('\n')}\n`);
  process.exit(1);
}

for (const file of expected.filter((path) => /\.(js|jsx|mjs)$/u.test(path))) {
  const source = readFileSync(resolve(process.cwd(), file), 'utf8');

  if (source.includes(forbiddenPattern)) {
    process.stderr.write(`Unexpected console usage found in ${file}.\n`);
    process.exit(1);
  }
}

process.stdout.write('Frontend package check passed.\n');
