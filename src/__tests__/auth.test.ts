import request from 'supertest';
import app from '../app';
import { prisma } from '../lib/prisma';
import { clearDb, seedUser, TEST_USER } from './helpers/db';

beforeAll(async () => {
  await clearDb();
  await seedUser();
});

afterAll(async () => {
  await clearDb();
  await prisma.$disconnect();
});

describe('POST /api/auth/register', () => {
  it('creates a new user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'bob@example.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
  });

  it('returns 409 if email is already in use', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: TEST_USER.email, password: 'any' });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send(TEST_USER);
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('returns 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_USER.email, password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('returns 401 for unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown@example.com', password: TEST_USER.password });
    expect(res.status).toBe(401);
  });
});

describe('authenticate middleware', () => {
  it('returns 401 when Authorization header is missing', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  it('returns 401 for a malformed header (no Bearer prefix)', async () => {
    const res = await request(app).get('/api/tasks').set('Authorization', 'Basic abc');
    expect(res.status).toBe(401);
  });

  it('returns 401 for an invalid token', async () => {
    const res = await request(app).get('/api/tasks').set('Authorization', 'Bearer bad.token');
    expect(res.status).toBe(401);
  });

  it('allows access with a valid token', async () => {
    const { body } = await request(app).post('/api/auth/login').send(TEST_USER);
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${body.token}`);
    expect(res.status).toBe(200);
  });
});
