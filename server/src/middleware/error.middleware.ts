import type { ErrorRequestHandler } from 'express';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    stack: env.nodeEnv === 'production' ? undefined : error instanceof Error ? error.stack : undefined,
  });
};
