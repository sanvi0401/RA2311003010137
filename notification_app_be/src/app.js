import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.frontendOrigin
    })
  );
  app.use(express.json());

  app.get('/health', (request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.use(notificationRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

