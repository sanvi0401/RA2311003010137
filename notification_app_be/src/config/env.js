import dotenv from 'dotenv';

dotenv.config();

const defaultBaseUrl = 'http://20.207.122.201/evaluation-service';

export const env = {
  port: Number(process.env.PORT || 5000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  evaluationBaseUrl: process.env.EVALUATION_BASE_URL || defaultBaseUrl,
  evaluationEmail: process.env.EVALUATION_EMAIL || '',
  evaluationName: process.env.EVALUATION_NAME || '',
  evaluationMobile: process.env.EVALUATION_MOBILE || '',
  evaluationGithubUsername: process.env.EVALUATION_GITHUB_USERNAME || '',
  evaluationRollNo: process.env.EVALUATION_ROLL_NO || '',
  evaluationAccessCode: process.env.EVALUATION_ACCESS_CODE || '',
  evaluationClientId: process.env.EVALUATION_CLIENT_ID || '',
  evaluationClientSecret: process.env.EVALUATION_CLIENT_SECRET || '',
  evaluationAuthToken: process.env.EVALUATION_AUTH_TOKEN || ''
};

export function requireRuntimeEnv(keys) {
  const missing = keys.filter((key) => !env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing runtime configuration: ${missing.join(', ')}`);
  }
}

