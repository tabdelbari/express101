import request from 'supertest';
import app from '../app';
import { prisma } from '../lib/prisma';
import { clearDb, seedUser, TEST_USER } from './helpers/db';

let token: string;

beforeAll(async () => {
  await clearDb();
  await seedUser();
  const res = await request(app).post('/api/auth/login').send(TEST_USER);
  token = res.body.token as string;
});

beforeEach(async () => {
  await prisma.task.deleteMany();
});

afterAll(async () => {
  await clearDb();
  await prisma.$disconnect();
});

const auth = (req: request.Test) => req.set('Authorization', `Bearer ${token}`);

describe('GET /api/tasks', () => {
  it('returns an empty array when no tasks exist', async () => {
    const res = await auth(request(app).get('/api/tasks'));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns only the authenticated user tasks', async () => {
    await auth(request(app).post('/api/tasks')).send({ title: 'T1', description: 'D1' });
    await auth(request(app).post('/api/tasks')).send({ title: 'T2', description: 'D2' });
    const res = await auth(request(app).get('/api/tasks'));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/tasks/:id', () => {
  it('returns 404 for unknown id', async () => {
    const res = await auth(request(app).get('/api/tasks/99999'));
    expect(res.status).toBe(404);
  });

  it('returns the task for a valid id', async () => {
    const created = await auth(request(app).post('/api/tasks'))
      .send({ title: 'T1', description: 'D1' });
    const res = await auth(request(app).get(`/api/tasks/${created.body.id}`));
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('T1');
  });
});

describe('POST /api/tasks', () => {
  it('creates a task and returns 201', async () => {
    const res = await auth(request(app).post('/api/tasks'))
      .send({ title: 'New task', description: 'Some work' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe('todo');
  });

  it('accepts an explicit status', async () => {
    const res = await auth(request(app).post('/api/tasks'))
      .send({ title: 'T', description: 'D', status: 'in_progress' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('in_progress');
  });

  it('returns 400 with field errors when title is missing', async () => {
    const res = await auth(request(app).post('/api/tasks')).send({ description: 'No title' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('title');
  });

  it('returns 400 when description is missing', async () => {
    const res = await auth(request(app).post('/api/tasks')).send({ title: 'No desc' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('description');
  });

  it('returns 400 for an invalid status value', async () => {
    const res = await auth(request(app).post('/api/tasks'))
      .send({ title: 'T', description: 'D', status: 'invalid' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('status');
  });
});

describe('PUT /api/tasks/:id', () => {
  it('updates an existing task', async () => {
    const created = await auth(request(app).post('/api/tasks'))
      .send({ title: 'Old', description: 'Desc' });
    const res = await auth(request(app).put(`/api/tasks/${created.body.id}`))
      .send({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
  });

  it('returns 404 for unknown id', async () => {
    const res = await auth(request(app).put('/api/tasks/99999')).send({ title: 'X' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes an existing task and returns 204', async () => {
    const created = await auth(request(app).post('/api/tasks'))
      .send({ title: 'T', description: 'D' });
    const res = await auth(request(app).delete(`/api/tasks/${created.body.id}`));
    expect(res.status).toBe(204);
  });

  it('returns 404 for unknown id', async () => {
    const res = await auth(request(app).delete('/api/tasks/99999'));
    expect(res.status).toBe(404);
  });
});

describe('global error handler', () => {
  it('returns 404 with a message for AppError', async () => {
    const res = await auth(request(app).get('/api/tasks/99999'));
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Task not found');
  });

  it('returns 500 for unexpected errors', async () => {
    jest.spyOn(prisma.task, 'findMany').mockRejectedValueOnce(new Error('db boom'));
    const res = await auth(request(app).get('/api/tasks'));
    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('message', 'Internal server error');
  });
});
