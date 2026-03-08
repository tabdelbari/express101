import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';

export const TEST_USER = { email: 'alice@example.com', password: 'password123' };

export async function seedUser() {
  const hashed = await bcrypt.hash(TEST_USER.password, 10);
  return prisma.user.upsert({
    where: { email: TEST_USER.email },
    update: {},
    create: { email: TEST_USER.email, password: hashed },
  });
}

export async function clearDb() {
  // Delete in FK-safe order: tasks first, then users
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();
}
