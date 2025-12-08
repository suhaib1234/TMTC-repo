import { NextFunction, Request, Response } from 'express';
import { StatusCodes, getReasonPhrase } from 'http-status-codes';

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
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? StatusCodes.INTERNAL_SERVER_ERROR;

  if (statusCode >= 500) {
    console.error('Unhandled error', err);
  }

  res.status(statusCode).json({
    message: err.message || getReasonPhrase(statusCode),
    details: err.details
  });
}


