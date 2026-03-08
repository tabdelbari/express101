import { PrismaClient } from './src/generated/prisma/client';

export default async function globalTeardown() {
  const prisma = new PrismaClient();
  await prisma.$disconnect();
}
