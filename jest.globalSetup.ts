import { execSync } from 'child_process';

export default async function globalSetup() {
  // Apply any pending migrations to the test database before the suite runs
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
