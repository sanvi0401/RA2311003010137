import { runtimeConfig } from '../config/runtime.js';
import { logFrontend } from '../utils/logger.js';

function buildUrl(path, query = {}) {
  const url = new URL(path, runtimeConfig.apiBaseUrl);

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  }

  return url;
}

async function requestJson(url, message) {
  await logFrontend('info', 'api', `${message}: request started.`);

  try {
    const response = await fetch(url);
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      await logFrontend('error', 'api', `${message}: request failed with ${response.status}.`);
      throw new Error(payload.error || 'Request failed.');
    }

    await logFrontend('info', 'api', `${message}: request completed.`);
    return payload;
  } catch (error) {
    await logFrontend('error', 'api', `${message}: ${error.message}`);
    throw error;
  }
}

export function fetchNotifications(params) {
  return requestJson(buildUrl('/notifications', params), 'Fetch all notifications');
}

export function fetchPriorityNotifications(limit = 10) {
  return requestJson(
    buildUrl('/notifications/priority', { limit }),
    'Fetch priority notifications'
  );
}

