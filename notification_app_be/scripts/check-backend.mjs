import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const expected = ['package.json', '.env.example'];
const missing = expected.filter((path) => !existsSync(resolve(process.cwd(), path)));

if (missing.length > 0) {
  process.stderr.write(`Backend setup is missing:\n${missing.join('\n')}\n`);
  process.exit(1);
}

process.stdout.write('Backend package check passed.\n');

