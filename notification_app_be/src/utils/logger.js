import { configureLogger, Log, setLogToken } from '@campus/logging-middleware';
import { env } from '../config/env.js';

configureLogger({
  endpoint: `${env.evaluationBaseUrl}/logs`,
  getToken: () => process.env.EVALUATION_AUTH_TOKEN || env.evaluationAuthToken
});

export function updateLogToken(token) {
  if (token) {
    process.env.EVALUATION_AUTH_TOKEN = token;
    setLogToken(token);
  }
}

export async function logBackend(level, packageName, message) {
  try {
    await Log('backend', level, packageName, message);
  } catch {
    return false;
  }

  return true;
}

