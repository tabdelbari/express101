// Declaration merging — extends Express's Request type so req.user is typed everywhere.
// This is TypeScript's way of adding properties to third-party types without forking them.
// Spring equivalent: casting HttpServletRequest.getAttribute("user") with a helper.
import 'express';

declare module 'express' {
  interface Request {
    user?: {
      sub: number;
      email: string;
    };
  }
}
