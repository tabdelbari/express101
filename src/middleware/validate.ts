import { Request, Response, NextFunction } from 'express';
import { ZodObject, ZodRawShape, ZodError } from 'zod';

// validate() is a middleware factory — pass it a schema and it returns a middleware.
// The schema validates { body, params, query } so you can validate any part of the request.
export const validate =
  (schema: ZodObject<ZodRawShape>) => (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
    if (!result.success) {
      res.status(400).json({ errors: formatErrors(result.error) });
      return;
    }
    // Overwrite req.body with the parsed (and possibly coerced) value
    req.body = result.data.body;
    next();
  };

function formatErrors(error: ZodError): Record<string, string> {
  return Object.fromEntries(
    error.issues.map((e) => [e.path.slice(1).join('.'), e.message])
  );
}
