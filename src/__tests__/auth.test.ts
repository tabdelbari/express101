import request from 'supertest';
import app from '../app';
import { taskRepository } from '../repositories/task.repository';

// Helper — logs in and returns a Bearer token
async function getToken(): Promise<string> {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'alice@example.com', password: 'password123' });
  return res.body.token as string;
}

beforeEach(() => taskRepository._clear());

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('returns 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('returns 401 for unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown@example.com', password: 'password123' });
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
    const token = await getToken();
    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});

describe('authenticated task operations', () => {
  it('creates a task when authenticated', async () => {
    const token = await getToken();
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Secure task', description: 'Only for logged in users' });
    expect(res.status).toBe(201);
  });
});
