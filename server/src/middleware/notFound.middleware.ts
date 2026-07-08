import type { RequestHandler } from 'express';
import { HttpError } from '../utils/httpError.js';

export const notFoundMiddleware: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};
