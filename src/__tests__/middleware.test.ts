import request from 'supertest';
import app from '../app';

describe('requestId middleware', () => {
  it('adds X-Request-Id header to every response', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-request-id']).toBeDefined();
    expect(typeof res.headers['x-request-id']).toBe('string');
  });

  it('generates a different ID for each request', async () => {
    const [a, b] = await Promise.all([
      request(app).get('/'),
      request(app).get('/'),
    ]);
    expect(a.headers['x-request-id']).not.toBe(b.headers['x-request-id']);
  });

  it('reuses a provided X-Request-Id header', async () => {
    const id = 'my-trace-id-123';
    const res = await request(app).get('/').set('X-Request-Id', id);
    expect(res.headers['x-request-id']).toBe(id);
  });
});
