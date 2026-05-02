import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const sourcePath = resolve(process.cwd(), 'src/index.js');

if (!existsSync(sourcePath)) {
  process.stderr.write('Logging middleware source is missing.\n');
  process.exit(1);
}

const source = readFileSync(sourcePath, 'utf8');
const forbiddenPattern = ['console', '.'].join('');

if (source.includes(forbiddenPattern)) {
  process.stderr.write('Unexpected console usage found in logging middleware.\n');
  process.exit(1);
}

const module = await import(pathToFileURL(sourcePath).href);

if (typeof module.Log !== 'function' || typeof module.validateLogInput !== 'function') {
  process.stderr.write('Logging middleware exports are incomplete.\n');
  process.exit(1);
}

module.validateLogInput('backend', 'info', 'service', 'middleware check');
module.validateLogInput('frontend', 'warn', 'component', 'middleware check');

process.stdout.write('Logging middleware package check passed.\n');
