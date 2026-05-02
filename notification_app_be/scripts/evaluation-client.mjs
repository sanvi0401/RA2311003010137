import { loadLocalEnv } from './env-file.mjs';

loadLocalEnv();

export function getEvaluationBaseUrl() {
  return process.env.EVALUATION_BASE_URL || 'http://20.207.122.201/evaluation-service';
}

export function requireEnv(keys) {
  const missing = keys.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment values: ${missing.join(', ')}`);
  }
}

export async function postEvaluation(path, body) {
  const response = await fetch(`${getEvaluationBaseUrl()}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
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
    const message = payload.message || payload.error || response.statusText;
    throw new Error(`Evaluation API request failed with ${response.status}: ${message}`);
  }

  return payload;
}

export function pickFirstString(source, keys) {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return '';
}

