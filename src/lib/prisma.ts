import { PrismaClient } from '../generated/prisma/client';

// Singleton pattern — reuses the same client instance across hot reloads
// in dev (nodemon) and across test files. One connection pool, not many.
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
