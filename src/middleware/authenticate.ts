import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production';

// authenticate is the Express equivalent of Spring Security's OncePerRequestFilter.
// Add it to any router or individual route that requires authentication.
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError(401, 'Missing or malformed Authorization header');
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as { sub: number; email: string };
    req.user = { sub: payload.sub, email: payload.email };
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }
};
