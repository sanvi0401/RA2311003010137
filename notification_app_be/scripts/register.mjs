import { upsertEnvValues } from './env-file.mjs';
import { pickFirstString, postEvaluation, requireEnv } from './evaluation-client.mjs';

const requiredKeys = [
  'EVALUATION_EMAIL',
  'EVALUATION_NAME',
  'EVALUATION_MOBILE',
  'EVALUATION_GITHUB_USERNAME',
  'EVALUATION_ROLL_NO',
  'EVALUATION_ACCESS_CODE'
];

try {
  requireEnv(requiredKeys);

  const payload = await postEvaluation('/register', {
    email: process.env.EVALUATION_EMAIL,
    name: process.env.EVALUATION_NAME,
    mobileNo: process.env.EVALUATION_MOBILE,
    githubUsername: process.env.EVALUATION_GITHUB_USERNAME,
    rollNo: process.env.EVALUATION_ROLL_NO,
    accessCode: process.env.EVALUATION_ACCESS_CODE
  });

  const clientID = pickFirstString(payload, ['clientID', 'clientId', 'client_id']);
  const clientSecret = pickFirstString(payload, ['clientSecret', 'client_secret']);

  if (!clientID || !clientSecret) {
    throw new Error('Registration response did not include clientID and clientSecret.');
  }

  upsertEnvValues({
    EVALUATION_CLIENT_ID: clientID,
    EVALUATION_CLIENT_SECRET: clientSecret
  });

  process.stdout.write('Registration complete. Client credentials were saved to local .env.\n');
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
}

