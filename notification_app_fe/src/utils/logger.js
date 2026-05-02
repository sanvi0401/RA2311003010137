import { configureLogger, Log, setLogToken } from '@campus/logging-middleware';
import { runtimeConfig } from '../config/runtime.js';

function getBrowserToken() {
  if (runtimeConfig.logAuthToken) {
    return runtimeConfig.logAuthToken;
  }

  return window.localStorage.getItem('LOG_AUTH_TOKEN') || '';
}

configureLogger({
  endpoint: `${runtimeConfig.evaluationBaseUrl}/logs`,
  getToken: getBrowserToken
});

export function updateFrontendLogToken(token) {
  if (token) {
    window.localStorage.setItem('LOG_AUTH_TOKEN', token);
    setLogToken(token);
  }
}

export async function logFrontend(level, packageName, message) {
  try {
    await Log('frontend', level, packageName, message);
  } catch {
    return false;
  }

  return true;
}

