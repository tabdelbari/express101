/**
 * Unit tests — no HTTP layer, no database.
 *
 * Contrast with integration tests (*.test.ts files that use supertest):
 *   Integration test: request(app).post('/api/tasks') → hits real middleware stack + real DB
 *   Unit test:        call the function directly, mock its dependencies
 *
 * Use unit tests for logic that is hard to trigger through HTTP
 * (internal helpers, edge-case branches, third-party error scenarios).
 */

import { Request, Response, NextFunction } from 'express';
import { ZodObject, z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { AppError } from '../errors/AppError';

// ─── Helpers ────────────────────────────────────────────────────────────────

function mockReq(overrides: Partial<Request> = {}): Request {
  return { body: {}, params: {}, query: {}, headers: {}, ...overrides } as Request;
}

function mockRes(): { res: Response; json: jest.Mock; status: jest.Mock } {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  return { res: { status, json } as unknown as Response, json, status };
}

const next = jest.fn() as jest.MockedFunction<NextFunction>;

beforeEach(() => next.mockReset());

// ─── validate middleware ─────────────────────────────────────────────────────

describe('validate middleware', () => {
  const schema = z.object({
    body: z.object({ name: z.string().min(1) }),
  }) as ZodObject<{ body: z.ZodObject<{ name: z.ZodString }> }>;

  it('calls next() when the body is valid', () => {
    const req = mockReq({ body: { name: 'Alice' } });
    const { res } = mockRes();
    validate(schema)(req, res, next);
    expect(next).toHaveBeenCalledWith(/* no error */);
    expect(next.mock.calls[0]).toHaveLength(0);
  });

  it('returns 400 with field errors when the body is invalid', () => {
    const req = mockReq({ body: {} });
    const { res, status, json } = mockRes();
    validate(schema)(req, res, next);
    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({ errors: { name: expect.any(String) } });
    expect(next).not.toHaveBeenCalled();
  });

  it('overwrites req.body with the parsed value', () => {
    const req = mockReq({ body: { name: '  Alice  ', extra: 'stripped' } });
    const { res } = mockRes();
    validate(schema)(req, res, next);
    // Zod strips unknown keys by default — 'extra' is gone
    expect(req.body).toEqual({ name: '  Alice  ' });
  });
});

// ─── authenticate middleware ─────────────────────────────────────────────────

// jest.mock hoists to the top of the file — jsonwebtoken is replaced before
// any imports run. This is the key difference from spying on a live import.
jest.mock('jsonwebtoken');
import jwt from 'jsonwebtoken';

describe('authenticate middleware', () => {
  it('throws AppError 401 when Authorization header is absent', () => {
    const req = mockReq();
    const { res } = mockRes();
    expect(() => authenticate(req, res, next)).toThrow(AppError);
    expect(() => authenticate(req, res, next)).toThrow('Missing or malformed');
  });

  it('throws AppError 401 when the prefix is not Bearer', () => {
    const req = mockReq({ headers: { authorization: 'Basic abc' } });
    const { res } = mockRes();
    expect(() => authenticate(req, res, next)).toThrow(AppError);
  });

  it('throws AppError 401 when jwt.verify throws', () => {
    (jwt.verify as jest.Mock).mockImplementationOnce(() => {
      throw new Error('invalid signature');
    });
    const req = mockReq({ headers: { authorization: 'Bearer bad.token' } });
    const { res } = mockRes();
    expect(() => authenticate(req, res, next)).toThrow(AppError);
    expect(() => authenticate(req, res, next)).toThrow('Invalid or expired');
  });

  it('attaches user to req and calls next() for a valid token', () => {
    (jwt.verify as jest.Mock).mockReturnValueOnce({ sub: 1, email: 'a@b.com' });
    const req = mockReq({ headers: { authorization: 'Bearer valid.token' } });
    const { res } = mockRes();
    authenticate(req, res, next);
    expect(req.user).toEqual({ sub: 1, email: 'a@b.com' });
    expect(next).toHaveBeenCalledTimes(1);
  });
});
