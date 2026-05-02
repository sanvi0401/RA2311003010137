import { env, requireRuntimeEnv } from '../config/env.js';
import { logBackend, updateLogToken } from '../utils/logger.js';

let cachedToken = env.evaluationAuthToken;

function pickToken(payload) {
  return (
    payload?.access_token ||
    payload?.accessToken ||
    payload?.token ||
    payload?.bearerToken ||
    ''
  );
}

export async function authenticateWithEvaluation() {
  requireRuntimeEnv([
    'evaluationEmail',
    'evaluationName',
    'evaluationRollNo',
    'evaluationAccessCode',
    'evaluationClientId',
    'evaluationClientSecret'
  ]);

  await logBackend('info', 'auth', 'Requesting bearer token from evaluation auth endpoint.');

  const response = await fetch(`${env.evaluationBaseUrl}/auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: env.evaluationEmail,
      name: env.evaluationName,
      rollNo: env.evaluationRollNo,
      accessCode: env.evaluationAccessCode,
      clientID: env.evaluationClientId,
      clientSecret: env.evaluationClientSecret
    })
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    await logBackend('error', 'auth', `Evaluation auth failed with status ${response.status}.`);
    throw new Error('Unable to authenticate with evaluation service.');
  }

  const token = pickToken(payload);

  if (!token) {
    await logBackend('error', 'auth', 'Evaluation auth response did not include a token.');
    throw new Error('Evaluation auth response did not include a token.');
  }

  cachedToken = token;
  updateLogToken(token);
  await logBackend('info', 'auth', 'Bearer token refreshed successfully.');

  return cachedToken;
}

export async function getBearerToken() {
  const existingToken = process.env.EVALUATION_AUTH_TOKEN || cachedToken;

  if (existingToken) {
    updateLogToken(existingToken);
    await logBackend('debug', 'auth', 'Using bearer token from runtime configuration.');
    return existingToken;
  }

  return authenticateWithEvaluation();
}

