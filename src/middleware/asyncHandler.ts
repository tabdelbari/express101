import { Request, Response, NextFunction, RequestHandler } from 'express';

// asyncHandler wraps an async controller so any rejected promise is forwarded to
// next(err), which triggers the global error handler.
// Without this, unhandled promise rejections would silently hang the request.
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
