import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();

const requiredPaths = [
  'Logging_middleware/package.json',
  'notification_app_be/package.json',
  'notification_app_be/.env.example',
  'notification_app_fe/package.json',
  'notification_app_fe/.env.example',
  'notification_system_design.md',
  '.gitignore',
  'package.json'
];

const missing = requiredPaths.filter((path) => !existsSync(resolve(root, path)));

if (missing.length > 0) {
  process.stderr.write(`Missing required project files:\n${missing.join('\n')}\n`);
  process.exit(1);
}

process.stdout.write('Project structure check passed.\n');
