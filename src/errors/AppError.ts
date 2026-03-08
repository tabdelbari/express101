// AppError is the Express equivalent of a custom Spring exception (e.g. ResourceNotFoundException).
// Throwing it from anywhere in the request chain will be caught by the global error handler.
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
