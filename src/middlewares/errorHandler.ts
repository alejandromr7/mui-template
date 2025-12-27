import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError, ApiResponse } from '../types';
import logger from '../config/logger';
import { isProd } from '../config';

// Prisma error codes
const PRISMA_ERROR_CODES = {
  UNIQUE_CONSTRAINT: 'P2002',
  FOREIGN_KEY_CONSTRAINT: 'P2003',
  RECORD_NOT_FOUND: 'P2025',
} as const;

interface PrismaError extends Error {
  code?: string;
  meta?: { target?: string[] };
}

function isPrismaKnownError(error: unknown): error is PrismaError {
  return (
    error instanceof Error &&
    'code' in error &&
    typeof (error as PrismaError).code === 'string'
  );
}

function isPrismaValidationError(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.constructor.name === 'PrismaClientValidationError'
  );
}

function formatZodError(error: ZodError): string {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

function handlePrismaError(error: PrismaError): AppError {
  switch (error.code) {
    case PRISMA_ERROR_CODES.UNIQUE_CONSTRAINT: {
      const target = error.meta?.target || ['field'];
      return new AppError(409, `Unique constraint violation on: ${target.join(', ')}`);
    }
    case PRISMA_ERROR_CODES.FOREIGN_KEY_CONSTRAINT:
      return new AppError(400, 'Foreign key constraint violation');
    case PRISMA_ERROR_CODES.RECORD_NOT_FOUND:
      return new AppError(404, 'Record not found');
    default:
      return new AppError(500, 'Database error');
  }
}

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  _req: Request,
  res: Response<ApiResponse>,
  _next: NextFunction
): void => {
  logger.error({ err }, 'Error caught by global handler');

  // Zod validation error
  if (err instanceof ZodError) {
    res.status(422).json({
      error: 'Validation failed',
      message: formatZodError(err),
    });
    return;
  }

  // Prisma known errors
  if (isPrismaKnownError(err)) {
    const appError = handlePrismaError(err);
    res.status(appError.statusCode).json({
      error: appError.message,
    });
    return;
  }

  // Prisma validation error
  if (isPrismaValidationError(err)) {
    res.status(400).json({
      error: 'Invalid data provided',
    });
    return;
  }

  // Custom AppError
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  // JSON parsing error
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: 'Invalid JSON',
    });
    return;
  }

  // Unknown errors
  res.status(500).json({
    error: isProd ? 'Internal server error' : err.message,
  });
};

export const notFoundHandler = (_req: Request, res: Response<ApiResponse>): void => {
  res.status(404).json({
    error: 'Route not found',
  });
};
