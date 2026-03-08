import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

// The 4-argument signature is what tells Express this is an error-handling middleware.
// It must be registered LAST in app.ts — equivalent to @ControllerAdvice in Spring.
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // next must be declared even if unused — Express requires all 4 params to detect error middleware
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // Unexpected errors: log and return a generic 500
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
};
