import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

// Generates a unique ID per request and exposes it in two places:
//   res.locals.requestId  — available to all downstream middleware and controllers
//   X-Request-Id header   — returned to the caller so logs can be correlated
//
// This is the Express equivalent of MDC (Mapped Diagnostic Context) in Spring.
export const requestId = (req: Request, res: Response, next: NextFunction): void => {
  const id = (req.headers['x-request-id'] as string) ?? randomUUID();
  res.locals.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
};
