import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError';
import { asyncHandler } from '../middleware/asyncHandler';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production';

// Hardcoded user — will be replaced by a DB lookup in Step 6
const USERS = [{ id: 1, email: 'alice@example.com', password: 'password123' }];

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = USERS.find((u) => u.email === email && u.password === password);
  if (!user) throw new AppError(401, 'Invalid credentials');

  const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});
