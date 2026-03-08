import request from 'supertest';
import app from '../app';
import { taskRepository } from '../repositories/task.repository';

let token: string;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'alice@example.com', password: 'password123' });
  token = res.body.token as string;
});

// Shorthand: authenticated request agent
const auth = (req: request.Test) => req.set('Authorization', `Bearer ${token}`);

beforeEach(() => taskRepository._clear());

describe('GET /api/tasks', () => {
  it('returns an empty array when no tasks exist', async () => {
    const res = await auth(request(app).get('/api/tasks'));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns all tasks', async () => {
    taskRepository.create({ title: 'T1', description: 'D1' });
    taskRepository.create({ title: 'T2', description: 'D2' });
    const res = await auth(request(app).get('/api/tasks'));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/tasks/:id', () => {
  it('returns 404 for unknown id', async () => {
    const res = await auth(request(app).get('/api/tasks/99'));
    expect(res.status).toBe(404);
  });

  it('returns the task for a valid id', async () => {
    const task = taskRepository.create({ title: 'T1', description: 'D1' });
    const res = await auth(request(app).get(`/api/tasks/${task.id}`));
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
    const task = taskRepository.create({ title: 'Old', description: 'Desc' });
    const res = await auth(request(app).put(`/api/tasks/${task.id}`)).send({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
  });

  it('returns 404 for unknown id', async () => {
    const res = await auth(request(app).put('/api/tasks/99')).send({ title: 'X' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes an existing task and returns 204', async () => {
    const task = taskRepository.create({ title: 'T', description: 'D' });
    const res = await auth(request(app).delete(`/api/tasks/${task.id}`));
    expect(res.status).toBe(204);
  });

  it('returns 404 for unknown id', async () => {
    const res = await auth(request(app).delete('/api/tasks/99'));
    expect(res.status).toBe(404);
  });
});

describe('global error handler', () => {
  it('returns 404 with a message for AppError', async () => {
    const res = await auth(request(app).get('/api/tasks/99'));
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Task not found');
  });

  it('returns 500 for unexpected errors', async () => {
    jest.spyOn(taskRepository, 'findAll').mockImplementationOnce(() => {
      throw new Error('boom');
    });
    const res = await auth(request(app).get('/api/tasks'));
    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('message', 'Internal server error');
  });
});
