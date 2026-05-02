import { logBackend } from '../utils/logger.js';

export async function notFoundHandler(request, response) {
  await logBackend('warn', 'middleware', `Route not found: ${request.method} ${request.path}.`);
  response.status(404).json({
    error: 'Route not found.'
  });
}

export async function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  await logBackend('error', 'middleware', error.message || 'Unhandled backend error.');

  response.status(500).json({
    error: 'Unable to complete request.'
  });
}

