import { NextFunction, Request, Response } from 'express';
import { StatusCodes, getReasonPhrase } from 'http-status-codes';
import { env } from '../config/env';

interface ApiError extends Error {
  statusCode?: number;
  details?: unknown;
}

/**
 * Centralised error-handling middleware.
 * Ensures consistent error responses and prevents leaking implementation details.
 */
export function errorHandler(
  err: ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? StatusCodes.INTERNAL_SERVER_ERROR;

  if (statusCode >= 500) {
    console.error('Unhandled error', {
      message: err.message,
      stack: env.nodeEnv !== 'production' ? err.stack : undefined,
      path: req.path,
      method: req.method
    });
  } else if (env.nodeEnv !== 'production') {
    console.warn('Client error', {
      message: err.message,
      path: req.path,
      method: req.method,
      statusCode
    });
  }

  res.status(statusCode).json({
    message: err.message || getReasonPhrase(statusCode),
    details: err.details
  });
}


