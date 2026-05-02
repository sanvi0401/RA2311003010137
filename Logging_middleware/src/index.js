const DEFAULT_LOG_ENDPOINT = 'http://20.207.122.201/evaluation-service/logs';

const allowedStacks = new Set(['backend', 'frontend']);
const allowedLevels = new Set(['debug', 'info', 'warn', 'error', 'fatal']);
const backendPackages = new Set([
  'cache',
  'controller',
  'cron_job',
  'db',
  'domain',
  'handler',
  'repository',
  'route',
  'service'
]);
const frontendPackages = new Set(['api', 'component', 'hook', 'page', 'state', 'style']);
const sharedPackages = new Set(['auth', 'config', 'middleware', 'utils']);

let runtimeConfig = {
  endpoint: DEFAULT_LOG_ENDPOINT,
  token: '',
  getToken: null
};

function normalizeValue(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function readProcessEnv(key) {
  if (typeof process === 'undefined' || !process.env) {
    return '';
  }

  return process.env[key] || '';
}

function readBrowserToken() {
  if (typeof globalThis === 'undefined') {
    return '';
  }

  if (typeof globalThis.__LOG_AUTH_TOKEN__ === 'string') {
    return globalThis.__LOG_AUTH_TOKEN__;
  }

  const storage = globalThis.localStorage;
  if (storage && typeof storage.getItem === 'function') {
    return storage.getItem('LOG_AUTH_TOKEN') || storage.getItem('EVALUATION_AUTH_TOKEN') || '';
  }

  return '';
}

function resolveToken() {
  if (runtimeConfig.token) {
    return runtimeConfig.token;
  }

  if (typeof runtimeConfig.getToken === 'function') {
    const token = runtimeConfig.getToken();
    if (token) {
      return token;
    }
  }

  return (
    readProcessEnv('EVALUATION_AUTH_TOKEN') ||
    readProcessEnv('LOG_AUTH_TOKEN') ||
    readBrowserToken()
  );
}

function normalizeBearerToken(token) {
  const value = typeof token === 'string' ? token.trim() : '';
  if (!value) {
    return '';
  }

  return value.toLowerCase().startsWith('bearer ') ? value : `Bearer ${value}`;
}

export function configureLogger(options = {}) {
  runtimeConfig = {
    ...runtimeConfig,
    ...options,
    endpoint: options.endpoint || runtimeConfig.endpoint || DEFAULT_LOG_ENDPOINT
  };
}

export function setLogToken(token) {
  runtimeConfig.token = typeof token === 'string' ? token.trim() : '';
}

export function validateLogInput(stack, level, packageName, message) {
  const normalizedStack = normalizeValue(stack);
  const normalizedLevel = normalizeValue(level);
  const normalizedPackage = normalizeValue(packageName);

  if (!allowedStacks.has(normalizedStack)) {
    throw new TypeError('Invalid log stack.');
  }

  if (!allowedLevels.has(normalizedLevel)) {
    throw new TypeError('Invalid log level.');
  }

  const allowedPackages =
    normalizedStack === 'backend' ? backendPackages : frontendPackages;

  if (!allowedPackages.has(normalizedPackage) && !sharedPackages.has(normalizedPackage)) {
    throw new TypeError('Invalid log package for selected stack.');
  }

  if (typeof message !== 'string' || message.trim().length === 0) {
    throw new TypeError('Log message must be a non-empty string.');
  }

  return {
    stack: normalizedStack,
    level: normalizedLevel,
    packageName: normalizedPackage,
    message: message.trim()
  };
}

export async function Log(stack, level, packageName, message) {
  const validated = validateLogInput(stack, level, packageName, message);
  const authorization = normalizeBearerToken(resolveToken());

  if (!authorization) {
    throw new Error('Missing bearer token for logging.');
  }

  const response = await fetch(runtimeConfig.endpoint || DEFAULT_LOG_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: authorization,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      stack: validated.stack,
      level: validated.level,
      package: validated.packageName,
      message: validated.message
    })
  });

  if (!response.ok) {
    throw new Error(`Log request failed with status ${response.status}.`);
  }

  return response;
}

export function createLogger(stack, packageName) {
  return {
    debug: (message) => Log(stack, 'debug', packageName, message),
    info: (message) => Log(stack, 'info', packageName, message),
    warn: (message) => Log(stack, 'warn', packageName, message),
    error: (message) => Log(stack, 'error', packageName, message),
    fatal: (message) => Log(stack, 'fatal', packageName, message)
  };
}

export const LOGGING_ALLOWED_VALUES = {
  stacks: [...allowedStacks],
  levels: [...allowedLevels],
  backendPackages: [...backendPackages],
  frontendPackages: [...frontendPackages],
  sharedPackages: [...sharedPackages]
};

