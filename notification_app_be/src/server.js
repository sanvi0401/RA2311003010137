import { createApp } from './app.js';
import { env } from './config/env.js';
import { logBackend } from './utils/logger.js';

const app = createApp();

app.listen(env.port, async () => {
  await logBackend('info', 'route', `Backend server listening on port ${env.port}.`);
});

