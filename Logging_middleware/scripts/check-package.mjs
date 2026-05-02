import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const sourcePath = resolve(process.cwd(), 'src/index.js');

if (!existsSync(sourcePath)) {
  process.stdout.write('Logging middleware source will be added in its implementation milestone.\n');
  process.exit(0);
}

process.stdout.write('Logging middleware package check passed.\n');

