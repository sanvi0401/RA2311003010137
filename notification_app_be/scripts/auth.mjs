import { upsertEnvValues } from './env-file.mjs';
import { pickFirstString, postEvaluation, requireEnv } from './evaluation-client.mjs';

const requiredKeys = [
  'EVALUATION_EMAIL',
  'EVALUATION_NAME',
  'EVALUATION_ROLL_NO',
  'EVALUATION_ACCESS_CODE',
  'EVALUATION_CLIENT_ID',
  'EVALUATION_CLIENT_SECRET'
];

try {
  requireEnv(requiredKeys);

  const payload = await postEvaluation('/auth', {
    email: process.env.EVALUATION_EMAIL,
    name: process.env.EVALUATION_NAME,
    rollNo: process.env.EVALUATION_ROLL_NO,
    accessCode: process.env.EVALUATION_ACCESS_CODE,
    clientID: process.env.EVALUATION_CLIENT_ID,
    clientSecret: process.env.EVALUATION_CLIENT_SECRET
  });

  const token = pickFirstString(payload, [
    'access_token',
    'accessToken',
    'token',
    'bearerToken'
  ]);

  if (!token) {
    throw new Error('Auth response did not include a bearer token.');
  }

  upsertEnvValues({
    EVALUATION_AUTH_TOKEN: token
  });

  process.stdout.write('Authentication complete. Bearer token was saved to local .env.\n');
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
}

