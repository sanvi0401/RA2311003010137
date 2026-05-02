import { getBearerToken } from './authService.js';
import { logBackend } from '../utils/logger.js';

function toBearerHeader(token) {
  return token.toLowerCase().startsWith('bearer ') ? token : `Bearer ${token}`;
}

export async function fetchEvaluationJson(url, options = {}) {
  const token = await getBearerToken();

  await logBackend('info', 'service', `Calling evaluation API: ${url.pathname}.`);

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: toBearerHeader(token),
      'Content-Type': 'application/json'
    }
  });

  const text = await response.text();
  let payload = {};

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { raw: text };
    }
  }

  if (!response.ok) {
    await logBackend('error', 'service', `Evaluation API failed with status ${response.status}.`);
    throw new Error('Evaluation API request failed.');
  }

  await logBackend('debug', 'service', `Evaluation API returned status ${response.status}.`);
  return payload;
}

